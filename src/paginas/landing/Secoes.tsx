import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { CalendarCheck, ClipboardList, Dumbbell, LineChart } from 'lucide-react';
import { useRef } from 'react';

const MOLA = [0.22, 1, 0.36, 1] as const;

function Revelar({ children, atraso = 0, className = '' }: { children: React.ReactNode; atraso?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, delay: atraso, ease: MOLA }} className={className}
    >
      {children}
    </motion.div>
  );
}

function FotoParallax({ src, alt, progresso, faixa, className }: {
  src: string; alt: string; progresso: MotionValue<number>; faixa: [string, string]; className: string;
}) {
  const y = useTransform(progresso, [0, 1], faixa);
  return (
    <motion.figure style={{ y }} className={`absolute overflow-hidden rounded-3xl ring-1 ring-white/10 ${className}`}>
      <motion.img
        src={src} alt={alt} loading="lazy"
        initial={{ scale: 1.2 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: MOLA }}
        className="size-full object-cover"
      />
    </motion.figure>
  );
}

export function Sobre() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const pilares = ['Educação Física', 'Professor de beach tennis', 'Metodologia Flavinho Arouca', 'Projeto Shirosaki · taiko'];

  return (
    <section id="sobre" ref={ref} className="relative grid gap-16 px-5 py-28 sm:px-10 lg:grid-cols-2 lg:items-center lg:py-40">
      <div className="relative h-[520px] sm:h-[640px]">
        <FotoParallax src="fotos/quadra-raquete.webp" alt="Enzo com raquete de beach tennis" progresso={scrollYProgress} faixa={['8%', '-8%']} className="left-0 top-6 h-[70%] w-[58%]" />
        <FotoParallax src="fotos/taiko-palco.webp" alt="Enzo tocando taiko no palco" progresso={scrollYProgress} faixa={['30%', '-25%']} className="right-0 top-0 h-[48%] w-[44%]" />
        <FotoParallax src="fotos/treino-noturno.webp" alt="Enzo dando treino à noite na quadra de areia" progresso={scrollYProgress} faixa={['20%', '-35%']} className="bottom-0 right-[8%] h-[44%] w-[46%]" />
        <motion.div
          initial={{ rotate: -90, scale: 0 }} whileInView={{ rotate: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: MOLA }}
          className="absolute bottom-10 left-6 grid size-28 place-items-center rounded-full bg-lima text-center text-xs font-black uppercase leading-tight text-tinta sm:size-32"
        >
          Corpo<br />+<br />Quadra
        </motion.div>
      </div>

      <div>
        <Revelar><p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-sol">Quem é</p></Revelar>
        <Revelar atraso={0.05}>
          <h2 className="titulo-largo text-5xl sm:text-7xl">Da quadra<br />ao palco,<br /><span className="text-sol">o mesmo foco.</span></h2>
        </Revelar>
        <Revelar atraso={0.1}>
          <p className="mt-8 max-w-lg text-lg text-white/70">
            O Enzo é profissional de Educação Física e professor de beach tennis. Também toca taiko, o tambor japonês,
            e leva a disciplina do palco para a quadra e para o treino de cada aluno.
          </p>
        </Revelar>
        <Revelar atraso={0.15}>
          <ul className="mt-8 flex flex-wrap gap-2">
            {pilares.map((p) => (
              <li key={p} className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-white/15">{p}</li>
            ))}
          </ul>
        </Revelar>
      </div>
    </section>
  );
}

const PASSOS = [
  { n: '01', icone: ClipboardList, titulo: 'Avaliação física', texto: 'Peso, composição corporal, circunferências, dobras, sinais vitais e fotos. Tudo registrado, nada no papel.' },
  { n: '02', icone: Dumbbell, titulo: 'Treino sob medida', texto: 'Seu treino aparece no app com séries, repetições e carga sugerida. Você anota a carga de cada exercício.' },
  { n: '03', icone: CalendarCheck, titulo: 'Agenda com check', texto: 'Seus dias de personal ficam marcados. Faltou? A reposição é remarcada e fica no histórico.' },
  { n: '04', icone: LineChart, titulo: 'Evolução em gráfico', texto: 'Qualquer medida ou carga vira gráfico ao longo do tempo. A evolução fica visível.' },
] as const;

