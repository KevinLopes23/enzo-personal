import type { Aula, StatusAula } from './tipos';

const MS_DIA = 86_400_000;

/** Data local de hoje em AAAA-MM-DD. */
export function hojeIso(agora: Date = new Date()): string {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/** Data e hora locais (AAAA-MM-DDTHH:MM:SS), para que slice(0, 10) seja o dia local. */
export function agoraLocalIso(agora: Date = new Date()): string {
  const hms = [agora.getHours(), agora.getMinutes(), agora.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
  return `${hojeIso(agora)}T${hms}`;
}

function paraUtc(iso: string): number {
  const [a, m, d] = iso.split('-').map(Number);
  return Date.UTC(a, m - 1, d);
}

export function somarDias(iso: string, dias: number): string {
  return new Date(paraUtc(iso) + dias * MS_DIA).toISOString().slice(0, 10);
}

/** 0 = domingo … 6 = sábado */
export function diaDaSemana(iso: string): number {
  return new Date(paraUtc(iso)).getUTCDay();
}

export function compararAulas(a: Aula, b: Aula): number {
  return `${a.data} ${a.hora}`.localeCompare(`${b.data} ${b.hora}`);
}

export interface Recorrencia {
  readonly alunoId: string;
  readonly inicio: string;
  readonly hora: string;
  readonly diasSemana: readonly number[];
  readonly semanas: number;
}

/** Gera as aulas de um pacote semanal (ex.: seg e qua às 07:00 por 4 semanas). */
export function gerarRecorrencia(r: Recorrencia, novoId: () => string): Aula[] {
  if (r.diasSemana.length === 0 || r.semanas < 1) return [];
  const total = r.semanas * 7;
  return Array.from({ length: total }, (_, i) => somarDias(r.inicio, i))
    .filter((data) => r.diasSemana.includes(diaDaSemana(data)))
    .map((data) => ({ id: novoId(), alunoId: r.alunoId, data, hora: r.hora, status: 'agendada' as const }));
}

export function mudarStatus(aulas: readonly Aula[], id: string, status: StatusAula): Aula[] {
  return aulas.map((a) => (a.id === id ? { ...a, status } : a));
}

/** Marca uma reposição para uma falta, ligando as duas aulas. */
export function reagendar(
  aulas: readonly Aula[],
  faltaId: string,
  data: string,
  hora: string,
  novoId: string,
): Aula[] {
  const falta = aulas.find((a) => a.id === faltaId);
  if (!falta) throw new Error('Aula não encontrada.');
  if (falta.status !== 'falta') throw new Error('Só dá para remarcar uma aula marcada como falta.');
  if (falta.reposicaoId) throw new Error('Essa falta já foi remarcada.');
  const reposicao: Aula = { id: novoId, alunoId: falta.alunoId, data, hora, status: 'agendada', origemId: falta.id };
  return [...aulas.map((a) => (a.id === faltaId ? { ...a, reposicaoId: novoId } : a)), reposicao];
}

export function faltasParaRemarcar(aulas: readonly Aula[]): Aula[] {
  return aulas.filter((a) => a.status === 'falta' && !a.reposicaoId).sort(compararAulas);
}

export function proximasAulas(aulas: readonly Aula[], hoje: string): Aula[] {
  return aulas.filter((a) => a.status === 'agendada' && a.data >= hoje).sort(compararAulas);
}

/** Aulas agendadas cuja data já passou e ainda não receberam check nem falta. */
export function semCheck(aulas: readonly Aula[], hoje: string): Aula[] {
  return aulas.filter((a) => a.status === 'agendada' && a.data < hoje).sort(compararAulas);
}

export function historico(aulas: readonly Aula[]): Aula[] {
  return aulas.filter((a) => a.status !== 'agendada').sort((a, b) => compararAulas(b, a));
}

export interface ResumoAgenda {
  readonly realizadas: number;
  readonly faltas: number;
  readonly paraRemarcar: number;
  readonly agendadas: number;
  readonly frequencia: number | undefined; // % de presença entre realizadas + faltas
}

export function resumoAgenda(aulas: readonly Aula[], hoje: string): ResumoAgenda {
  const realizadas = aulas.filter((a) => a.status === 'realizada').length;
  const faltas = aulas.filter((a) => a.status === 'falta').length;
  const base = realizadas + faltas;
  return {
    realizadas,
    faltas,
    paraRemarcar: faltasParaRemarcar(aulas).length,
    agendadas: proximasAulas(aulas, hoje).length,
    frequencia: base === 0 ? undefined : Math.round((realizadas / base) * 100),
  };
}

export const ROTULO_STATUS: Readonly<Record<StatusAula, string>> = {
  agendada: 'Agendada',
  realizada: 'Realizada',
  falta: 'Falta',
  cancelada: 'Cancelada',
};

export const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

export function formatarData(iso: string, opcoes: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' }): string {
  return new Date(paraUtc(iso)).toLocaleDateString('pt-BR', { ...opcoes, timeZone: 'UTC' });
}
