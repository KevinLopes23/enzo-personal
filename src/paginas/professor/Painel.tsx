import { motion } from 'motion/react';
import { ArrowRight, CalendarPlus, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { alunosDe, nomeDoAluno } from '../../dados/acoes';
import { faltasParaRemarcar, formatarData, hojeIso, proximasAulas, semCheck } from '../../dominio/agenda';
import { useBanco, useUsuario } from '../../estado/Banco';
import { Botao, Cartao, Estatistica } from '../../ui/componentes';
import { ListaAulas, ModalNovasAulas } from './Agenda';

function saudacao(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

export default function Painel() {
  const { db } = useBanco();
  const eu = useUsuario();
  const [novasAulas, setNovasAulas] = useState(false);
  const hoje = hojeIso();
  const alunos = alunosDe(db);
  const aulasHoje = db.aulas.filter((a) => a.data === hoje && a.status !== 'cancelada').sort((a, b) => a.hora.localeCompare(b.hora));
  const pendentes = semCheck(db.aulas, hoje);
  const faltas = faltasParaRemarcar(db.aulas);
  const proximas = proximasAulas(db.aulas, hoje).filter((a) => a.data > hoje).slice(0, 5);

  return (
    <>
      <header className="relative mb-8 overflow-hidden rounded-[2rem] bg-sol p-6 text-tinta sm:p-10">
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute -right-16 -top-16 size-64 rounded-full bg-tinta/10 sm:size-80"
        />
        <p className="relative text-xs font-bold uppercase tracking-[0.3em] text-tinta/60">{formatarData(hoje, { weekday: 'long', day: '2-digit', month: 'long' })}</p>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="titulo-largo relative mt-3 text-4xl sm:text-6xl">
          {saudacao()}, {eu.nome.split(' ')[0]}!
        </motion.h1>
        <p className="relative mt-3 max-w-md font-semibold text-tinta/75">
          {aulasHoje.length ? `Você tem ${aulasHoje.length} aula(s) hoje.` : 'Nenhuma aula marcada para hoje.'}
          {faltas.length > 0 && ` ${faltas.length} falta(s) esperando reposição.`}
        </p>
        <div className="relative mt-6 flex flex-wrap gap-2">
          <Botao variante="claro" onClick={() => setNovasAulas(true)}><CalendarPlus size={16} /> Marcar aulas</Botao>
          <Link to="/professor/alunos?novo=1" className="inline-flex items-center gap-2 rounded-full bg-tinta px-5 py-2.5 text-sm font-bold text-papel transition hover:bg-grafite">
            <UserPlus size={16} /> Novo aluno
          </Link>
        </div>
      </header>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Estatistica rotulo="Alunos ativos" valor={alunos.filter((a) => a.ativo).length} />
        <Estatistica rotulo="Aulas hoje" valor={aulasHoje.length} destaque />
        <Estatistica rotulo="Sem check" valor={pendentes.length} />
        <Estatistica rotulo="A remarcar" valor={faltas.length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Cartao atraso={0.05}>
          <h2 className="titulo-estreito mb-4 text-2xl">Hoje</h2>
          <ListaAulas aulas={aulasHoje} vazio="Dia livre!" />
        </Cartao>
        <Cartao atraso={0.1}>
          <h2 className="titulo-estreito mb-4 text-2xl">Faltas a remarcar</h2>
          <ListaAulas aulas={faltas} vazio="Nenhuma falta pendente." />
        </Cartao>
        {pendentes.length > 0 && (
          <Cartao atraso={0.15}>
            <h2 className="titulo-estreito mb-1 text-2xl">Dê o check</h2>
            <p className="mb-4 text-sm text-white/50">Aulas que já passaram e ainda não foram marcadas.</p>
            <ListaAulas aulas={pendentes} vazio="" />
          </Cartao>
        )}
        <Cartao atraso={0.2}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="titulo-estreito text-2xl">Próximos dias</h2>
            <Link to="/professor/agenda" className="inline-flex items-center gap-1 text-sm font-bold text-lima">Agenda <ArrowRight size={14} /></Link>
          </div>
          <ul className="flex flex-col divide-y divide-white/[0.06]">
            {proximas.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="font-semibold">{nomeDoAluno(db, a.alunoId)}</span>
                <span className="text-white/50">{formatarData(a.data, { weekday: 'short', day: '2-digit', month: 'short' })} · {a.hora}</span>
              </li>
            ))}
            {proximas.length === 0 && <li className="py-3 text-sm text-white/40">Nada marcado.</li>}
          </ul>
        </Cartao>
      </div>
      <ModalNovasAulas aberto={novasAulas} aoFechar={() => setNovasAulas(false)} />
    </>
  );
}
