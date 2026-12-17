import { gerarRecorrencia, somarDias } from '../dominio/agenda';
import { medidasComImc } from '../dominio/avaliacao';
import { hashSenha } from '../dominio/senha';
import type { Aula, Avaliacao, Banco, RegistroCarga, Treino, Usuario } from '../dominio/tipos';

/** Contas de demonstração do protótipo (mostradas na tela de login). */
export const CONTAS_DEMO = {
  professor: { email: 'enzo@demo.com', senha: 'enzo123' },
  aluno: { email: 'mariana@demo.com', senha: 'aluno123' },
} as const;

let contador = 0;
const id = (p: string) => `${p}-demo-${++contador}`;

function treinosDemo(alunoId: string, criadoEm: string): Treino[] {
  return [
    {
      id: 'tr-a', alunoId, titulo: 'Treino A · Inferiores', descricao: 'Foco em força de pernas e estabilidade para a quadra.',
      ativo: true, criadoEm,
      exercicios: [
        { id: 'ex-agach', nome: 'Agachamento livre', series: '4', repeticoes: '10', cargaSugerida: '30 kg', descanso: '90s' },
        { id: 'ex-leg', nome: 'Leg press 45°', series: '4', repeticoes: '12', cargaSugerida: '120 kg', descanso: '90s' },
        { id: 'ex-afundo', nome: 'Afundo com halteres', series: '3', repeticoes: '10 cada perna', cargaSugerida: '2x8 kg', descanso: '60s' },
        { id: 'ex-pant', nome: 'Panturrilha em pé', series: '4', repeticoes: '15', descanso: '45s', obs: 'Subida explosiva, descida em 3s.' },
      ],
    },
    {
      id: 'tr-b', alunoId, titulo: 'Treino B · Superiores + core', descricao: 'Membros superiores e core para o golpe.',
      ativo: true, criadoEm,
      exercicios: [
        { id: 'ex-supino', nome: 'Supino reto', series: '4', repeticoes: '10', cargaSugerida: '20 kg', descanso: '90s' },
        { id: 'ex-remada', nome: 'Remada baixa', series: '4', repeticoes: '12', cargaSugerida: '35 kg', descanso: '60s' },
        { id: 'ex-desenv', nome: 'Desenvolvimento com halteres', series: '3', repeticoes: '12', cargaSugerida: '2x6 kg' },
        { id: 'ex-prancha', nome: 'Prancha', series: '3', repeticoes: '40s', obs: 'Quadril alinhado.' },
      ],
    },
  ];
}

function registrosDemo(alunoId: string, hoje: string): RegistroCarga[] {
  const progresso: Array<[string, string, number[]]> = [
    ['ex-agach', 'Agachamento livre', [30, 32, 34, 36, 38, 40]],
    ['ex-leg', 'Leg press 45°', [120, 130, 140, 140, 150, 160]],
    ['ex-supino', 'Supino reto', [20, 20, 22, 24, 24, 26]],
    ['ex-remada', 'Remada baixa', [35, 37, 40, 40, 42, 45]],
  ];
  return progresso.flatMap(([exercicioId, exercicioNome, cargas]) =>
    cargas.map((carga, i) => ({
      id: id('rg'), alunoId, exercicioId, exercicioNome, carga, repeticoes: 10,
      treinoId: exercicioId === 'ex-supino' || exercicioId === 'ex-remada' ? 'tr-b' : 'tr-a',
      data: somarDias(hoje, -7 * (cargas.length - i)),
    })),
  );
}

