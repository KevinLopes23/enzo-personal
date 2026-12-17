import { CalendarDays, ClipboardList, Dumbbell, Home, LayoutDashboard, LineChart, Megaphone, Users } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import type { Papel } from './dominio/tipos';
import { avaliacoesDe, conteudosPara } from './dados/acoes';
import { ProvedorBanco, useBanco, useUsuario } from './estado/Banco';
import { ListaAvaliacoes } from './paginas/compartilhado/Avaliacoes';
import { Mural } from './paginas/compartilhado/Mural';
import Landing from './paginas/Landing';
import Login from './paginas/Login';
import TrocarSenha from './paginas/TrocarSenha';
import { TituloPagina } from './ui/componentes';
import { LayoutApp, type ItemMenu } from './ui/Layout';

const AgendaAluno = lazy(() => import('./paginas/aluno/AgendaAluno'));
const Evolucao = lazy(() => import('./paginas/aluno/Evolucao'));
const InicioAluno = lazy(() => import('./paginas/aluno/InicioAluno'));
const TreinoAluno = lazy(() => import('./paginas/aluno/TreinoAluno'));
const Agenda = lazy(() => import('./paginas/professor/Agenda'));
const AlunoDetalhe = lazy(() => import('./paginas/professor/AlunoDetalhe'));
const Alunos = lazy(() => import('./paginas/professor/Alunos'));
const Conteudos = lazy(() => import('./paginas/professor/Conteudos'));
const Painel = lazy(() => import('./paginas/professor/Painel'));

const MENU_PROFESSOR: readonly ItemMenu[] = [
  { para: '/professor', rotulo: 'Painel', icone: LayoutDashboard, fim: true },
  { para: '/professor/alunos', rotulo: 'Alunos', icone: Users },
  { para: '/professor/agenda', rotulo: 'Agenda', icone: CalendarDays },
  { para: '/professor/conteudos', rotulo: 'Mural', icone: Megaphone },
];

const MENU_ALUNO: readonly ItemMenu[] = [
  { para: '/aluno', rotulo: 'Início', icone: Home, fim: true },
  { para: '/aluno/treino', rotulo: 'Treino', icone: Dumbbell },
  { para: '/aluno/evolucao', rotulo: 'Evolução', icone: LineChart },
  { para: '/aluno/avaliacoes', rotulo: 'Avaliações', icone: ClipboardList },
  { para: '/aluno/agenda', rotulo: 'Agenda', icone: CalendarDays },
];

/** Só deixa passar quem está logado, com o papel certo e com a senha definitiva. */
function Protegida({ papel }: { papel: Papel }) {
  const { usuario } = useBanco();
  if (!usuario) return <Navigate to="/entrar" replace />;
  if (usuario.precisaTrocarSenha) return <Navigate to="/trocar-senha" replace />;
  if (usuario.papel !== papel) return <Navigate to={usuario.papel === 'professor' ? '/professor' : '/aluno'} replace />;
  return <Outlet />;
}

function AvaliacoesAluno() {
  const { db } = useBanco();
  const eu = useUsuario();
  return (
    <>
      <TituloPagina sobre="Seu corpo em números" titulo="Avaliações" />
      <ListaAvaliacoes avaliacoes={avaliacoesDe(db, eu.id)} />
    </>
  );
}

function MuralAluno() {
  const { db } = useBanco();
  const eu = useUsuario();
  return (
    <>
      <TituloPagina sobre="Do Enzo para você" titulo="Mural" />
      <Mural conteudos={conteudosPara(db, eu.id)} />
    </>
  );
}

export default function App() {
  return (
    <ProvedorBanco>
      <HashRouter>
        <Suspense fallback={<div className="grid min-h-dvh place-items-center"><div className="size-10 animate-ping rounded-full bg-sol" /></div>}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/entrar" element={<Login />} />
          <Route path="/trocar-senha" element={<TrocarSenha />} />

          <Route element={<Protegida papel="professor" />}>
            <Route path="/professor" element={<LayoutApp menu={MENU_PROFESSOR} />}>
              <Route index element={<Painel />} />
              <Route path="alunos" element={<Alunos />} />
              <Route path="alunos/:id" element={<AlunoDetalhe />} />
              <Route path="agenda" element={<Agenda />} />
              <Route path="conteudos" element={<Conteudos />} />
            </Route>
          </Route>

          <Route element={<Protegida papel="aluno" />}>
            <Route path="/aluno" element={<LayoutApp menu={MENU_ALUNO} />}>
              <Route index element={<InicioAluno />} />
              <Route path="treino" element={<TreinoAluno />} />
              <Route path="evolucao" element={<Evolucao />} />
              <Route path="avaliacoes" element={<AvaliacoesAluno />} />
              <Route path="agenda" element={<AgendaAluno />} />
              <Route path="mural" element={<MuralAluno />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </HashRouter>
    </ProvedorBanco>
  );
}
