import { motion } from 'motion/react';
import { aulasDe } from '../../dados/acoes';
import { formatarData, historico, hojeIso, proximasAulas, resumoAgenda } from '../../dominio/agenda';
import type { Aula } from '../../dominio/tipos';
import { useBanco, useUsuario } from '../../estado/Banco';
import { Cartao, EtiquetaStatus, Estatistica, TituloPagina, Vazio } from '../../ui/componentes';

function Linha({ aula, i }: { aula: Aula; i: number }) {
  const { db } = useBanco();
  const origem = aula.origemId ? db.aulas.find((a) => a.id === aula.origemId) : undefined;
  return (
    <motion.li initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 10) * 0.04 }}
      className="flex items-center gap-4 rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/[0.05]">
      <div className="grid w-14 place-items-center rounded-xl bg-white/[0.06] py-1.5">
        <span className="text-[10px] font-bold uppercase">{formatarData(aula.data, { weekday: 'short' }).replace('.', '')}</span>
        <span className="titulo-largo text-xl">{aula.data.slice(8)}</span>
      </div>
      <div className="flex-1">
        <p className="font-bold">{formatarData(aula.data, { day: '2-digit', month: 'long' })} · {aula.hora}</p>
        {origem && <p className="text-xs font-bold text-lima">Reposição da aula de {formatarData(origem.data)}</p>}
      </div>
      <EtiquetaStatus status={aula.status} remarcada={Boolean(aula.reposicaoId)} />
    </motion.li>
  );
}

export default function AgendaAluno() {
  const { db } = useBanco();
  const eu = useUsuario();
  const hoje = hojeIso();
  const aulas = aulasDe(db, eu.id);
  const proximas = proximasAulas(aulas, hoje);
  const remarcadas = proximas.filter((a) => a.origemId);
  const resumo = resumoAgenda(aulas, hoje);
  const [primeira] = proximas;

  return (
    <>
      <TituloPagina sobre="Seus dias de personal" titulo="Agenda" />
      {primeira && (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="relative mb-6 overflow-hidden rounded-[2rem] bg-sol p-6 text-tinta sm:p-8">
          <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 3 }} className="absolute -right-10 -top-10 size-44 rounded-full bg-tinta/10" />
          <p className="relative text-xs font-bold uppercase tracking-[0.25em] text-tinta/60">Próxima aula</p>
          <p className="titulo-largo relative mt-2 text-4xl sm:text-5xl">{primeira.data === hoje ? 'Hoje' : formatarData(primeira.data, { weekday: 'long' })}</p>
          <p className="relative mt-1 text-xl font-black">{formatarData(primeira.data, { day: '2-digit', month: 'long' })} · {primeira.hora}</p>
        </motion.div>
      )}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Estatistica rotulo="Frequência" valor={resumo.frequencia} sufixo="%" />
        <Estatistica rotulo="Aulas feitas" valor={resumo.realizadas} />
        <Estatistica rotulo="Próximas" valor={resumo.agendadas} />
        <Estatistica rotulo="Reposições" valor={remarcadas.length} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Cartao>
          <h2 className="titulo-estreito mb-4 text-2xl">Próximas</h2>
          {proximas.length ? <ul className="flex flex-col gap-2">{proximas.map((a, i) => <Linha key={a.id} aula={a} i={i} />)}</ul> : <Vazio titulo="Nenhuma aula marcada" />}
        </Cartao>
        <Cartao atraso={0.08}>
          <h2 className="titulo-estreito mb-4 text-2xl">Histórico</h2>
          {historico(aulas).length ? (
            <ul className="flex flex-col gap-2">{historico(aulas).slice(0, 20).map((a, i) => <Linha key={a.id} aula={a} i={i} />)}</ul>
          ) : <Vazio titulo="Ainda sem histórico" />}
        </Cartao>
      </div>
    </>
  );
}
