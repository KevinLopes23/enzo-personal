import type { Avaliacao, MedidasAvaliacao } from './tipos';

export interface CampoMedida {
  readonly chave: string;
  readonly rotulo: string;
  readonly unidade: string;
}

export interface GrupoMedidas {
  readonly titulo: string;
  readonly campos: readonly CampoMedida[];
}

const cm = (chave: string, rotulo: string): CampoMedida => ({ chave, rotulo, unidade: 'cm' });
const mm = (chave: string, rotulo: string): CampoMedida => ({ chave, rotulo, unidade: 'mm' });

export const GRUPOS_MEDIDAS: readonly GrupoMedidas[] = [
  {
    titulo: 'Gerais',
    campos: [
      { chave: 'peso', rotulo: 'Peso', unidade: 'kg' },
      { chave: 'altura', rotulo: 'Altura', unidade: 'cm' },
      { chave: 'gordura', rotulo: '% de gordura', unidade: '%' },
      { chave: 'massaMagra', rotulo: 'Massa magra', unidade: 'kg' },
      { chave: 'massaGorda', rotulo: 'Massa gorda', unidade: 'kg' },
    ],
  },
  {
    titulo: 'Sinais vitais',
    campos: [{ chave: 'fcRepouso', rotulo: 'FC de repouso', unidade: 'bpm' }],
  },
  {
    titulo: 'Circunferências',
    campos: [
      cm('pescoco', 'Pescoço'), cm('ombro', 'Ombro'), cm('torax', 'Tórax'), cm('cintura', 'Cintura'),
      cm('abdomen', 'Abdômen'), cm('quadril', 'Quadril'),
      cm('bracoRelaxadoD', 'Braço relaxado D'), cm('bracoRelaxadoE', 'Braço relaxado E'),
      cm('bracoContraidoD', 'Braço contraído D'), cm('bracoContraidoE', 'Braço contraído E'),
      cm('antebraco', 'Antebraço'), cm('coxaD', 'Coxa D'), cm('coxaE', 'Coxa E'),
      cm('panturrilhaD', 'Panturrilha D'), cm('panturrilhaE', 'Panturrilha E'),
    ],
  },
  {
    titulo: 'Dobras cutâneas',
    campos: [
      mm('dobraTricipital', 'Tricipital'), mm('dobraSubescapular', 'Subescapular'),
      mm('dobraPeitoral', 'Peitoral'), mm('dobraAxilarMedia', 'Axilar média'),
      mm('dobraSuprailiaca', 'Suprailíaca'), mm('dobraAbdominal', 'Abdominal'), mm('dobraCoxa', 'Coxa'),
    ],
  },
];

export const CAMPO_IMC: CampoMedida = { chave: 'imc', rotulo: 'IMC', unidade: 'kg/m²' };

export const TODOS_CAMPOS: readonly CampoMedida[] = [
  ...GRUPOS_MEDIDAS.flatMap((g) => g.campos),
  CAMPO_IMC,
];

/** IMC com 1 casa decimal; altura em cm. Retorna undefined se faltar dado ou for inválido. */
export function calcularImc(pesoKg?: number, alturaCm?: number): number | undefined {
  if (!pesoKg || !alturaCm || pesoKg <= 0 || alturaCm <= 0) return undefined;
  const alturaM = alturaCm / 100;
  return Math.round((pesoKg / (alturaM * alturaM)) * 10) / 10;
}

export function classificarImc(imc: number): string {
  if (imc < 18.5) return 'Abaixo do peso';
  if (imc < 25) return 'Peso normal';
  if (imc < 30) return 'Sobrepeso';
  if (imc < 35) return 'Obesidade grau I';
  if (imc < 40) return 'Obesidade grau II';
  return 'Obesidade grau III';
}

/** Medidas com o IMC calculado a partir de peso e altura (quando houver). */
export function medidasComImc(medidas: MedidasAvaliacao): MedidasAvaliacao {
  const imc = calcularImc(medidas.peso, medidas.altura);
  const resto = Object.fromEntries(Object.entries(medidas).filter(([k]) => k !== 'imc'));
  return imc === undefined ? resto : { ...resto, imc };
}

/**
 * Converte o texto digitado ("72,5", " 80 ", "") em número.
 * Vazio ou inválido vira undefined (todos os campos são opcionais).
 */
export function lerNumero(texto: string): number | undefined {
  const limpo = texto.trim().replace(',', '.');
  if (limpo === '') return undefined;
  const n = Number(limpo);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

/** Faixas plausíveis para pegar erros de digitação comuns (ex.: altura em metros). */
const FAIXAS: Readonly<Record<string, readonly [number, number]>> = {
  peso: [20, 300],
  altura: [50, 250],
  gordura: [1, 70],
  fcRepouso: [25, 220],
};

/**
 * Converte os textos digitados em medidas. Devolve a lista de problemas
 * (campo preenchido que não é número, ou fora da faixa plausível).
 */
export function lerMedidas(textos: Readonly<Record<string, string>>): { medidas: MedidasAvaliacao; problemas: string[] } {
  const rotulos = new Map(TODOS_CAMPOS.map((c) => [c.chave, c]));
  const medidas: Record<string, number> = {};
  const problemas: string[] = [];
  for (const [chave, texto] of Object.entries(textos)) {
    if (texto.trim() === '') continue;
    const campo = rotulos.get(chave);
    const nome = campo?.rotulo ?? chave;
    const valor = lerNumero(texto);
    if (valor === undefined) {
      problemas.push(`${nome}: "${texto.trim()}" não é um número válido.`);
      continue;
    }
    const faixa = FAIXAS[chave];
    if (faixa && (valor < faixa[0] || valor > faixa[1])) {
      problemas.push(`${nome}: ${texto.trim()} ${campo?.unidade ?? ''} parece errado (esperado entre ${faixa[0]} e ${faixa[1]}).`);
      continue;
    }
    medidas[chave] = valor;
  }
  return { medidas, problemas };
}

export function contarCamposPreenchidos(a: Avaliacao): number {
  const medidas = Object.values(a.medidas).filter((v) => v !== undefined).length;
  const fotos = Object.values(a.fotos).filter(Boolean).length;
  return medidas + fotos + (a.pressaoArterial ? 1 : 0) + (a.observacoes ? 1 : 0);
}