export function Metodo() {
  return (
    <section id="metodo" className="bg-areia px-5 py-28 text-tinta sm:px-10 lg:py-40">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Revelar><p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-sol">Como funciona</p></Revelar>
          <Revelar atraso={0.05}><h2 className="titulo-largo text-5xl sm:text-7xl">Método<br />em 4<br />tempos.</h2></Revelar>
          <Revelar atraso={0.1}><p className="mt-6 max-w-sm text-lg text-tinta/70">Acompanhamento de perto, dentro e fora da academia.</p></Revelar>
        </div>
        <div className="flex flex-col gap-5">
          {PASSOS.map((p, i) => (
            <motion.article
              key={p.n}
              initial={{ opacity: 0, x: 60, rotate: 2 }} whileInView={{ opacity: 1, x: 0, rotate: 0 }}
              viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, delay: i * 0.06, ease: MOLA }}
              whileHover={{ y: -6 }}
              className="group rounded-[2rem] bg-tinta p-7 text-papel shadow-2xl sm:p-9"
              style={{ marginLeft: `${(i % 2) * 24}px` }}
            >
              <div className="flex items-start justify-between">
                <span className="titulo-largo text-6xl text-sol transition group-hover:text-lima">{p.n}</span>
                <p.icone className="text-white/40" size={28} />
              </div>
              <h3 className="titulo-estreito mt-6 text-3xl">{p.titulo}</h3>
              <p className="mt-3 text-white/65">{p.texto}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Celular({ progresso }: { progresso: MotionValue<number> }) {
  const rotate = useTransform(progresso, [0, 0.5, 1], [-14, 0, 8]);
  const y = useTransform(progresso, [0, 1], [80, -80]);
  const linhas = [
    { nome: 'Agachamento livre', carga: '40 kg', delta: '+10' },
    { nome: 'Leg press 45°', carga: '160 kg', delta: '+40' },
    { nome: 'Supino reto', carga: '26 kg', delta: '+6' },
  ];
  return (
    <motion.div style={{ rotate, y }} className="relative mx-auto w-[290px] rounded-[2.8rem] bg-grafite p-3 shadow-[0_40px_120px_-20px_rgba(229,53,43,0.45)] ring-1 ring-white/10">
      <div className="overflow-hidden rounded-[2.2rem] bg-tinta p-5">
        <div className="mx-auto mb-5 h-5 w-24 rounded-full bg-grafite" />
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-sol">Sua evolução</p>
        <p className="titulo-largo mt-1 text-2xl">−3,4 kg</p>
        <p className="text-xs text-white/50">em 4 meses</p>
        <svg viewBox="0 0 240 90" className="mt-4 w-full" aria-hidden>
          <motion.path
            d="M0 20 C 40 22, 60 40, 90 44 S 150 60, 180 66 S 220 76, 240 80"
            fill="none" stroke="#d6ff3d" strokeWidth="3.5" strokeLinecap="round"
            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease: MOLA }}
          />
          {[[0, 20], [90, 44], [180, 66], [240, 80]].map(([cx, cy], i) => (
            <motion.circle key={i} cx={cx} cy={cy} r="4.5" fill="#0c0c0b" stroke="#d6ff3d" strokeWidth="2.5"
              initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 + i * 0.35 }} />
          ))}
        </svg>
        <div className="mt-5 flex flex-col gap-2">
          {linhas.map((l, i) => (
            <motion.div
              key={l.nome}
              initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.6 + i * 0.12 }}
              className="flex items-center justify-between rounded-2xl bg-white/[0.05] px-3 py-2.5"
            >
              <span className="text-xs font-semibold">{l.nome}</span>
              <span className="flex items-center gap-2 text-xs">
                <span className="font-black">{l.carga}</span>
                <span className="rounded-full bg-lima px-1.5 py-0.5 text-[10px] font-black text-tinta">{l.delta}</span>
              </span>
            </motion.div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-sol p-3 text-tinta">
          <p className="text-[10px] font-bold uppercase tracking-wider">Próxima aula</p>
          <p className="text-sm font-black">Segunda · 07:00</p>
        </div>
      </div>
    </motion.div>
  );
}

