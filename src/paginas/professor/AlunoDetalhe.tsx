import { motion } from 'motion/react';
import { ArrowLeft, CalendarPlus, KeyRound, Lock, MessageCircle, Pencil, Plus, Trash2, Unlock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { aulasDe, avaliacoesDe, definirAcesso, definirSenha, editarAluno, removerTreino, treinosDe } from '../../dados/acoes';
import { hojeIso, resumoAgenda } from '../../dominio/agenda';
import { gerarSenhaProvisoria, hashSenha } from '../../dominio/senha';
import type { Avaliacao, Treino, Usuario } from '../../dominio/tipos';
import { useBanco } from '../../estado/Banco';
import { Botao, Campo, Cartao, Estatistica, Modal, Vazio } from '../../ui/componentes';
import { PainelEvolucao } from '../aluno/Evolucao';
import { ListaAvaliacoes } from '../compartilhado/Avaliacoes';
import { AbasAgenda, ModalNovasAulas } from './Agenda';
import { CredenciaisGeradas } from './Alunos';
import { AvaliacaoForm } from './AvaliacaoForm';
import { TreinoForm } from './TreinoForm';

type Aba = 'treinos' | 'avaliacoes' | 'agenda' | 'evolucao';
const ABAS: Array<[Aba, string]> = [['treinos', 'Treinos'], ['avaliacoes', 'Avaliações'], ['agenda', 'Agenda'], ['evolucao', 'Evolução']];

function ModalEditar({ aluno, aberto, aoFechar }: { aluno: Usuario; aberto: boolean; aoFechar: () => void }) {
  const { atualizar } = useBanco();
  const [form, setForm] = useState({ nome: aluno.nome, telefone: aluno.telefone ?? '', objetivo: aluno.objetivo ?? '' });
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!atualizar((d) => editarAluno(d, aluno.id, form), 'Dados atualizados.')) aoFechar();
  };
  return (
    <Modal aberto={aberto} aoFechar={aoFechar} titulo="Editar aluno">
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Campo rotulo="Nome" required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
        <Campo rotulo="WhatsApp" type="tel" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
        <Campo rotulo="Objetivo" value={form.objetivo} onChange={(e) => setForm({ ...form, objetivo: e.target.value })} />
        <Botao type="submit" variante="lima">Salvar</Botao>
      </form>
    </Modal>
  );
}

function ListaTreinos({ alunoId, aoEditar }: { alunoId: string; aoEditar: (t: Treino) => void }) {
  const { db, atualizar } = useBanco();
  const treinos = treinosDe(db, alunoId);
  if (treinos.length === 0) return <Vazio titulo="Nenhum treino postado" texto="Monte o primeiro treino deste aluno." />;
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {treinos.map((t, i) => (
        <motion.li key={t.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
          className="rounded-3xl bg-carvao p-5 ring-1 ring-white/[0.06]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="titulo-estreito text-2xl">{t.titulo}</h3>
              <p className="text-xs text-white/45">{t.exercicios.length} exercícios · {t.ativo ? 'visível para o aluno' : 'oculto'}</p>
            </div>
            <div className="flex gap-1">
              <button type="button" aria-label="Editar treino" onClick={() => aoEditar(t)} className="rounded-full p-2 text-white/45 hover:bg-white/10 hover:text-papel"><Pencil size={15} /></button>
              <button type="button" aria-label="Excluir treino" onClick={() => atualizar((d) => removerTreino(d, t.id), 'Treino excluído.')} className="rounded-full p-2 text-white/30 hover:bg-sol/15 hover:text-sol-2"><Trash2 size={15} /></button>
            </div>
          </div>
          <ol className="mt-4 flex flex-col gap-1.5 text-sm">
            {t.exercicios.map((ex, j) => (
              <li key={ex.id} className="flex justify-between gap-3 border-b border-white/[0.05] pb-1.5">
                <span><span className="mr-2 font-black text-sol">{j + 1}</span>{ex.nome}</span>
                <span className="shrink-0 text-white/50">{ex.series}×{ex.repeticoes}{ex.cargaSugerida ? ` · ${ex.cargaSugerida}` : ''}</span>
              </li>
            ))}
          </ol>
        </motion.li>
      ))}
    </ul>
  );
}

