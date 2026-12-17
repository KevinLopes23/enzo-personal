import { describe, expect, it } from 'vitest';
import { calcularImc, classificarImc, lerMedidas, lerNumero, medidasComImc } from './avaliacao';
import {
  agoraLocalIso, diaDaSemana, faltasParaRemarcar, gerarRecorrencia, historico, proximasAulas, reagendar, resumoAgenda, semCheck, somarDias,
} from './agenda';
import { opcoesEvolucao, serieCarga, serieMedida, ultimaCarga, variacao } from './evolucao';
import { emailValido, gerarSenhaProvisoria, hashSenha, validarSenha } from './senha';
import type { Aula, Avaliacao, RegistroCarga } from './tipos';

const aula = (p: Partial<Aula> & Pick<Aula, 'id' | 'data'>): Aula => ({ alunoId: 'u1', hora: '07:00', status: 'agendada', ...p });

describe('avaliação física', () => {
  it('calcula o IMC com uma casa decimal a partir de peso e altura em cm', () => {
    expect(calcularImc(70, 175)).toBe(22.9);
  });

  it('não calcula IMC quando falta peso ou altura', () => {
    expect(calcularImc(undefined, 175)).toBeUndefined();
    expect(calcularImc(70, 0)).toBeUndefined();
  });

  it('classifica o IMC nas faixas da OMS', () => {
    expect(classificarImc(17)).toBe('Abaixo do peso');
    expect(classificarImc(22.9)).toBe('Peso normal');
    expect(classificarImc(27)).toBe('Sobrepeso');
    expect(classificarImc(41)).toBe('Obesidade grau III');
  });

  it('acrescenta o IMC às medidas e o remove se peso ou altura forem apagados', () => {
    expect(medidasComImc({ peso: 70, altura: 175 })).toEqual({ peso: 70, altura: 175, imc: 22.9 });
    expect(medidasComImc({ peso: 70, imc: 22.9 })).toEqual({ peso: 70 });
  });

  it('lê as medidas digitadas e aponta texto inválido ou valor fora da faixa', () => {
    const { medidas, problemas } = lerMedidas({ peso: '70,5', altura: '1,75', cintura: '72 cm', quadril: '', abdomen: '80' });
    expect(medidas).toEqual({ peso: 70.5, abdomen: 80 });
    expect(problemas).toHaveLength(2);
    expect(problemas[0]).toMatch(/^Altura: 1,75 cm parece errado/);
    expect(problemas[1]).toMatch(/^Cintura: "72 cm" não é um número/);
  });

  it('gera data e hora locais cujo dia bate com o dia local', () => {
    const noite = new Date(2026, 11, 17, 23, 30, 5); // 23h30 local
    expect(agoraLocalIso(noite)).toBe('2026-12-17T23:30:05');
  });

  it('lê números digitados com vírgula e trata vazio como não preenchido', () => {
    expect(lerNumero(' 72,5 ')).toBe(72.5);
    expect(lerNumero('')).toBeUndefined();
    expect(lerNumero('abc')).toBeUndefined();
    expect(lerNumero('-3')).toBeUndefined();
  });
});

describe('agenda', () => {
  it('soma dias atravessando o mês e sabe o dia da semana', () => {
    expect(somarDias('2026-12-30', 3)).toBe('2027-01-02');
    expect(diaDaSemana('2026-12-17')).toBe(4); // quinta
  });

  it('gera aulas só nos dias da semana escolhidos', () => {
    let n = 0;
    const aulas = gerarRecorrencia(
      { alunoId: 'u1', inicio: '2026-12-14', hora: '07:00', diasSemana: [1, 3], semanas: 2 },
      () => `a${++n}`,
    );
    expect(aulas.map((a) => a.data)).toEqual(['2026-12-14', '2026-12-16', '2026-12-21', '2026-12-23']);
    expect(aulas.every((a) => a.status === 'agendada')).toBe(true);
  });

  it('não gera nada sem dias da semana', () => {
    expect(gerarRecorrencia({ alunoId: 'u1', inicio: '2026-12-14', hora: '07:00', diasSemana: [], semanas: 4 }, () => 'x')).toEqual([]);
  });

  it('remarca uma falta ligando a reposição à aula original', () => {
    const aulas = [aula({ id: 'f1', data: '2026-12-10', status: 'falta' })];
    const resultado = reagendar(aulas, 'f1', '2026-12-20', '08:00', 'r1');
    expect(resultado).toHaveLength(2);
    expect(resultado.find((a) => a.id === 'f1')?.reposicaoId).toBe('r1');
    expect(resultado.find((a) => a.id === 'r1')).toMatchObject({ origemId: 'f1', status: 'agendada', hora: '08:00' });
    expect(aulas[0].reposicaoId).toBeUndefined(); // não altera o original
  });

  it('recusa remarcar aula que não é falta ou que já foi remarcada', () => {
    expect(() => reagendar([aula({ id: 'a', data: '2026-12-10' })], 'a', '2026-12-20', '08:00', 'r')).toThrow(/falta/);
    expect(() =>
      reagendar([aula({ id: 'a', data: '2026-12-10', status: 'falta', reposicaoId: 'x' })], 'a', '2026-12-20', '08:00', 'r'),
    ).toThrow(/já foi remarcada/);
  });

  it('separa próximas, sem check, faltas pendentes e histórico', () => {
    const aulas = [
      aula({ id: 'passada', data: '2026-12-10' }),
      aula({ id: 'feita', data: '2026-12-11', status: 'realizada' }),
      aula({ id: 'falta', data: '2026-12-12', status: 'falta' }),
      aula({ id: 'remarcada', data: '2026-12-13', status: 'falta', reposicaoId: 'x' }),
      aula({ id: 'futura', data: '2026-12-20' }),
    ];
    const hoje = '2026-12-17';
    expect(proximasAulas(aulas, hoje).map((a) => a.id)).toEqual(['futura']);
    expect(semCheck(aulas, hoje).map((a) => a.id)).toEqual(['passada']);
    expect(faltasParaRemarcar(aulas).map((a) => a.id)).toEqual(['falta']);
    expect(historico(aulas).map((a) => a.id)).toEqual(['remarcada', 'falta', 'feita']);
    expect(resumoAgenda(aulas, hoje)).toEqual({ realizadas: 1, faltas: 2, paraRemarcar: 1, agendadas: 1, frequencia: 33 });
  });

  it('não calcula frequência sem aulas concluídas', () => {
    expect(resumoAgenda([], '2026-12-17').frequencia).toBeUndefined();
  });
});

