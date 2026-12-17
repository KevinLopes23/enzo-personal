import { AnimatePresence, motion, useInView, useMotionValue, useTransform, animate } from 'motion/react';
import { X } from 'lucide-react';
import {
  useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode,
  type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import type { StatusAula } from '../dominio/tipos';
import { ROTULO_STATUS } from '../dominio/agenda';
import { useBanco } from '../estado/Banco';

type Variante = 'sol' | 'lima' | 'claro' | 'fantasma' | 'perigo';

const VARIANTES: Record<Variante, string> = {
  sol: 'bg-sol text-tinta hover:bg-sol-2',
  lima: 'bg-lima text-tinta hover:brightness-110',
  claro: 'bg-papel text-tinta hover:bg-areia',
  fantasma: 'bg-white/5 text-papel ring-1 ring-white/10 hover:bg-white/10',
  perigo: 'bg-transparent text-sol-2 ring-1 ring-sol/40 hover:bg-sol/10',
};

export function Botao({
  variante = 'sol', className = '', children, ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold
        transition duration-200 ease-mola active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40
        ${VARIANTES[variante]} ${className}`}
    >
      {children}
    </button>
  );
}

const estiloCampo =
  'w-full rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-papel ring-1 ring-white/10 placeholder:text-white/25 ' +
  'transition focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-lima/70';

function Rotulo({ id, rotulo, dica, children }: { id: string; rotulo: string; dica?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-white/55">
        {rotulo}
      </label>
      {children}
      {dica && <span className="text-xs text-white/40">{dica}</span>}
    </div>
  );
}

export function Campo({ rotulo, dica, sufixo, ...props }: InputHTMLAttributes<HTMLInputElement> & { rotulo: string; dica?: string; sufixo?: string }) {
  const id = useId();
  return (
    <Rotulo id={id} rotulo={rotulo} dica={dica}>
      <div className="relative">
        <input id={id} {...props} className={`${estiloCampo} ${sufixo ? 'pr-14' : ''}`} />
        {sufixo && <span className="pointer-events-none absolute inset-y-0 right-3.5 grid place-items-center text-xs text-white/35">{sufixo}</span>}
      </div>
    </Rotulo>
  );
}

export function AreaTexto({ rotulo, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { rotulo: string }) {
  const id = useId();
  return (
    <Rotulo id={id} rotulo={rotulo}>
      <textarea id={id} rows={4} {...props} className={`${estiloCampo} resize-y`} />
    </Rotulo>
  );
}

export function Selecao({ rotulo, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { rotulo: string }) {
  const id = useId();
  return (
    <Rotulo id={id} rotulo={rotulo}>
      <select id={id} {...props} className={`${estiloCampo} [&>option]:bg-carvao`}>
        {children}
      </select>
    </Rotulo>
  );
}

const FUNDO_CARTAO = 'bg-carvao ring-1 ring-white/[0.06]';

export function Cartao({ className = '', children, atraso = 0, fundo = FUNDO_CARTAO }: { className?: string; children: ReactNode; atraso?: number; fundo?: string }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: atraso, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-3xl p-5 sm:p-6 ${fundo} ${className}`}
    >
      {children}
    </motion.section>
  );
}

export function TituloPagina({ sobre, titulo, acao }: { sobre?: string; titulo: string; acao?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {sobre && <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-sol">{sobre}</p>}
        <motion.h1
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="titulo-largo text-3xl sm:text-5xl"
        >
          {titulo}
        </motion.h1>
      </div>
      {acao}
    </header>
  );
}

const COR_STATUS: Record<StatusAula, string> = {
  agendada: 'bg-white/10 text-papel',
  realizada: 'bg-lima/15 text-lima',
  falta: 'bg-sol/15 text-sol-2',
  cancelada: 'bg-white/5 text-white/40 line-through',
};

export function EtiquetaStatus({ status, remarcada }: { status: StatusAula; remarcada?: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${COR_STATUS[status]}`}>
      {ROTULO_STATUS[status]}
      {remarcada && ' · remarcada'}
    </span>
  );
}

export function Vazio({ titulo, texto, acao }: { titulo: string; texto?: string; acao?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/10 px-6 py-12 text-center">
      <div className="size-10 rounded-full bg-sol/80" />
      <p className="font-bold">{titulo}</p>
      {texto && <p className="max-w-sm text-sm text-white/50">{texto}</p>}
      {acao}
    </div>
  );
}

/** protegido: formulários longos não fecham com Esc nem clique fora (só pelo X), para não perder dados. */
export function Modal({ aberto, aoFechar, titulo, children, largo = false, protegido = false }: {
  aberto: boolean; aoFechar: () => void; titulo: string; children: ReactNode; largo?: boolean; protegido?: boolean;
}) {
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && !protegido && aoFechar();
    window.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tecla);
      document.body.style.overflow = '';
    };
  }, [aberto, aoFechar, protegido]);

  // Portal: ancestrais animados (transform) quebrariam o position: fixed.
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && !protegido && aoFechar()}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-label={titulo}
            initial={{ y: 60, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className={`max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-carvao p-5 ring-1 ring-white/10 sm:rounded-3xl sm:p-7 ${largo ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="titulo-estreito text-2xl">{titulo}</h2>
              <button type="button" onClick={aoFechar} aria-label="Fechar" className="rounded-full p-2 text-white/60 hover:bg-white/10">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Avisos() {
  const { avisos } = useBanco();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
      <AnimatePresence>
        {avisos.map((a) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}
            className={`rounded-full px-5 py-2.5 text-sm font-bold shadow-2xl ${a.tipo === 'ok' ? 'bg-lima text-tinta' : 'bg-sol text-tinta'}`}
          >
            {a.texto}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/** Número que conta de 0 até o valor quando aparece na tela. */
export function Contador({ valor, casas = 0, sufixo = '' }: { valor: number; casas?: number; sufixo?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visivel = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const texto = useTransform(mv, (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + sufixo);
  useEffect(() => {
    if (!visivel) return;
    const controle = animate(mv, valor, { duration: 1.2, ease: [0.22, 1, 0.36, 1] });
    return () => controle.stop();
  }, [visivel, valor, mv]);
  return <motion.span ref={ref}>{texto}</motion.span>;
}

export function Estatistica({ rotulo, valor, sufixo, destaque = false, casas = 0 }: {
  rotulo: string; valor: number | undefined; sufixo?: string; destaque?: boolean; casas?: number;
}) {
  return (
    <div className={`rounded-2xl p-4 ${destaque ? 'bg-sol text-tinta' : 'bg-white/[0.04]'}`}>
      <p className={`text-xs font-semibold uppercase tracking-wider ${destaque ? 'text-tinta/70' : 'text-white/50'}`}>{rotulo}</p>
      <p className="titulo-largo mt-2 text-3xl">
        {valor === undefined ? '—' : <Contador valor={valor} sufixo={sufixo} casas={casas} />}
      </p>
    </div>
  );
}

/** Lista com entrada em cascata. */
export const cascata = {
  container: { animate: { transition: { staggerChildren: 0.05 } } },
  item: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
  },
};
