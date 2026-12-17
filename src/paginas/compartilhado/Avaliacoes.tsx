import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { removerAvaliacao } from '../../dados/acoes';
import { CAMPO_IMC, classificarImc, contarCamposPreenchidos, GRUPOS_MEDIDAS } from '../../dominio/avaliacao';
import { formatarData } from '../../dominio/agenda';
import type { Avaliacao } from '../../dominio/tipos';
import { useBanco } from '../../estado/Banco';
import { Vazio } from '../../ui/componentes';

const fmt = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

function Delta({ atual, anterior, unidade }: { atual?: number; anterior?: number; unidade: string }) {
  if (atual === undefined || anterior === undefined || atual === anterior) return null;
  const d = Math.round((atual - anterior) * 10) / 10;
  return <span className="ml-1 text-[11px] font-bold text-white/45">{d > 0 ? '+' : ''}{fmt(d)} {unidade}</span>;
}

function Destaque({ rotulo, valor, unidade, anterior }: { rotulo: string; valor?: number; unidade: string; anterior?: number }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">{rotulo}</p>
      <p className="font-black">
        {valor === undefined ? '—' : `${fmt(valor)} ${unidade}`}
        <Delta atual={valor} anterior={anterior} unidade={unidade} />
      </p>
    </div>
  );
}

function Detalhes({ a, anterior }: { a: Avaliacao; anterior?: Avaliacao }) {
  const imc = a.medidas.imc;
  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
      <div className="flex flex-col gap-5 border-t border-white/[0.06] pt-5">
        {imc !== undefined && (
          <p className="text-sm"><span className="font-bold text-lima">IMC {fmt(imc)}</span> · {classificarImc(imc)}</p>
        )}
        {a.pressaoArterial && <p className="text-sm"><span className="text-white/45">Pressão arterial:</span> <b>{a.pressaoArterial} mmHg</b></p>}
        {GRUPOS_MEDIDAS.map((g) => {
          const preenchidos = g.campos.filter((c) => a.medidas[c.chave] !== undefined);
          if (preenchidos.length === 0) return null;
          return (
            <div key={g.titulo}>
              <p className="titulo-estreito mb-2 text-sm text-areia">{g.titulo}</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3">
                {preenchidos.map((c) => (
                  <p key={c.chave} className="flex justify-between gap-2 border-b border-white/[0.04] py-1">
                    <span className="text-white/55">{c.rotulo}</span>
                    <span className="font-bold">{fmt(a.medidas[c.chave]!)} {c.unidade}<Delta atual={a.medidas[c.chave]} anterior={anterior?.medidas[c.chave]} unidade="" /></span>
                  </p>
                ))}
              </div>
            </div>
          );
        })}
        {Object.values(a.fotos).some(Boolean) && (
          <div className="grid grid-cols-3 gap-2">
            {(['frente', 'costas', 'lado'] as const).map((lado) =>
              a.fotos[lado] ? (
                <figure key={lado} className="relative overflow-hidden rounded-xl">
                  <img src={a.fotos[lado]} alt={`Foto ${lado}`} className="aspect-[3/4] w-full object-cover" />
                  <figcaption className="absolute bottom-1.5 left-1.5 rounded-full bg-tinta/80 px-2 text-[10px] font-bold uppercase">{lado}</figcaption>
                </figure>
              ) : <div key={lado} />,
            )}
          </div>
        )}
        {a.observacoes && <p className="rounded-xl bg-white/[0.04] p-3 text-sm text-white/75">{a.observacoes}</p>}
      </div>
    </motion.div>
  );
}

export function ListaAvaliacoes({ avaliacoes, aoEditar }: { avaliacoes: readonly Avaliacao[]; aoEditar?: (a: Avaliacao) => void }) {
  const { atualizar } = useBanco();
  const [aberta, setAberta] = useState<string | null>(avaliacoes[0]?.id ?? null);
  if (avaliacoes.length === 0) return <Vazio titulo="Nenhuma avaliação ainda" texto="As avaliações físicas aparecem aqui." />;

  return (
    <ul className="flex flex-col gap-3">
      {avaliacoes.map((a, i) => {
        const anterior = avaliacoes[i + 1];
        const expandida = aberta === a.id;
        return (
          <motion.li key={a.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className={`rounded-3xl p-5 ring-1 transition ${expandida ? 'bg-carvao ring-lima/30' : 'bg-carvao/70 ring-white/[0.06]'}`}>
            <div className="flex items-start gap-4">
              <button type="button" onClick={() => setAberta(expandida ? null : a.id)} aria-expanded={expandida} className="flex flex-1 flex-wrap items-center gap-x-8 gap-y-3 text-left">
                <div className="min-w-28">
                  <p className="titulo-estreito text-xl">{formatarData(a.data, { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                  <p className="text-xs text-white/40">{contarCamposPreenchidos(a)} itens registrados{i === 0 ? ' · mais recente' : ''}</p>
                </div>
                <Destaque rotulo="Peso" valor={a.medidas.peso} unidade="kg" anterior={anterior?.medidas.peso} />
                <Destaque rotulo={CAMPO_IMC.rotulo} valor={a.medidas.imc} unidade="" anterior={anterior?.medidas.imc} />
                <Destaque rotulo="Gordura" valor={a.medidas.gordura} unidade="%" anterior={anterior?.medidas.gordura} />
                <ChevronDown size={18} className={`ml-auto text-white/40 transition ${expandida ? 'rotate-180' : ''}`} />
              </button>
              {aoEditar && (
                <div className="flex gap-1">
                  <button type="button" aria-label="Editar avaliação" onClick={() => aoEditar(a)} className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-papel"><Pencil size={15} /></button>
                  <button type="button" aria-label="Excluir avaliação" onClick={() => atualizar((d) => removerAvaliacao(d, a.id), 'Avaliação excluída.')} className="rounded-full p-2 text-white/30 hover:bg-sol/15 hover:text-sol-2"><Trash2 size={15} /></button>
                </div>
              )}
            </div>
            <AnimatePresence initial={false}>{expandida && <Detalhes a={a} anterior={anterior} />}</AnimatePresence>
          </motion.li>
        );
      })}
    </ul>
  );
}
