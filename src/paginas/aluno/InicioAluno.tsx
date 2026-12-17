import { motion } from 'motion/react';
import { ArrowRight, CalendarDays, Dumbbell, LineChart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { aulasDe, avaliacoesDe, conteudosPara, treinosDe } from '../../dados/acoes';
import { formatarData, hojeIso, proximasAulas, resumoAgenda } from '../../dominio/agenda';
import { useBanco, useUsuario } from '../../estado/Banco';
import { Cartao, Contador } from '../../ui/componentes';

const MOLA = [0.22, 1, 0.36, 1] as const;

export default function InicioAluno() {
  const { db } = useBanco();
  const eu = useUsuario();
  const hoje = hojeIso();
  const aulas = aulasDe(db, eu.id);
  const proxima = proximasAulas(aulas, hoje)[0];
  const resumo = resumoAgenda(aulas, hoje);
  const treinos = treinosDe(db, eu.id).filter((t) => t.ativo);
  const [ultima, penultima] = avaliacoesDe(db, eu.id);
  const recado = conteudosPara(db, eu.id)[0];
  const deltaPeso = ultima?.medidas.peso !== undefined && penultima?.medidas.peso !== undefined
    ? Math.round((ultima.medidas.peso - penultima.medidas.peso) * 10) / 10 : undefined;

  return (
    <>
      <section className="granulado relative mb-6 overflow-hidden rounded-[2rem] bg-carvao">
        <motion.img
          src="fotos/treino-noturno.webp" alt="" initial={{ scale: 1.2, opacity: 0 }} animate={{ scale: 1, opacity: 0.45 }} transition={{ duration: 1.6, ease: MOLA }}
          className="absolute inset-0 size-full object-cover object-[50%_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-tinta via-tinta/80 to-transparent" />
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 1.1, ease: MOLA }} className="absolute -bottom-16 -right-10 size-56 rounded-full bg-sol sm:size-72" />
        <div className="relative p-6 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-lima">Área do aluno</p>
          <h1 className="titulo-largo mt-3 text-4xl sm:text-6xl">
            {['Bora', 'evoluir,'].map((p, i) => (
              <motion.span key={p} className="block" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.1, ease: MOLA, duration: 0.7 }}>{p}</motion.span>
            ))}
            <motion.span className="block text-sol" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4, ease: MOLA, duration: 0.7 }}>
              {eu.nome.split(' ')[0]}!
            </motion.span>
          </h1>
          <Link to="/aluno/treino" className="group mt-6 inline-flex items-center gap-2 rounded-full bg-lima px-6 py-3 font-black text-tinta transition hover:scale-[1.03]">
            <Dumbbell size={18} /> Abrir meu treino <ArrowRight size={16} className="transition group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <Cartao atraso={0.05} className="md:col-span-1">
          <CalendarDays className="text-sol" />
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-white/45">Próxima aula</p>
          {proxima ? (
            <>
              <p className="titulo-largo mt-1 text-3xl">{proxima.data === hoje ? 'Hoje' : formatarData(proxima.data, { weekday: 'short', day: '2-digit', month: 'short' })}</p>
              <p className="font-bold text-white/70">{proxima.hora}{proxima.origemId && <span className="ml-2 text-xs text-lima">reposição</span>}</p>
            </>
          ) : <p className="mt-1 font-bold text-white/60">Nada marcado</p>}
          <Link to="/aluno/agenda" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-lima">Ver agenda <ArrowRight size={14} /></Link>
        </Cartao>

        <Cartao atraso={0.1}>
          <LineChart className="text-lima" />
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-white/45">Última avaliação</p>
          {ultima ? (
            <>
              <p className="titulo-largo mt-1 text-3xl">{ultima.medidas.peso !== undefined ? <><Contador valor={ultima.medidas.peso} casas={1} /> kg</> : formatarData(ultima.data)}</p>
              <p className="text-sm font-bold text-white/60">
                {formatarData(ultima.data, { day: '2-digit', month: 'long' })}
                {deltaPeso !== undefined && deltaPeso !== 0 && <span className="ml-2 text-lima">{deltaPeso > 0 ? '+' : ''}{deltaPeso.toLocaleString('pt-BR')} kg</span>}
              </p>
            </>
          ) : <p className="mt-1 font-bold text-white/60">Ainda não feita</p>}
          <Link to="/aluno/evolucao" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-lima">Ver evolução <ArrowRight size={14} /></Link>
        </Cartao>

        <Cartao atraso={0.15} fundo="bg-areia text-tinta">
          <p className="text-xs font-bold uppercase tracking-wider text-tinta/55">Frequência</p>
          <p className="titulo-largo mt-2 text-6xl">{resumo.frequencia === undefined ? '—' : <Contador valor={resumo.frequencia} sufixo="%" />}</p>
          <p className="mt-2 text-sm font-semibold text-tinta/70">{resumo.realizadas} aulas feitas · {treinos.length} treino(s) ativos</p>
        </Cartao>
      </div>

      {recado && (
        <Cartao atraso={0.2} className="mt-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sol">Recado do Enzo</p>
              <h2 className="titulo-estreito mt-2 text-2xl">{recado.titulo}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-white/65">{recado.corpo}</p>
            </div>
            <img src="fotos/avatar.webp" alt="Enzo" className="size-14 shrink-0 rounded-full object-cover ring-2 ring-sol" />
          </div>
          <Link to="/aluno/mural" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-lima">Ver mural <ArrowRight size={14} /></Link>
        </Cartao>
      )}
    </>
  );
}
