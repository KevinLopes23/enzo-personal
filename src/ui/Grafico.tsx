import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatarData } from '../dominio/agenda';
import type { Ponto } from '../dominio/evolucao';

interface Props {
  readonly pontos: readonly Ponto[];
  readonly unidade: string;
  readonly cor?: string;
}

const formatar = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

export function GraficoEvolucao({ pontos, unidade, cor = '#d6ff3d' }: Props) {
  const dados = pontos.map((p) => ({ ...p, rotulo: formatarData(p.data, { day: '2-digit', month: 'short', year: '2-digit' }) }));
  const gradiente = `grad-${cor.replace('#', '')}`;
  return (
    <div className="h-72 w-full" role="img" aria-label={`Gráfico de evolução em ${unidade}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={dados} margin={{ top: 16, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id={gradiente} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={cor} stopOpacity={0.35} />
              <stop offset="100%" stopColor={cor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="rotulo" tick={{ fill: 'rgba(255,255,255,0.45)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis
            domain={['auto', 'auto']} tickFormatter={formatar} width={48}
            tick={{ fill: 'rgba(255,255,255,0.45)', fontSize: 11 }} axisLine={false} tickLine={false}
          />
          <Tooltip
            cursor={{ stroke: 'rgba(255,255,255,0.2)' }}
            contentStyle={{ background: '#0c0c0b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, fontWeight: 700 }}
            labelStyle={{ color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}
            formatter={(v) => [`${formatar(Number(v))} ${unidade}`, '']}
            separator=""
          />
          <Area
            type="monotone" dataKey="valor" stroke={cor} strokeWidth={3} fill={`url(#${gradiente})`}
            dot={{ r: 4, fill: '#0c0c0b', stroke: cor, strokeWidth: 2 }} activeDot={{ r: 6, fill: cor }}
            animationDuration={1100}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
