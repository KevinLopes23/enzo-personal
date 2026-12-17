import { TODOS_CAMPOS } from './avaliacao';
import type { Avaliacao, RegistroCarga } from './tipos';

export interface Ponto {
  readonly data: string;
  readonly valor: number;
}

export interface OpcaoEvolucao {
  readonly id: string; // "medida:peso" | "carga:Supino reto"
  readonly grupo: 'Medidas' | 'Cargas';
  readonly rotulo: string;
  readonly unidade: string;
  readonly pontos: readonly Ponto[];
}

export function serieMedida(avaliacoes: readonly Avaliacao[], chave: string): Ponto[] {
  return avaliacoes
    .flatMap((a) => {
      const valor = a.medidas[chave];
      return valor === undefined ? [] : [{ data: a.data, valor }];
    })
    .sort((a, b) => a.data.localeCompare(b.data));
}

/** Maior carga registrada por dia em um exercício (pelo nome, para juntar treinos diferentes). */
export function serieCarga(registros: readonly RegistroCarga[], exercicioNome: string): Ponto[] {
  const alvo = exercicioNome.trim().toLowerCase();
  const porDia = new Map<string, number>();
  for (const r of registros) {
    if (r.exercicioNome.trim().toLowerCase() !== alvo) continue;
    const dia = r.data.slice(0, 10);
    porDia.set(dia, Math.max(porDia.get(dia) ?? 0, r.carga));
  }
  return [...porDia.entries()]
    .map(([data, valor]) => ({ data, valor }))
    .sort((a, b) => a.data.localeCompare(b.data));
}

export function opcoesEvolucao(
  avaliacoes: readonly Avaliacao[],
  registros: readonly RegistroCarga[],
): OpcaoEvolucao[] {
  const medidas = TODOS_CAMPOS.map((c) => ({
    id: `medida:${c.chave}`,
    grupo: 'Medidas' as const,
    rotulo: c.rotulo,
    unidade: c.unidade,
    pontos: serieMedida(avaliacoes, c.chave),
  }));
  const nomes = [...new Set(registros.map((r) => r.exercicioNome.trim()))].sort((a, b) => a.localeCompare(b));
  const cargas = nomes.map((nome) => ({
    id: `carga:${nome}`,
    grupo: 'Cargas' as const,
    rotulo: nome,
    unidade: 'kg',
    pontos: serieCarga(registros, nome),
  }));
  return [...medidas, ...cargas].filter((o) => o.pontos.length > 0);
}

export interface Variacao {
  readonly inicial: number;
  readonly atual: number;
  readonly delta: number;
  readonly percentual: number | undefined;
}

export function variacao(pontos: readonly Ponto[]): Variacao | undefined {
  if (pontos.length === 0) return undefined;
  const inicial = pontos[0].valor;
  const atual = pontos[pontos.length - 1].valor;
  const delta = Math.round((atual - inicial) * 10) / 10;
  return {
    inicial,
    atual,
    delta,
    percentual: inicial === 0 ? undefined : Math.round((delta / inicial) * 1000) / 10,
  };
}

/** Último registro de carga de um exercício (para mostrar "última vez: 40 kg"). */
export function ultimaCarga(registros: readonly RegistroCarga[], exercicioId: string): RegistroCarga | undefined {
  return registros
    .filter((r) => r.exercicioId === exercicioId)
    .reduce<RegistroCarga | undefined>((ultimo, r) => (!ultimo || r.data > ultimo.data ? r : ultimo), undefined);
}
