import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { salvarTreino } from '../../dados/acoes';
import { novoId } from '../../dados/armazenamento';
import type { Exercicio, Treino } from '../../dominio/tipos';
import { useBanco } from '../../estado/Banco';
import { AreaTexto, Botao, Campo, Modal } from '../../ui/componentes';

const exercicioVazio = (): Exercicio => ({ id: novoId('ex'), nome: '', series: '3', repeticoes: '12' });

function novoTreino(alunoId: string): Treino {
  return { id: novoId('tr'), alunoId, titulo: '', exercicios: [exercicioVazio()], ativo: true, criadoEm: new Date().toISOString() };
}

function LinhaExercicio({ ex, indice, total, mudar, mover, remover }: {
  ex: Exercicio; indice: number; total: number;
  mudar: (campo: keyof Exercicio, valor: string) => void; mover: (direcao: -1 | 1) => void; remover: () => void;
}) {
  const v = (campo: keyof Exercicio) => ({ value: ex[campo] ?? '', onChange: (e: React.ChangeEvent<HTMLInputElement>) => mudar(campo, e.target.value) });
  return (
    <motion.li layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, x: -30 }}
      className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
      <div className="mb-3 flex items-center gap-2">
        <span className="titulo-largo text-lg text-sol">{String(indice + 1).padStart(2, '0')}</span>
        <div className="flex-1"><Campo rotulo="Exercício" required placeholder="Ex.: Agachamento livre" {...v('nome')} /></div>
        <div className="flex flex-col self-end">
          <button type="button" aria-label="Subir" disabled={indice === 0} onClick={() => mover(-1)} className="rounded p-1 text-white/40 hover:text-papel disabled:opacity-20"><ArrowUp size={15} /></button>
          <button type="button" aria-label="Descer" disabled={indice === total - 1} onClick={() => mover(1)} className="rounded p-1 text-white/40 hover:text-papel disabled:opacity-20"><ArrowDown size={15} /></button>
        </div>
        <button type="button" aria-label="Remover exercício" onClick={remover} disabled={total === 1}
          className="self-end rounded-full p-2.5 text-white/35 hover:bg-sol/15 hover:text-sol-2 disabled:opacity-20"><Trash2 size={16} /></button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Campo rotulo="Séries" {...v('series')} />
        <Campo rotulo="Repetições" {...v('repeticoes')} />
        <Campo rotulo="Carga sugerida" placeholder="20 kg" {...v('cargaSugerida')} />
        <Campo rotulo="Descanso" placeholder="60s" {...v('descanso')} />
      </div>
      <div className="mt-3"><Campo rotulo="Observação" placeholder="Dica de execução" {...v('obs')} /></div>
    </motion.li>
  );
}

export function TreinoForm({ alunoId, treino, aberto, aoFechar }: { alunoId: string; treino: Treino | null; aberto: boolean; aoFechar: () => void }) {
  return (
    <Modal aberto={aberto} aoFechar={aoFechar} titulo={treino ? 'Editar treino' : 'Novo treino'} largo protegido>
      {aberto && <Formulario key={treino?.id ?? 'novo'} inicial={treino ?? novoTreino(alunoId)} aoFechar={aoFechar} />}
    </Modal>
  );
}

function Formulario({ inicial, aoFechar }: { inicial: Treino; aoFechar: () => void }) {
  const { atualizar } = useBanco();
  const [treino, setTreino] = useState(inicial);

  const mudarExercicio = (i: number, campo: keyof Exercicio, valor: string) =>
    setTreino((t) => ({
      ...t,
      exercicios: t.exercicios.map((e, j) => {
        if (j !== i) return e;
        const obrigatorio = campo === 'nome' || campo === 'series' || campo === 'repeticoes';
        return { ...e, [campo]: obrigatorio ? valor : valor || undefined };
      }),
    }));

  const mover = (i: number, direcao: -1 | 1) =>
    setTreino((t) => {
      const lista = [...t.exercicios];
      [lista[i], lista[i + direcao]] = [lista[i + direcao], lista[i]];
      return { ...t, exercicios: lista };
    });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const limpo: Treino = { ...treino, exercicios: treino.exercicios.map((x) => ({ ...x, nome: (x.nome ?? '').trim() })) };
    if (!atualizar((d) => salvarTreino(d, limpo), 'Treino postado para o aluno!')) aoFechar();
  };

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <Campo rotulo="Nome do treino" required placeholder="Treino A · Inferiores" value={treino.titulo} onChange={(e) => setTreino({ ...treino, titulo: e.target.value })} />
        <label className="flex items-center gap-2 self-end rounded-xl bg-white/[0.04] px-4 py-2.5 text-sm font-semibold ring-1 ring-white/10">
          <input type="checkbox" checked={treino.ativo} onChange={(e) => setTreino({ ...treino, ativo: e.target.checked })} className="accent-lima" />
          Visível para o aluno
        </label>
      </div>
      <AreaTexto rotulo="Orientações (opcional)" rows={2} value={treino.descricao ?? ''} onChange={(e) => setTreino({ ...treino, descricao: e.target.value || undefined })} />
      <ul className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {treino.exercicios.map((ex, i) => (
            <LinhaExercicio
              key={ex.id} ex={ex} indice={i} total={treino.exercicios.length}
              mudar={(campo, valor) => mudarExercicio(i, campo, valor)}
              mover={(d) => mover(i, d)}
              remover={() => setTreino((t) => ({ ...t, exercicios: t.exercicios.filter((_, j) => j !== i) }))}
            />
          ))}
        </AnimatePresence>
      </ul>
      <Botao variante="fantasma" onClick={() => setTreino((t) => ({ ...t, exercicios: [...t.exercicios, exercicioVazio()] }))}>
        <Plus size={16} /> Adicionar exercício
      </Botao>
      <Botao type="submit" variante="lima" className="py-3">Salvar e postar</Botao>
    </form>
  );
}
