import { beforeEach, describe, expect, it } from 'vitest';
import {
  alunosDe, conteudosPara, criarAluno, definirAcesso, marcarAula, remarcarFalta, removerAula, salvarAvaliacao, salvarTreino,
} from './acoes';
import { carregarBanco, CHAVE_BANCO, salvarBanco } from './armazenamento';
import { criarBancoDemo } from './seed';
import type { Banco, Treino } from '../dominio/tipos';

const vazio: Banco = { versao: 1, usuarios: [], treinos: [], registros: [], avaliacoes: [], conteudos: [], aulas: [] };

class StorageFake implements Storage {
  private dados = new Map<string, string>();
  get length() { return this.dados.size; }
  clear() { this.dados.clear(); }
  getItem(k: string) { return this.dados.get(k) ?? null; }
  key(i: number) { return [...this.dados.keys()][i] ?? null; }
  removeItem(k: string) { this.dados.delete(k); }
  setItem(k: string, v: string) { this.dados.set(k, v); }
}

describe('alunos', () => {
  it('cria aluno com e-mail normalizado, ativo e com troca de senha obrigatória', () => {
    const db = criarAluno(vazio, { nome: ' Ana ', email: ' ANA@x.com ', senhaHash: 'h' }, 'u1', '2026-12-17');
    expect(db.usuarios[0]).toMatchObject({ nome: 'Ana', email: 'ana@x.com', ativo: true, precisaTrocarSenha: true, papel: 'aluno' });
    expect(vazio.usuarios).toHaveLength(0);
  });

  it('recusa e-mail repetido e nome vazio', () => {
    const db = criarAluno(vazio, { nome: 'Ana', email: 'ana@x.com', senhaHash: 'h' }, 'u1', 'x');
    expect(() => criarAluno(db, { nome: 'Outra', email: 'ANA@x.com', senhaHash: 'h' }, 'u2', 'x')).toThrow(/e-mail/);
    expect(() => criarAluno(db, { nome: '  ', email: 'b@x.com', senhaHash: 'h' }, 'u2', 'x')).toThrow(/nome/);
  });

  it('bloqueia e libera o acesso só de alunos', () => {
    let db = criarAluno(vazio, { nome: 'Ana', email: 'ana@x.com', senhaHash: 'h' }, 'u1', 'x');
    db = definirAcesso(db, 'u1', false);
    expect(alunosDe(db)[0].ativo).toBe(false);
    expect(alunosDe(definirAcesso(db, 'u1', true))[0].ativo).toBe(true);
  });
});

describe('treinos e avaliações', () => {
  const treino: Treino = {
    id: 't1', alunoId: 'u1', titulo: 'A', ativo: true, criadoEm: 'x',
    exercicios: [{ id: 'e1', nome: 'Supino', series: '3', repeticoes: '10' }],
  };

  it('salva e atualiza o mesmo treino sem duplicar', () => {
    const db = salvarTreino(salvarTreino(vazio, treino), { ...treino, titulo: 'A2' });
    expect(db.treinos).toHaveLength(1);
    expect(db.treinos[0].titulo).toBe('A2');
  });

  it('recusa treino sem exercícios ou com exercício sem nome', () => {
    expect(() => salvarTreino(vazio, { ...treino, exercicios: [] })).toThrow(/exercício/);
    expect(() => salvarTreino(vazio, { ...treino, exercicios: [{ ...treino.exercicios[0], nome: ' ' }] })).toThrow(/nome/);
  });

  it('salva avaliação calculando o IMC sozinho', () => {
    const db = salvarAvaliacao(vazio, { id: 'a1', alunoId: 'u1', data: '2026-12-17', medidas: { peso: 70, altura: 175 }, fotos: {} });
    expect(db.avaliacoes[0].medidas.imc).toBe(22.9);
  });

  it('mostra ao aluno conteúdos gerais e os dele, mas não os de outro aluno', () => {
    const db: Banco = {
      ...vazio,
      conteudos: [
        { id: 'c1', titulo: 'Geral', corpo: '', alunoId: null, criadoEm: '1' },
        { id: 'c2', titulo: 'Dele', corpo: '', alunoId: 'u1', criadoEm: '2' },
        { id: 'c3', titulo: 'Outro', corpo: '', alunoId: 'u2', criadoEm: '3' },
      ],
    };
    expect(conteudosPara(db, 'u1').map((c) => c.id)).toEqual(['c2', 'c1']);
  });
});

describe('aulas', () => {
  const base: Banco = { ...vazio, aulas: [{ id: 'a1', alunoId: 'u1', data: '2026-12-10', hora: '07:00', status: 'agendada' }] };

  it('dá check, marca falta, remarca e desfaz a reposição', () => {
    let db = marcarAula(base, 'a1', 'falta');
    db = remarcarFalta(db, 'a1', '2026-12-20', '08:00', 'r1');
    expect(db.aulas.find((a) => a.id === 'a1')?.reposicaoId).toBe('r1');
    expect(() => marcarAula(db, 'a1', 'realizada')).toThrow(/reposição/);
    db = removerAula(db, 'r1');
    expect(db.aulas).toHaveLength(1);
    expect(db.aulas[0].reposicaoId).toBeUndefined();
    expect(marcarAula(db, 'a1', 'realizada').aulas[0].status).toBe('realizada');
  });
});

describe('armazenamento e dados de demonstração', () => {
  let storage: StorageFake;
  beforeEach(() => { storage = new StorageFake(); });

  it('salva e recarrega o banco', async () => {
    const db = await criarBancoDemo('2026-12-17', '2026-12-17T10:00:00.000Z');
    salvarBanco(db, storage);
    expect(carregarBanco(storage)).toEqual(JSON.parse(JSON.stringify(db)));
  });

  it('ignora dados corrompidos ou de outro formato', () => {
    storage.setItem(CHAVE_BANCO, '{quebrado');
    expect(carregarBanco(storage)).toBeNull();
    storage.setItem(CHAVE_BANCO, JSON.stringify({ versao: 2 }));
    expect(carregarBanco(storage)).toBeNull();
  });

  it('cria demonstração com professor, alunos (um bloqueado), faltas e aulas futuras', async () => {
    const db = await criarBancoDemo('2026-12-17', 'agora');
    expect(db.usuarios.filter((u) => u.papel === 'professor')).toHaveLength(1);
    expect(alunosDe(db).some((a) => !a.ativo)).toBe(true);
    expect(db.aulas.some((a) => a.status === 'falta')).toBe(true);
    expect(db.aulas.some((a) => a.status === 'agendada' && a.data >= '2026-12-17')).toBe(true);
  });
});
