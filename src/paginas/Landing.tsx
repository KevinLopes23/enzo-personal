import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Marca } from '../ui/Layout';
import { AppEmFoco, Galeria, Metodo, Sobre } from './landing/Secoes';

export const INSTAGRAM = 'https://www.instagram.com/enzo_shirosakibt/';
const MOLA = [0.22, 1, 0.36, 1] as const;

function Instagram({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

function Letras({ texto, atraso = 0, className = '' }: { texto: string; atraso?: number; className?: string }) {
  return (
    <span className={`flex overflow-hidden ${className}`} aria-label={texto}>
      {[...texto].map((letra, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block"
          initial={{ y: '105%' }}
          animate={{ y: 0 }}
          transition={{ duration: 0.9, delay: atraso + i * 0.045, ease: MOLA }}
        >
          {letra}
        </motion.span>
      ))}
    </span>
  );
}

function Navegacao() {
  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.2, ease: MOLA }}
      className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-4 sm:px-10"
    >
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-tinta/90 to-transparent" />
      <Marca />
      <div className="hidden items-center gap-8 text-sm font-semibold text-white/70 md:flex">
        {[['sobre', 'Sobre'], ['metodo', 'Método'], ['app', 'App'], ['galeria', 'Quadra & palco']].map(([id, rotulo]) => (
          <button key={id} type="button" className="hover:text-papel" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}>
            {rotulo}
          </button>
        ))}
      </div>
      <Link to="/entrar" className="group inline-flex items-center gap-2 rounded-full bg-papel px-4 py-2 text-sm font-bold text-tinta transition hover:bg-lima">
        Área do aluno <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
      </Link>
    </motion.nav>
  );
}

function Heroi() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yFoto = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const ySol = useTransform(scrollYProgress, [0, 1], ['0%', '45%']);
  const escalaSol = useTransform(scrollYProgress, [0, 1], [1, 1.35]);
  const yTexto = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']);
  const opacidade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="granulado relative flex min-h-dvh items-end overflow-hidden pb-10 pt-28 sm:items-center sm:pb-0">
      {/* Sol */}
      <motion.div
        style={{ y: ySol, scale: escalaSol }}
        initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.4, ease: MOLA }}
        className="absolute right-[-30vw] top-[8vh] size-[95vw] rounded-full bg-sol sm:right-[4vw] sm:top-[12vh] sm:size-[min(44vw,620px)]"
      />
      {/* Kanji vertical */}
      <motion.p
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.1, ease: MOLA }}
        className="absolute right-4 top-28 font-jp text-5xl font-black text-papel/90 [writing-mode:vertical-rl] sm:right-10 sm:text-7xl"
        aria-hidden
      >
        鍛錬
      </motion.p>
      {/* Foto */}
      <motion.div
        style={{ y: yFoto }}
        initial={{ clipPath: 'inset(100% 0% 0% 0% round 999px 999px 32px 32px)' }}
        animate={{ clipPath: 'inset(0% 0% 0% 0% round 999px 999px 32px 32px)' }}
        transition={{ duration: 1.3, delay: 0.35, ease: MOLA }}
        className="absolute bottom-0 right-[6vw] h-[62dvh] w-[62vw] overflow-hidden sm:right-[10vw] sm:h-[84dvh] sm:w-[min(34vw,480px)]"
      >
        <motion.img
          src="fotos/hero.webp" alt="Enzo em quadra de beach tennis, em posição de jogo"
          initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ duration: 1.8, delay: 0.35, ease: MOLA }}
          className="size-full object-cover object-[45%_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-tinta/70 via-transparent to-transparent" />
      </motion.div>

      {/* Texto */}
      <motion.div style={{ y: yTexto, opacity: opacidade }} className="relative z-10 w-full px-5 sm:px-10">
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
          className="mb-4 inline-flex items-center gap-2 rounded-full bg-tinta/60 px-3 py-1 text-xs font-bold uppercase tracking-[0.25em] text-lima backdrop-blur"
        >
          <span className="size-1.5 animate-pulse rounded-full bg-lima" /> Personal trainer · Beach tennis
        </motion.p>
        <h1 className="titulo-largo text-[17vw] text-papel mix-blend-difference sm:text-[11vw]">
          <Letras texto="ENZO" atraso={0.5} />
          <Letras texto="SHIROSAKI" atraso={0.7} className="text-[0.62em] sm:text-[1em]" />
        </h1>
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.8, ease: MOLA }}
          className="mt-6 flex max-w-md flex-col gap-5"
        >
          <p className="text-base text-white/75 max-sm:rounded-2xl max-sm:bg-tinta/70 max-sm:p-3 max-sm:backdrop-blur-md sm:text-lg">
            Profissional de Educação Física. Treino sob medida, avaliação de verdade e cada carga anotada.
            <span className="font-bold text-papel"> Evolução que dá para ver.</span>
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 rounded-full bg-sol px-6 py-3 font-bold text-tinta transition hover:bg-sol-2">
              Quero treinar <ArrowUpRight size={18} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <Link to="/entrar" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 font-bold ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20">
              Já sou aluno
            </Link>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-white/40 sm:flex"
      >
        Role
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} className="h-8 w-px bg-white/40" />
      </motion.div>
    </section>
  );
}

function Letreiro() {
  const palavras = ['Força', 'Técnica', 'Constância', 'Areia', 'Suor', 'Disciplina', 'Evolução'];
  const faixa = [...palavras, ...palavras];
  return (
    <div className="relative z-10 -rotate-2 overflow-hidden bg-lima py-4 text-tinta" aria-hidden>
      <div className="letreiro flex w-max gap-10">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center gap-10">
            {faixa.map((p, i) => (
              <span key={`${k}-${i}`} className="titulo-largo flex items-center gap-10 text-4xl sm:text-6xl">
                {p} <span className="size-4 rounded-full bg-sol sm:size-6" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Chamada() {
  return (
    <section className="granulado relative overflow-hidden px-5 py-32 text-center sm:px-10 sm:py-44">
      <motion.div
        initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: MOLA }}
        className="absolute left-1/2 top-1/2 size-[80vw] max-w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sol sm:size-[48vw]"
      />
      <div className="relative">
        <motion.h2
          initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: MOLA }}
          className="titulo-largo text-[15vw] text-tinta sm:text-[9vw]"
        >
          Bora<br />evoluir?
        </motion.h2>
        <p className="mx-auto mt-6 max-w-md font-semibold text-tinta/80">
          O app é exclusivo para alunos. Fechou o personal, o Enzo libera seu acesso.
        </p>
        <a
          href={INSTAGRAM} target="_blank" rel="noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-tinta px-7 py-4 font-bold text-papel transition hover:scale-105"
        >
          <Instagram size={18} /> Chamar no Instagram
        </a>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="overflow-x-clip">
      <Navegacao />
      <Heroi />
      <Letreiro />
      <Sobre />
      <Metodo />
      <AppEmFoco />
      <Galeria />
      <Chamada />
      <footer className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] px-5 py-8 text-sm text-white/40 sm:flex-row sm:px-10">
        <Marca pequena />
        <p>© {new Date().getFullYear()} Enzo Shirosaki · Profissional de Educação Física</p>
        <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-papel">
          <Instagram size={15} /> @enzo_shirosakibt
        </a>
      </footer>
    </div>
  );
}
