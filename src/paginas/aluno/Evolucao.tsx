import { motion } from 'motion/react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { avaliacoesDe, registrosDe } from '../../dados/acoes';
import { formatarData } from '../../dominio/agenda';
import { opcoesEvolucao, variacao } from '../../dominio/evolucao';
import { useBanco, useUsuario } from '../../estado/Banco';
import { Cartao, Selecao, TituloPagina, Vazio } from '../../ui/componentes';
import { GraficoEvolucao } from '../../ui/Grafico';

const fmt = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

export function PainelEvolucao({ alunoId }: { alunoId: string }) {
  const { db } = useBanco();
  const opcoes = useMemo(() => opcoesEvolucao(avaliacoesDe(db, alunoId), registrosDe(db, alunoId)), [db, alunoId]);
  const [escolha, setEscolha] = useState<string>('');
  const atual = opcoes.find((o) => o.id === escolha) ?? opcoes[0];

  if (!atual) return <Vazio titulo="Ainda sem dados para o gráfico" texto="As medidas das avaliações e as cargas registradas aparecem aqui." />;

  const v = variacao(atual.pontos);
  const ehCarga = atual.grupo === 'Cargas';
  const subiu = (v?.delta ?? 0) > 0;
  const grupos = (['Medidas', 'Cargas'] as const).map((g) => [g, opcoes.filter((o) => o.grupo === g)] as const).filter(([, l]) => l.length);

  return (
    <Cartao>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-xs">
          <Selecao rotulo="O que você quer ver?" value={atual.id} onChange={(e) => setEscolha(e.target.value)}>
            {grupos.map(([g, lista]) => (
              <optgroup key={g} label={g === 'Cargas' ? 'Cargas nos exercícios' : 'Medidas da avaliação'}>
                {lista.map((o) => <option key={o.id} value={o.id}>{o.rotulo}</option>)}
              </optgroup>
            ))}
          </Selecao>
        </div>
        {v && (
          <motion.div key={atual.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-end gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/45">Atual</p>
              <p className="titulo-largo text-4xl">{fmt(v.atual)}<span className="ml-1 text-base text-white/50">{atual.unidade}</span></p>
            </div>
            {v.delta !== 0 && (
              <span className={`mb-1 inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-black ${ehCarga && subiu ? 'bg-lima text-tinta' : 'bg-white/10'}`}>
                {subiu ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
                {subiu ? '+' : ''}{fmt(v.delta)} {atual.unidade}
                {v.percentual !== undefined && <span className="font-semibold opacity-70"> ({subiu ? '+' : ''}{fmt(v.percentual)}%)</span>}
              </span>
            )}
          </motion.div>
        )}
      </div>
      <div className="mt-6">
        {atual.pontos.length > 1 ? (
          <GraficoEvolucao key={atual.id} pontos={atual.pontos} unidade={atual.unidade} cor={ehCarga ? '#d6ff3d' : '#ff5a45'} />
        ) : (
          <p className="rounded-2xl bg-white/[0.03] p-6 text-center text-sm text-white/50">
            Só um registro até agora ({fmt(atual.pontos[0].valor)} {atual.unidade} em {formatarData(atual.pontos[0].data)}). O gráfico aparece a partir do segundo.
          </p>
        )}
      </div>
    </Cartao>
  );
}

export default function Evolucao() {
  const eu = useUsuario();
  return (
    <>
      <TituloPagina sobre="Seu progresso" titulo="Evolução" />
      <PainelEvolucao alunoId={eu.id} />
    </>
  );
}