export default function AlunoDetalhe() {
  const { id = '' } = useParams();
  const { db, atualizar } = useBanco();
  const [aba, setAba] = useState<Aba>('treinos');
  const [treinoAberto, setTreinoAberto] = useState<Treino | null | 'novo'>(null);
  const [avaliacaoAberta, setAvaliacaoAberta] = useState<Avaliacao | null | 'nova'>(null);
  const [editando, setEditando] = useState(false);
  const [novasAulas, setNovasAulas] = useState(false);
  const [credenciais, setCredenciais] = useState<{ email: string; senha: string } | null>(null);

  const aluno = db.usuarios.find((u) => u.id === id && u.papel === 'aluno');
  if (!aluno) return <Navigate to="/professor/alunos" replace />;

  const resumo = resumoAgenda(aulasDe(db, aluno.id), hojeIso());
  const whatsapp = aluno.telefone?.replace(/\D/g, '');

  const novaSenha = async () => {
    const senha = gerarSenhaProvisoria();
    const hash = await hashSenha(aluno.email, senha);
    if (!atualizar((d) => definirSenha(d, aluno.id, hash, true))) setCredenciais({ email: aluno.email, senha });
  };

  const acaoAba = {
    treinos: <Botao variante="lima" onClick={() => setTreinoAberto('novo')}><Plus size={16} /> Novo treino</Botao>,
    avaliacoes: <Botao variante="lima" onClick={() => setAvaliacaoAberta('nova')}><Plus size={16} /> Nova avaliação</Botao>,
    agenda: <Botao variante="lima" onClick={() => setNovasAulas(true)}><CalendarPlus size={16} /> Marcar aulas</Botao>,
    evolucao: null,
  }[aba];

  return (
    <>
      <Link to="/professor/alunos" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white/50 hover:text-papel">
        <ArrowLeft size={15} /> Alunos
      </Link>

      <Cartao className="mb-6 overflow-hidden">
        <div className="flex flex-wrap items-center gap-5">
          <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className={`grid size-20 place-items-center rounded-full text-3xl font-black ${aluno.ativo ? 'bg-sol text-tinta' : 'bg-white/10 text-white/40'}`}>
            {aluno.nome[0]}
          </motion.span>
          <div className="min-w-0 flex-1">
            <h1 className="titulo-largo text-3xl sm:text-4xl">{aluno.nome}</h1>
            <p className="mt-1 text-sm text-white/50">{aluno.email}{aluno.objetivo && ` · ${aluno.objetivo}`}</p>
            <p className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${aluno.ativo ? 'bg-lima/15 text-lima' : 'bg-sol/15 text-sol-2'}`}>
              {aluno.ativo ? <Unlock size={12} /> : <Lock size={12} />} {aluno.ativo ? 'Acesso liberado' : 'Acesso bloqueado'}
              {aluno.precisaTrocarSenha && ' · aguardando 1º acesso'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {whatsapp && (
              <a href={`https://wa.me/55${whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2.5 text-sm font-bold ring-1 ring-white/10 hover:bg-white/10">
                <MessageCircle size={16} /> WhatsApp
              </a>
            )}
            <Botao variante="fantasma" onClick={() => setEditando(true)}><Pencil size={15} /> Editar</Botao>
            <Botao variante="fantasma" onClick={() => void novaSenha()}><KeyRound size={15} /> Nova senha</Botao>
            <Botao
              variante={aluno.ativo ? 'perigo' : 'lima'}
              onClick={() => atualizar((d) => definirAcesso(d, aluno.id, !aluno.ativo), aluno.ativo ? 'Acesso bloqueado.' : 'Acesso liberado!')}
            >
              {aluno.ativo ? <><Lock size={15} /> Bloquear</> : <><Unlock size={15} /> Liberar</>}
            </Botao>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Estatistica rotulo="Frequência" valor={resumo.frequencia} sufixo="%" destaque />
          <Estatistica rotulo="Realizadas" valor={resumo.realizadas} />
          <Estatistica rotulo="Faltas" valor={resumo.faltas} />
          <Estatistica rotulo="A remarcar" valor={resumo.paraRemarcar} />
        </div>
      </Cartao>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 overflow-x-auto rounded-full bg-carvao p-1 ring-1 ring-white/[0.06]" role="tablist">
          {ABAS.map(([k, rotulo]) => (
            <button key={k} type="button" role="tab" aria-selected={aba === k} onClick={() => setAba(k)}
              className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-bold ${aba === k ? 'text-tinta' : 'text-white/55 hover:text-papel'}`}>
              {aba === k && <motion.span layoutId="aba-aluno" className="absolute inset-0 rounded-full bg-lima" />}
              <span className="relative">{rotulo}</span>
            </button>
          ))}
        </div>
        {acaoAba}
      </div>

      <motion.div key={aba} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {aba === 'treinos' && <ListaTreinos alunoId={aluno.id} aoEditar={setTreinoAberto} />}
        {aba === 'avaliacoes' && <ListaAvaliacoes avaliacoes={avaliacoesDe(db, aluno.id)} aoEditar={setAvaliacaoAberta} />}
        {aba === 'agenda' && <Cartao><AbasAgenda aulas={aulasDe(db, aluno.id)} mostrarAluno={false} /></Cartao>}
        {aba === 'evolucao' && <PainelEvolucao alunoId={aluno.id} />}
      </motion.div>

      <TreinoForm alunoId={aluno.id} treino={treinoAberto === 'novo' ? null : treinoAberto} aberto={treinoAberto !== null} aoFechar={() => setTreinoAberto(null)} />
      <AvaliacaoForm alunoId={aluno.id} avaliacao={avaliacaoAberta === 'nova' ? null : avaliacaoAberta} aberto={avaliacaoAberta !== null} aoFechar={() => setAvaliacaoAberta(null)} />
      {editando && <ModalEditar aluno={aluno} aberto={editando} aoFechar={() => setEditando(false)} />}
      <ModalNovasAulas aberto={novasAulas} aoFechar={() => setNovasAulas(false)} alunoFixo={aluno.id} />
      <Modal aberto={Boolean(credenciais)} aoFechar={() => setCredenciais(null)} titulo="Nova senha provisória">
        {credenciais && <CredenciaisGeradas email={credenciais.email} senha={credenciais.senha} aoFechar={() => setCredenciais(null)} />}
      </Modal>
    </>
  );
}
