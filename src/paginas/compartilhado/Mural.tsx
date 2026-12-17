import { motion } from 'motion/react';
import { ExternalLink, Megaphone, Pencil, Trash2, User } from 'lucide-react';
import { nomeDoAluno } from '../../dados/acoes';
import type { Conteudo } from '../../dominio/tipos';
import { useBanco } from '../../estado/Banco';
import { Vazio } from '../../ui/componentes';

/** Aceita só links http(s) para não abrir esquemas perigosos (javascript:, data:). */
export function linkSeguro(link?: string): string | undefined {
  if (!link) return undefined;
  try {
    const url = new URL(link);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function Mural({ conteudos, aoEditar, aoRemover }: {
  conteudos: readonly Conteudo[]; aoEditar?: (c: Conteudo) => void; aoRemover?: (c: Conteudo) => void;
}) {
  const { db } = useBanco();
  if (conteudos.length === 0) return <Vazio titulo="Nada no mural ainda" texto="Orientações e conteúdos do Enzo aparecem aqui." />;

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {conteudos.map((c, i) => {
        const url = linkSeguro(c.link);
        return (
          <motion.li
            key={c.id} initial={{ opacity: 0, y: 20, rotate: i % 2 ? 0.6 : -0.6 }} animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: i * 0.06, ease: [0.22, 1, 0.36, 1], duration: 0.6 }}
            className="group relative flex flex-col overflow-hidden rounded-3xl bg-carvao p-6 ring-1 ring-white/[0.06]"
          >
            <span className="absolute -right-10 -top-10 size-28 rounded-full bg-sol/15 transition group-hover:scale-125" />
            <div className="relative mb-3 flex items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${c.alunoId ? 'bg-lima/15 text-lima' : 'bg-white/10 text-white/70'}`}>
                {c.alunoId ? <><User size={11} /> {aoEditar ? nomeDoAluno(db, c.alunoId) : 'Só para você'}</> : <><Megaphone size={11} /> Todos os alunos</>}
              </span>
              <span className="text-xs text-white/35">{new Date(c.criadoEm).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
            </div>
            <h3 className="titulo-estreito relative text-2xl">{c.titulo}</h3>
            <p className="relative mt-2 whitespace-pre-line text-sm leading-relaxed text-white/70">{c.corpo}</p>
            {url && (
              <a href={url} target="_blank" rel="noreferrer noopener" className="relative mt-4 inline-flex items-center gap-1.5 self-start text-sm font-bold text-lima hover:underline">
                Abrir link <ExternalLink size={13} />
              </a>
            )}
            {(aoEditar || aoRemover) && (
              <div className="relative mt-4 flex gap-1 border-t border-white/[0.06] pt-3">
                {aoEditar && <button type="button" onClick={() => aoEditar(c)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white/50 hover:bg-white/10 hover:text-papel"><Pencil size={13} /> Editar</button>}
                {aoRemover && <button type="button" onClick={() => aoRemover(c)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white/40 hover:bg-sol/15 hover:text-sol-2"><Trash2 size={13} /> Excluir</button>}
              </div>
            )}
          </motion.li>
        );
      })}
    </ul>
  );
}
