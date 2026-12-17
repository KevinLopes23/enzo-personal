import { AnimatePresence, motion } from 'motion/react';
import { LogOut, type LucideIcon } from 'lucide-react';
import { NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { useBanco, useUsuario } from '../estado/Banco';
import { Avisos } from './componentes';

export interface ItemMenu {
  readonly para: string;
  readonly rotulo: string;
  readonly icone: LucideIcon;
  readonly fim?: boolean;
}

export function Marca({ pequena = false }: { pequena?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`relative grid place-items-center rounded-full bg-sol ${pequena ? 'size-7' : 'size-9'}`}>
        <span className="font-jp text-[0.7em] font-black text-tinta">白</span>
      </span>
      <span className="leading-none">
        <span className="titulo-estreito block text-lg">Enzo Shirosaki</span>
        {!pequena && <span className="block text-[10px] font-semibold uppercase tracking-[0.3em] text-white/40">Personal</span>}
      </span>
    </span>
  );
}

function Iniciais({ nome }: { nome: string }) {
  const ini = nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('');
  return <span className="grid size-9 place-items-center rounded-full bg-areia text-sm font-black text-tinta">{ini}</span>;
}

export function LayoutApp({ menu }: { menu: readonly ItemMenu[] }) {
  const usuario = useUsuario();
  const { sair } = useBanco();
  const navegar = useNavigate();
  const local = useLocation();
  const saida = useOutlet();

  const fazerLogout = () => {
    sair();
    navegar('/entrar');
  };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      {/* Barra lateral (desktop) */}
      <aside className="sticky top-0 hidden h-dvh flex-col justify-between border-r border-white/[0.06] bg-carvao/60 p-6 lg:flex">
        <div>
          <NavLink to="/" aria-label="Página inicial"><Marca /></NavLink>
          <nav className="mt-10 flex flex-col gap-1" aria-label="Menu principal">
            {menu.map((item) => (
              <NavLink
                key={item.para} to={item.para} end={item.fim}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive ? 'text-tinta' : 'text-white/60 hover:bg-white/5 hover:text-papel'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span layoutId="menu-ativo" className="absolute inset-0 rounded-xl bg-lima" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                    )}
                    <item.icone size={18} className="relative" />
                    <span className="relative">{item.rotulo}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
          <Iniciais nome={usuario.nome} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{usuario.nome}</p>
            <p className="text-xs text-white/40">{usuario.papel === 'professor' ? 'Professor' : 'Aluno'}</p>
          </div>
          <button type="button" onClick={fazerLogout} aria-label="Sair" className="rounded-full p-2 text-white/50 hover:bg-white/10 hover:text-sol-2">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Topo (celular) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-tinta/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <NavLink to="/" aria-label="Página inicial"><Marca pequena /></NavLink>
        <button type="button" onClick={fazerLogout} className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold text-white/60 ring-1 ring-white/10">
          <LogOut size={14} /> Sair
        </button>
      </header>

      <main className="px-4 pb-32 pt-6 sm:px-8 lg:px-12 lg:pb-16 lg:pt-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={local.pathname}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-6xl"
          >
            {saida}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navegação inferior (celular) */}
      <nav
        aria-label="Menu principal"
        className="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-[1.6rem] bg-carvao/90 p-1.5 ring-1 ring-white/10 backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        {menu.map((item) => (
          <NavLink key={item.para} to={item.para} end={item.fim} className="relative flex-1">
            {({ isActive }) => (
              <span className={`relative flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold ${isActive ? 'text-tinta' : 'text-white/50'}`}>
                {isActive && <motion.span layoutId="aba-ativa" className="absolute inset-0 rounded-2xl bg-lima" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <item.icone size={19} className="relative" />
                <span className="relative">{item.rotulo}</span>
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <Avisos />
    </div>
  );
}