export function AppEmFoco() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const recursos = [
    'Treino do dia com carga sugerida',
    'Registro da sua carga em cada exercício',
    'Avaliações físicas com fotos',
    'Gráfico de qualquer medida ou carga',
    'Agenda com próximas aulas e reposições',
    'Orientações e conteúdos do Enzo',
  ];
  return (
    <section id="app" ref={ref} className="relative overflow-hidden px-5 py-28 sm:px-10 lg:py-40">
      <div className="mx-auto grid max-w-6xl items-center gap-20 lg:grid-cols-2">
        <div>
          <Revelar><p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-lima">Exclusivo para alunos</p></Revelar>
          <Revelar atraso={0.05}><h2 className="titulo-largo text-5xl sm:text-7xl">O treino<br />no seu<br /><span className="text-lima">bolso.</span></h2></Revelar>
          <ul className="mt-10 flex flex-col">
            {recursos.map((r, i) => (
              <motion.li
                key={r}
                initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.6, ease: MOLA }}
                className="flex items-center gap-4 border-b border-white/10 py-4 text-lg font-semibold"
              >
                <span className="titulo-estreito w-8 text-sm text-sol">{String(i + 1).padStart(2, '0')}</span>
                {r}
              </motion.li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-white/45">Sem compras dentro do app. O acesso é liberado pelo Enzo.</p>
        </div>
        <Celular progresso={scrollYProgress} />
      </div>
    </section>
  );
}

const FOTOS_GALERIA = [
  { src: 'saque.webp', legenda: 'Na quadra', largura: 'w-[70vw] sm:w-[30vw]' },
  { src: 'taiko-forca.webp', legenda: 'No palco · taiko', largura: 'w-[70vw] sm:w-[26vw]' },
  { src: 'turma.webp', legenda: 'A turma', largura: 'w-[85vw] sm:w-[44vw]' },
  { src: 'campeao.webp', legenda: 'Campeão', largura: 'w-[70vw] sm:w-[28vw]' },
  { src: 'taiko-tambor.webp', legenda: 'Disciplina', largura: 'w-[70vw] sm:w-[26vw]' },
  { src: 'ct-alunos.webp', legenda: 'Alunos no CT', largura: 'w-[70vw] sm:w-[32vw]' },
  { src: 'corrida.webp', legenda: 'Fora da quadra também', largura: 'w-[70vw] sm:w-[26vw]' },
  { src: 'alunas-podio.webp', legenda: 'Pódio das alunas', largura: 'w-[70vw] sm:w-[32vw]' },
] as const;

export function Galeria() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['2%', '-78%']);
  return (
    <section id="galeria" ref={ref} className="relative h-[320vh] bg-carvao">
      <div className="sticky top-0 flex h-dvh flex-col justify-center overflow-hidden">
        <div className="mb-8 flex items-end justify-between px-5 sm:px-10">
          <h2 className="titulo-largo text-5xl sm:text-8xl">Quadra<br /><span className="text-sol">& palco</span></h2>
          <p className="hidden max-w-xs text-right text-white/50 sm:block">Torneios, aulas, alunos e o taiko. Role para ver.</p>
        </div>
        <motion.div style={{ x }} className="flex gap-5 pl-5 sm:pl-10">
          {FOTOS_GALERIA.map((f, i) => (
            <figure key={f.src} className={`group relative h-[52dvh] shrink-0 overflow-hidden rounded-[2rem] ${f.largura}`}>
              <img src={`fotos/${f.src}`} alt={f.legenda} loading="lazy" className="size-full object-cover transition duration-700 ease-mola group-hover:scale-105" />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-tinta/90 to-transparent p-5">
                <span className="titulo-estreito text-2xl">{f.legenda}</span>
                <span className="titulo-largo text-sm text-lima">{String(i + 1).padStart(2, '0')}</span>
              </figcaption>
            </figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
