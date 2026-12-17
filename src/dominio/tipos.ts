export type Papel = 'professor' | 'aluno';

export interface Usuario {
  readonly id: string;
  readonly papel: Papel;
  readonly nome: string;
  readonly email: string;
  readonly senhaHash: string;
  readonly ativo: boolean;
  readonly precisaTrocarSenha: boolean;
  readonly telefone?: string;
  readonly objetivo?: string;
  readonly criadoEm: string;
}

export interface Exercicio {
  readonly id: string;
  readonly nome: string;
  readonly series: string;
  readonly repeticoes: string;
  readonly cargaSugerida?: string;
  readonly descanso?: string;
  readonly obs?: string;
}

export interface Treino {
  readonly id: string;
  readonly alunoId: string;
  readonly titulo: string;
  readonly descricao?: string;
  readonly exercicios: readonly Exercicio[];
  readonly ativo: boolean;
  readonly criadoEm: string;
}

export interface RegistroCarga {
  readonly id: string;
  readonly alunoId: string;
  readonly treinoId: string;
  readonly exercicioId: string;
  readonly exercicioNome: string;
  readonly carga: number;
  readonly repeticoes?: number;
  readonly data: string;
}

/** Medidas numéricas opcionais da avaliação física (chaves de CAMPOS_AVALIACAO). */
export type MedidasAvaliacao = Readonly<Partial<Record<string, number>>>;

export interface FotosAvaliacao {
  readonly frente?: string;
  readonly costas?: string;
  readonly lado?: string;
}

export interface Avaliacao {
  readonly id: string;
  readonly alunoId: string;
  readonly data: string;
  readonly medidas: MedidasAvaliacao;
  readonly pressaoArterial?: string;
  readonly fotos: FotosAvaliacao;
  readonly observacoes?: string;
}

export interface Conteudo {
  readonly id: string;
  readonly titulo: string;
  readonly corpo: string;
  readonly link?: string;
  /** null = para todos os alunos */
  readonly alunoId: string | null;
  readonly criadoEm: string;
}

export type StatusAula = 'agendada' | 'realizada' | 'falta' | 'cancelada';

export interface Aula {
  readonly id: string;
  readonly alunoId: string;
  readonly data: string; // AAAA-MM-DD
  readonly hora: string; // HH:MM
  readonly status: StatusAula;
  /** Aula original, quando esta é uma reposição. */
  readonly origemId?: string;
  /** Reposição marcada para uma falta. */
  readonly reposicaoId?: string;
  readonly obs?: string;
}

export interface Banco {
  readonly versao: 1;
  readonly usuarios: readonly Usuario[];
  readonly treinos: readonly Treino[];
  readonly registros: readonly RegistroCarga[];
  readonly avaliacoes: readonly Avaliacao[];
  readonly conteudos: readonly Conteudo[];
  readonly aulas: readonly Aula[];
}
