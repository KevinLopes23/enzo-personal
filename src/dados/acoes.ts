import { medidasComImc } from '../dominio/avaliacao';
import { mudarStatus, reagendar } from '../dominio/agenda';
import { normalizarEmail } from '../dominio/senha';
import type { Aula, Avaliacao, Banco, Conteudo, RegistroCarga, StatusAula, Treino, Usuario } from '../dominio/tipos';

/** Funções puras: recebem o banco e devolvem um banco novo (nunca alteram o original). */

function upsert<T extends { readonly id: string }>(lista: readonly T[], item: T): T[] {
  return lista.some((x) => x.id === item.id) ? lista.map((x) => (x.id === item.id ? item : x)) : [...lista, item];
}

export interface NovoAluno {
  readonly nome: string;
  readonly email: string;
  readonly telefone?: string;
  readonly objetivo?: string;
  readonly senhaHash: string;
}

export function criarAluno(db: Banco, dados: NovoAluno, id: string, agora: string): Banco {
  const email = normalizarEmail(dados.email);
  if (!dados.nome.trim()) throw new Error('Informe o nome do aluno.');
  if (db.usuarios.some((u) => u.email === email)) throw new Error('Já existe alguém com esse e-mail.');
  const aluno: Usuario = {
    id,
    papel: 'aluno',
    nome: dados.nome.trim(),
    email,
    senhaHash: dados.senhaHash,
    ativo: true,
    precisaTrocarSenha: true,
    telefone: dados.telefone?.trim() || undefined,
    objetivo: dados.objetivo?.trim() || undefined,
    criadoEm: agora,
  };
  return { ...db, usuarios: [...db.usuarios, aluno] };
}

export type DadosEditaveisAluno = Pick<Usuario, 'nome' | 'telefone' | 'objetivo'>;

export function editarAluno(db: Banco, id: string, dados: DadosEditaveisAluno): Banco {
  if (!dados.nome.trim()) throw new Error('Informe o nome do aluno.');
  return {
    ...db,
    usuarios: db.usuarios.map((u) =>
      u.id === id
        ? { ...u, nome: dados.nome.trim(), telefone: dados.telefone?.trim() || undefined, objetivo: dados.objetivo?.trim() || undefined }
        : u,
    ),
  };
}

export function definirAcesso(db: Banco, id: string, ativo: boolean): Banco {
  return { ...db, usuarios: db.usuarios.map((u) => (u.id === id && u.papel === 'aluno' ? { ...u, ativo } : u)) };
}

export function definirSenha(db: Banco, id: string, senhaHash: string, provisoria: boolean): Banco {
  return {
    ...db,
    usuarios: db.usuarios.map((u) => (u.id === id ? { ...u, senhaHash, precisaTrocarSenha: provisoria } : u)),
  };
}

export function salvarTreino(db: Banco, treino: Treino): Banco {
  if (!treino.titulo.trim()) throw new Error('Dê um nome ao treino.');
  if (treino.exercicios.length === 0) throw new Error('Adicione pelo menos um exercício.');
  if (treino.exercicios.some((e) => !e.nome.trim())) throw new Error('Todo exercício precisa de um nome.');
  return { ...db, treinos: upsert(db.treinos, treino) };
}

export function removerTreino(db: Banco, id: string): Banco {
  return { ...db, treinos: db.treinos.filter((t) => t.id !== id) };
}

export function registrarCarga(db: Banco, registro: RegistroCarga): Banco {
  if (!Number.isFinite(registro.carga) || registro.carga < 0) throw new Error('Informe uma carga válida.');
  return { ...db, registros: [...db.registros, registro] };
}

export function removerRegistro(db: Banco, id: string): Banco {
  return { ...db, registros: db.registros.filter((r) => r.id !== id) };
}

export function salvarAvaliacao(db: Banco, avaliacao: Avaliacao): Banco {
  if (!avaliacao.data) throw new Error('Informe a data da avaliação.');
  const completa: Avaliacao = { ...avaliacao, medidas: medidasComImc(avaliacao.medidas) };
  return { ...db, avaliacoes: upsert(db.avaliacoes, completa) };
}

export function removerAvaliacao(db: Banco, id: string): Banco {
  return { ...db, avaliacoes: db.avaliacoes.filter((a) => a.id !== id) };
}

export function salvarConteudo(db: Banco, conteudo: Conteudo): Banco {
  if (!conteudo.titulo.trim()) throw new Error('Dê um título ao conteúdo.');
  return { ...db, conteudos: upsert(db.conteudos, conteudo) };
}

export function removerConteudo(db: Banco, id: string): Banco {
  return { ...db, conteudos: db.conteudos.filter((c) => c.id !== id) };
}

export function adicionarAulas(db: Banco, aulas: readonly Aula[]): Banco {
  return { ...db, aulas: [...db.aulas, ...aulas] };
}

export function marcarAula(db: Banco, id: string, status: StatusAula): Banco {
  const aula = db.aulas.find((a) => a.id === id);
  if (aula?.reposicaoId && status !== 'falta') {
    throw new Error('Essa falta já tem reposição marcada. Remova a reposição antes de mudar o status.');
  }
  return { ...db, aulas: mudarStatus(db.aulas, id, status) };
}

export function remarcarFalta(db: Banco, faltaId: string, data: string, hora: string, novoId: string): Banco {
  return { ...db, aulas: reagendar(db.aulas, faltaId, data, hora, novoId) };
}

/** Remove a aula; se for uma reposição, a falta original volta a ficar pendente. */
export function removerAula(db: Banco, id: string): Banco {
  return {
    ...db,
    aulas: db.aulas
      .filter((a) => a.id !== id)
      .map((a) => (a.reposicaoId === id ? { ...a, reposicaoId: undefined } : a)),
  };
}

// ---- consultas ----

export const alunosDe = (db: Banco): Usuario[] =>
  db.usuarios.filter((u) => u.papel === 'aluno').sort((a, b) => a.nome.localeCompare(b.nome));

export const treinosDe = (db: Banco, alunoId: string): Treino[] =>
  db.treinos.filter((t) => t.alunoId === alunoId).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));

export const avaliacoesDe = (db: Banco, alunoId: string): Avaliacao[] =>
  db.avaliacoes.filter((a) => a.alunoId === alunoId).sort((a, b) => b.data.localeCompare(a.data));

export const registrosDe = (db: Banco, alunoId: string): RegistroCarga[] =>
  db.registros.filter((r) => r.alunoId === alunoId);

export const aulasDe = (db: Banco, alunoId: string): Aula[] => db.aulas.filter((a) => a.alunoId === alunoId);

export const conteudosPara = (db: Banco, alunoId: string): Conteudo[] =>
  db.conteudos
    .filter((c) => c.alunoId === null || c.alunoId === alunoId)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));

export const nomeDoAluno = (db: Banco, id: string): string =>
  db.usuarios.find((u) => u.id === id)?.nome ?? 'Aluno removido';