describe('evolução', () => {
  const av = (data: string, medidas: Record<string, number>): Avaliacao => ({ id: data, alunoId: 'u1', data, medidas, fotos: {} });
  const rg = (data: string, carga: number, nome = 'Supino reto'): RegistroCarga => ({
    id: `${data}-${carga}`, alunoId: 'u1', treinoId: 't', exercicioId: 'e', exercicioNome: nome, carga, data,
  });

  it('monta a série de uma medida em ordem de data, ignorando avaliações sem ela', () => {
    const avs = [av('2026-03-01', { peso: 70 }), av('2026-01-01', { peso: 72 }), av('2026-02-01', { cintura: 80 })];
    expect(serieMedida(avs, 'peso')).toEqual([{ data: '2026-01-01', valor: 72 }, { data: '2026-03-01', valor: 70 }]);
  });

  it('usa a maior carga do dia e junta exercícios com o mesmo nome', () => {
    const regs = [rg('2026-01-02', 20), rg('2026-01-02', 24), rg('2026-01-09', 26, ' supino RETO ')];
    expect(serieCarga(regs, 'Supino reto')).toEqual([{ data: '2026-01-02', valor: 24 }, { data: '2026-01-09', valor: 26 }]);
  });

  it('lista só medidas e cargas que têm dados', () => {
    const opcoes = opcoesEvolucao([av('2026-01-01', { peso: 70, altura: 170 })], [rg('2026-01-01', 20)]);
    expect(opcoes.map((o) => o.id)).toEqual(['medida:peso', 'medida:altura', 'carga:Supino reto']);
  });

  it('calcula a variação entre o primeiro e o último ponto', () => {
    expect(variacao([{ data: 'a', valor: 72 }, { data: 'b', valor: 68.4 }])).toEqual({
      inicial: 72, atual: 68.4, delta: -3.6, percentual: -5,
    });
    expect(variacao([])).toBeUndefined();
  });

  it('acha o último registro de carga do exercício', () => {
    const regs = [rg('2026-01-02', 20), rg('2026-01-09', 26)];
    expect(ultimaCarga(regs, 'e')?.carga).toBe(26);
    expect(ultimaCarga(regs, 'outro')).toBeUndefined();
  });
});

describe('senha', () => {
  it('gera o mesmo hash para o mesmo e-mail (sem diferenciar maiúsculas) e senha', async () => {
    const a = await hashSenha('Enzo@Demo.com ', 'segredo1');
    expect(a).toBe(await hashSenha('enzo@demo.com', 'segredo1'));
    expect(a).not.toBe(await hashSenha('enzo@demo.com', 'segredo2'));
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });

  it('valida e-mail e tamanho mínimo da senha', () => {
    expect(emailValido('aluno@gmail.com')).toBe(true);
    expect(emailValido('aluno@')).toBe(false);
    expect(validarSenha('12345')).toMatch(/6 caracteres/);
    expect(validarSenha('123456')).toBeNull();
  });

  it('gera senha provisória de 8 caracteres sem letras ambíguas', () => {
    const senha = gerarSenhaProvisoria();
    expect(senha).toHaveLength(8);
    expect(senha).not.toMatch(/[01ilo]/);
  });
});
