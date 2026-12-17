import { AnimatePresence, motion } from 'motion/react';
import { CalendarPlus, Check, RotateCcw, Trash2, Undo2, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { adicionarAulas, alunosDe, marcarAula, nomeDoAluno, remarcarFalta, removerAula } from '../../dados/acoes';
import { novoId } from '../../dados/armazenamento';
import {
  DIAS_CURTOS, faltasParaRemarcar, formatarData, gerarRecorrencia, hojeIso, historico, proximasAulas, semCheck,
} from '../../dominio/agenda';
import type { Aula } from '../../dominio/tipos';
import { useBanco } from '../../estado/Banco';
import { Botao, Campo, Cartao, EtiquetaStatus, Modal, Selecao, TituloPagina, Vazio } from '../../ui/componentes';

export function LinhaAula({ aula, mostrarAluno = true, aoRemarcar }: { aula: Aula; mostrarAluno?: boolean; aoRemarcar?: (a: Aula) => void }) {
  const { db, atualizar } = useBanco();
  const hoje = hojeIso();
  const ehHoje = aula.data === hoje;
  const podeCheck = aula.status === 'agendada' && aula.data <= hoje;
  const origem = aula.origemId ? db.aulas.find((a) => a.id === aula.origemId) : undefined;

  return (
    <motion.li
      layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
      className={`flex flex-wrap items-center gap-3 rounded-2xl p-3 ring-1 sm:flex-nowrap ${ehHoje ? 'bg-sol/10 ring-sol/30' : 'bg-white/[0.03] ring-white/[0.05]'}`}
    >
      <div className={`grid w-14 shrink-0 place-items-center rounded-xl py-1.5 text-center ${ehHoje ? 'bg-sol text-tinta' : 'bg-white/[0.06]'}`}>
        <span className="text-[10px] font-bold uppercase">{formatarData(aula.data, { weekday: 'short' }).replace('.', '')}</span>
        <span className="titulo-largo text-xl">{aula.data.slice(8)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{mostrarAluno ? nomeDoAluno(db, aula.alunoId) : `${formatarData(aula.data, { day: '2-digit', month: 'long' })}`}</p>
        <p className="flex flex-wrap items-center gap-2 text-xs text-white/50">
          <span>{aula.hora}</span>
          {origem && <span className="rounded-full bg-lima/15 px-2 py-0.5 font-bold text-lima">Reposição de {formatarData(origem.data)}</span>}
          <EtiquetaStatus status={aula.status} remarcada={Boolean(aula.reposicaoId)} />
        </p>
      </div>
      <div className="flex shrink-0 gap-1.5">
        {podeCheck && (
          <>
            <button type="button" title="Aula realizada" aria-label="Marcar aula como realizada"
              onClick={() => atualizar((d) => marcarAula(d, aula.id, 'realizada'), 'Check! Aula realizada.')}
              className="grid size-9 place-items-center rounded-full bg-lima text-tinta transition hover:scale-110">
              <Check size={17} strokeWidth={3} />
            </button>
            <button type="button" title="Falta" aria-label="Marcar falta"
              onClick={() => atualizar((d) => marcarAula(d, aula.id, 'falta'), 'Falta registrada.')}
              className="grid size-9 place-items-center rounded-full bg-sol/20 text-sol-2 transition hover:scale-110">
              <X size={17} strokeWidth={3} />
            </button>
          </>
        )}
        {aula.status === 'falta' && !aula.reposicaoId && aoRemarcar && (
          <Botao variante="lima" className="px-3 py-1.5 text-xs" onClick={() => aoRemarcar(aula)}>
            <RotateCcw size={14} /> Remarcar
          </Botao>
        )}
        {aula.status !== 'agendada' && !aula.reposicaoId && (
          <button type="button" title="Desfazer" aria-label="Voltar para agendada"
            onClick={() => atualizar((d) => marcarAula(d, aula.id, 'agendada'))}
            className="grid size-9 place-items-center rounded-full text-white/40 hover:bg-white/10 hover:text-papel">
            <Undo2 size={15} />
          </button>
        )}
        {aula.status === 'agendada' && (
          <button type="button" title="Remover aula" aria-label="Remover aula"
            onClick={() => atualizar((d) => removerAula(d, aula.id), 'Aula removida.')}
            className="grid size-9 place-items-center rounded-full text-white/30 hover:bg-sol/15 hover:text-sol-2">
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </motion.li>
  );
}

export function ModalRemarcar({ falta, aoFechar }: { falta: Aula | null; aoFechar: () => void }) {
  const { atualizar } = useBanco();
  const [data, setData] = useState(hojeIso());
  const [hora, setHora] = useState('07:00');
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!falta) return;
    if (!atualizar((d) => remarcarFalta(d, falta.id, data, hora, novoId('au')), 'Reposição marcada!')) aoFechar();
  };
  return (
    <Modal aberto={Boolean(falta)} aoFechar={aoFechar} titulo="Remarcar falta">
      {falta && (
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <p className="text-sm text-white/60">Falta de {formatarData(falta.data, { day: '2-digit', month: 'long' })} às {falta.hora}. Escolha o dia da reposição:</p>
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Data" type="date" required min={hojeIso()} value={data} onChange={(e) => setData(e.target.value)} />
            <Campo rotulo="Hora" type="time" required value={hora} onChange={(e) => setHora(e.target.value)} />
          </div>
          <Botao type="submit" variante="lima">Marcar reposição</Botao>
        </form>
      )}
    </Modal>
  );
}

export function ModalNovasAulas({ aberto, aoFechar, alunoFixo }: { aberto: boolean; aoFechar: () => void; alunoFixo?: string }) {
  const { db, atualizar, avisar } = useBanco();
  const alunos = alunosDe(db).filter((a) => a.ativo);
  const [alunoId, setAlunoId] = useState(alunoFixo ?? '');
  const [inicio, setInicio] = useState(hojeIso());
  const [hora, setHora] = useState('07:00');
  const [dias, setDias] = useState<number[]>([]);
  const [semanas, setSemanas] = useState('4');

  const alternarDia = (d: number) => setDias((atual) => (atual.includes(d) ? atual.filter((x) => x !== d) : [...atual, d]));

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const aluno = alunoFixo ?? alunoId;
    if (!aluno) return avisar('Escolha o aluno.', 'erro');
    const aulas = dias.length === 0
      ? [{ id: novoId('au'), alunoId: aluno, data: inicio, hora, status: 'agendada' as const }]
      : gerarRecorrencia({ alunoId: aluno, inicio, hora, diasSemana: dias, semanas: Number(semanas) }, () => novoId('au'));
    if (aulas.length === 0) return avisar('Nenhuma data nesse período.', 'erro');
    if (!atualizar((d) => adicionarAulas(d, aulas), `${aulas.length} aula(s) marcada(s)!`)) aoFechar();
  };

  return (
    <Modal aberto={aberto} aoFechar={aoFechar} titulo="Marcar aulas">
      <form onSubmit={enviar} className="flex flex-col gap-4">
        {!alunoFixo && (
          <Selecao rotulo="Aluno" required value={alunoId} onChange={(e) => setAlunoId(e.target.value)}>
            <option value="">Escolha…</option>
            {alunos.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </Selecao>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Campo rotulo={dias.length ? 'A partir de' : 'Data'} type="date" required value={inicio} onChange={(e) => setInicio(e.target.value)} />
          <Campo rotulo="Hora" type="time" required value={hora} onChange={(e) => setHora(e.target.value)} />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/55">Repetir toda semana (opcional)</p>
          <div className="flex flex-wrap gap-1.5">
            {DIAS_CURTOS.map((rotulo, d) => (
              <button key={rotulo} type="button" aria-pressed={dias.includes(d)} onClick={() => alternarDia(d)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${dias.includes(d) ? 'bg-lima text-tinta' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}>
                {rotulo}
              </button>
            ))}
          </div>
        </div>
        {dias.length > 0 && (
          <Campo rotulo="Por quantas semanas" type="number" min={1} max={26} required value={semanas} onChange={(e) => setSemanas(e.target.value)} />
        )}
        <Botao type="submit" variante="lima">{dias.length ? 'Gerar aulas' : 'Marcar aula avulsa'}</Botao>
      </form>
    </Modal>
  );
}

type Aba = 'proximas' | 'semCheck' | 'remarcar' | 'historico';

export function ListaAulas({ aulas, mostrarAluno = true, vazio }: { aulas: readonly Aula[]; mostrarAluno?: boolean; vazio: string }) {
  const [falta, setFalta] = useState<Aula | null>(null);
  if (aulas.length === 0) return <Vazio titulo={vazio} />;
  return (
    <>
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {aulas.map((a) => <LinhaAula key={a.id} aula={a} mostrarAluno={mostrarAluno} aoRemarcar={setFalta} />)}
        </AnimatePresence>
      </ul>
      <ModalRemarcar falta={falta} aoFechar={() => setFalta(null)} />
    </>
  );
}

export function AbasAgenda({ aulas, mostrarAluno = true }: { aulas: readonly Aula[]; mostrarAluno?: boolean }) {
  const hoje = hojeIso();
  const [aba, setAba] = useState<Aba>('proximas');
  const grupos = useMemo(() => ({
    proximas: proximasAulas(aulas, hoje),
    semCheck: semCheck(aulas, hoje),
    remarcar: faltasParaRemarcar(aulas),
    historico: historico(aulas),
  }), [aulas, hoje]);
  const abas: Array<[Aba, string]> = [['proximas', 'Próximas'], ['semCheck', 'Sem check'], ['remarcar', 'Faltas a remarcar'], ['historico', 'Histórico']];
  const vazios: Record<Aba, string> = {
    proximas: 'Nenhuma aula marcada pela frente.', semCheck: 'Tudo em dia! Nenhuma aula sem check.',
    remarcar: 'Nenhuma falta pendente.', historico: 'Ainda não há histórico.',
  };

  return (
    <div>
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1" role="tablist">
        {abas.map(([id, rotulo]) => (
          <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => setAba(id)}
            className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${aba === id ? 'text-tinta' : 'text-white/55 hover:text-papel'}`}>
            {aba === id && <motion.span layoutId={`aba-agenda-${mostrarAluno}`} className="absolute inset-0 rounded-full bg-papel" />}
            <span className="relative">{rotulo}</span>
            {grupos[id].length > 0 && id !== 'historico' && (
              <span className={`relative ml-1.5 rounded-full px-1.5 text-xs ${id === 'proximas' ? 'bg-white/15' : 'bg-sol text-tinta'}`}>{grupos[id].length}</span>
            )}
          </button>
        ))}
      </div>
      <ListaAulas aulas={grupos[aba]} mostrarAluno={mostrarAluno} vazio={vazios[aba]} />
    </div>
  );
}

export default function Agenda() {
  const { db } = useBanco();
  const [novo, setNovo] = useState(false);
  const [filtro, setFiltro] = useState('');
  const aulas = filtro ? db.aulas.filter((a) => a.alunoId === filtro) : db.aulas;

  return (
    <>
      <TituloPagina sobre="Professor" titulo="Agenda" acao={<Botao variante="lima" onClick={() => setNovo(true)}><CalendarPlus size={17} /> Marcar aulas</Botao>} />
      <Cartao>
        <div className="mb-5 max-w-xs">
          <Selecao rotulo="Filtrar por aluno" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos os alunos</option>
            {alunosDe(db).map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </Selecao>
        </div>
        <AbasAgenda aulas={aulas} />
      </Cartao>
      <ModalNovasAulas aberto={novo} aoFechar={() => setNovo(false)} />
    </>
  );
}