function avaliacoesDemo(alunoId: string, hoje: string): Avaliacao[] {
  const series = [
    { dias: -120, peso: 71.8, gordura: 29.5, cintura: 78, quadril: 102, abdomen: 86, fc: 74 },
    { dias: -60, peso: 69.9, gordura: 27.2, cintura: 75.5, quadril: 100, abdomen: 82, fc: 70 },
    { dias: -5, peso: 68.4, gordura: 25.1, cintura: 73, quadril: 98.5, abdomen: 79, fc: 66 },
  ];
  return series.map((s) => ({
    id: id('av'), alunoId, data: somarDias(hoje, s.dias), fotos: {}, pressaoArterial: '120/80',
    observacoes: s.dias === -5 ? 'Ótima evolução! Manter a frequência de 3x por semana.' : undefined,
    medidas: medidasComImc({
      peso: s.peso, altura: 165, gordura: s.gordura,
      massaGorda: Math.round(s.peso * s.gordura) / 100,
      massaMagra: Math.round(s.peso * (100 - s.gordura)) / 100,
      cintura: s.cintura, quadril: s.quadril, abdomen: s.abdomen, fcRepouso: s.fc,
    }),
  }));
}

function aulasDemo(alunoId: string, hoje: string): Aula[] {
  const todas = gerarRecorrencia(
    { alunoId, inicio: somarDias(hoje, -21), hora: '07:00', diasSemana: [1, 3, 5], semanas: 6 },
    () => id('au'),
  );
  const passadas = todas.filter((a) => a.data < hoje);
  return todas.map((a) => {
    if (a.data >= hoje) return a;
    const indice = passadas.indexOf(a);
    if (indice === 2 || indice === passadas.length - 2) return { ...a, status: 'falta' as const };
    return { ...a, status: 'realizada' as const };
  });
}

export async function criarBancoDemo(hoje: string, agora: string): Promise<Banco> {
  contador = 0;
  const { professor, aluno } = CONTAS_DEMO;
  const usuarios: Usuario[] = [
    {
      id: 'u-enzo', papel: 'professor', nome: 'Enzo Shirosaki', email: professor.email,
      senhaHash: await hashSenha(professor.email, professor.senha), ativo: true, precisaTrocarSenha: false, criadoEm: agora,
    },
    {
      id: 'u-mariana', papel: 'aluno', nome: 'Mariana Alves', email: aluno.email, telefone: '(14) 99999-0001',
      objetivo: 'Emagrecimento e condicionamento para o beach tennis',
      senhaHash: await hashSenha(aluno.email, aluno.senha), ativo: true, precisaTrocarSenha: false, criadoEm: agora,
    },
    {
      id: 'u-lucas', papel: 'aluno', nome: 'Lucas Prado', email: 'lucas@demo.com', objetivo: 'Hipertrofia',
      senhaHash: await hashSenha('lucas@demo.com', 'aluno123'), ativo: true, precisaTrocarSenha: true, criadoEm: agora,
    },
    {
      id: 'u-carla', papel: 'aluno', nome: 'Carla Mendes', email: 'carla@demo.com', objetivo: 'Saúde e mobilidade',
      senhaHash: await hashSenha('carla@demo.com', 'aluno123'), ativo: false, precisaTrocarSenha: false, criadoEm: agora,
    },
  ];

  const aulasLucas = gerarRecorrencia(
    { alunoId: 'u-lucas', inicio: hoje, hora: '18:30', diasSemana: [2, 4], semanas: 3 },
    () => id('au'),
  );

  return {
    versao: 1,
    usuarios,
    treinos: treinosDemo('u-mariana', agora),
    registros: registrosDemo('u-mariana', hoje),
    avaliacoes: avaliacoesDemo('u-mariana', hoje),
    aulas: [...aulasDemo('u-mariana', hoje), ...aulasLucas],
    conteudos: [
      {
        id: 'ct-1', alunoId: null, criadoEm: agora, titulo: 'Hidratação nos dias de calor',
        corpo: 'Beba água antes, durante e depois do treino. Em dias de areia quente, leve 1 litro para cada hora de quadra.',
      },
      {
        id: 'ct-2', alunoId: 'u-mariana', criadoEm: somarDias(hoje, -3) + 'T10:00:00.000Z', titulo: 'Mobilidade de quadril (10 min)',
        corpo: 'Faça a sequência em casa nos dias sem treino: 90/90, alongamento do flexor e rotação torácica. 2 voltas.',
      },
    ],
  };
}
