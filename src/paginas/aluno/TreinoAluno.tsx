import { AnimatePresence, motion } from 'motion/react';
import { Check, History, Timer } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { registrarCarga, registrosDe, treinosDe } from '../../dados/acoes';
import { novoId } from '../../dados/armazenamento';
import { agoraLocalIso, formatarData, hojeIso } from '../../dominio/agenda';
import { lerNumero } from '../../dominio/avaliacao';
import { ultimaCarga } from '../../dominio/evolucao';
import type { Exercicio, RegistroCarga, Treino } from '../../dominio/tipos';
import { useBanco, useUsuario } from '../../estado/Banco';
import { TituloPagina, Vazio } from '../../ui/componentes';

function CartaoExercicio({ ex, indice, treino, registros }: { ex: Exercicio; indice: number; treino: Treino; registros: readonly RegistroCarga[] }) {
  const { atualizar, avisar } = useBanco();
  const eu = useUsuario();
  const ultimo = ultimaCarga(registros, ex.id);
  const historicoEx = registros.filter((r) => r.exercicioId === ex.id).sort((a, b) => b.data.localeCompare(a.data)).slice(0, 4);
  const feitoHoje = ultimo?.data.slice(0, 10) === hojeIso();
  const [carga, setCarga] = useState('');
  const [reps, setReps] = useState('');

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const valor = lerNumero(carga);
    if (valor === undefined) return avisar('Digite a carga em kg.', 'erro');
    const registro: RegistroCarga = {
      id: novoId('rg'), alunoId: eu.id, treinoId: treino.id, exercicioId: ex.id, exercicioNome: ex.nome,
      carga: valor, repeticoes: lerNumero(reps), data: agoraLocalIso(),
    };
    const subiu = ultimo && valor > ultimo.carga;
    if (!atualizar((d) => registrarCarga(d, registro), subiu ? `Boa! +${Math.round((valor - ultimo.carga) * 10) / 10} kg 🔥` : 'Carga registrada!')) {
      setCarga('');
      setReps('');
    }
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: indice * 0.06, ease: [0.22, 1, 0.36, 1], duration: 0.6 }}
      className={`relative overflow-hidden rounded-3xl p-5 ring-1 transition sm:p-6 ${feitoHoje ? 'bg-lima/[0.07] ring-lima/30' : 'bg-carvao ring-white/[0.06]'}`}
    >
      <span className="titulo-largo pointer-events-none absolute -right-2 -top-4 text-8xl text-white/[0.04]">{String(indice + 1).padStart(2, '0')}</span>
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <h3 className="titulo-estreito text-2xl">{ex.nome}</h3>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/60">
            <span><b className="text-papel">{ex.series}</b> séries × <b className="text-papel">{ex.repeticoes}</b></span>
            {ex.cargaSugerida && <span>Sugerido: <b className="text-areia">{ex.cargaSugerida}</b></span>}
            {ex.descanso && <span className="inline-flex items-center gap-1"><Timer size={13} /> {ex.descanso}</span>}
          </p>
          {ex.obs && <p className="mt-2 text-sm italic text-white/45">“{ex.obs}”</p>}
        </div>
        <AnimatePresence>
          {feitoHoje && (
            <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} className="grid size-10 shrink-0 place-items-center rounded-full bg-lima text-tinta">
              <Check size={20} strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <form onSubmit={enviar} className="relative mt-5 flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">Carga (kg)</span>
          <input inputMode="decimal" value={carga} onChange={(e) => setCarga(e.target.value)} placeholder={ultimo ? String(ultimo.carga) : '0'}
            className="w-24 rounded-xl bg-white/[0.06] px-3 py-2.5 text-lg font-black ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-lima" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">Reps</span>
          <input inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} placeholder="—"
            className="w-20 rounded-xl bg-white/[0.06] px-3 py-2.5 text-lg font-black ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-lima" />
        </label>
        <button type="submit" className="rounded-xl bg-lima px-4 py-3 text-sm font-black text-tinta transition hover:brightness-110 active:scale-95">Registrar</button>
      </form>

      {historicoEx.length > 0 && (
        <div className="relative mt-4 flex flex-wrap items-center gap-1.5 text-xs">
          <History size={13} className="text-white/35" />
          {historicoEx.map((r) => (
            <span key={r.id} className="rounded-full bg-white/[0.06] px-2.5 py-1 text-white/60">
              <b className="text-papel">{r.carga} kg</b> · {formatarData(r.data.slice(0, 10))}
            </span>
          ))}
        </div>
      )}
    </motion.li>
  );
}

export default function TreinoAluno() {
  const { db } = useBanco();
  const eu = useUsuario();
  const treinos = treinosDe(db, eu.id).filter((t) => t.ativo);
  const [selecionado, setSelecionado] = useState(treinos[0]?.id ?? '');
  const treino = treinos.find((t) => t.id === selecionado) ?? treinos[0];
  const registros = registrosDe(db, eu.id);

  return (
    <>
      <TituloPagina sobre="Bora treinar" titulo="Meu treino" />
      {!treino ? (
        <Vazio titulo="Seu treino ainda não foi postado" texto="Assim que o Enzo montar, ele aparece aqui." />
      ) : (
        <>
          {treinos.length > 1 && (
            <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
              {treinos.map((t) => (
                <button key={t.id} type="button" onClick={() => setSelecionado(t.id)} aria-pressed={t.id === treino.id}
                  className={`relative shrink-0 rounded-2xl px-5 py-3 text-left transition ${t.id === treino.id ? 'text-tinta' : 'bg-carvao text-papel ring-1 ring-white/[0.06] hover:ring-white/20'}`}>
                  {t.id === treino.id && <motion.span layoutId="treino-ativo" className="absolute inset-0 rounded-2xl bg-sol" />}
                  <span className="titulo-estreito relative block text-lg">{t.titulo}</span>
                  <span className="relative text-xs opacity-70">{t.exercicios.length} exercícios</span>
                </button>
              ))}
            </div>
          )}
          {treino.descricao && <p className="mb-5 rounded-2xl bg-white/[0.04] p-4 text-sm text-white/70">{treino.descricao}</p>}
          <ul key={treino.id} className="grid gap-4 lg:grid-cols-2">
            {treino.exercicios.map((ex, i) => <CartaoExercicio key={ex.id} ex={ex} indice={i} treino={treino} registros={registros} />)}
          </ul>
        </>
      )}
    </>
  );
}
