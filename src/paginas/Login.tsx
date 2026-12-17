import { motion } from 'motion/react';
import { ArrowLeft, LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { CONTAS_DEMO } from '../dados/seed';
import { useBanco } from '../estado/Banco';
import { Botao, Campo } from '../ui/componentes';
import { Marca } from '../ui/Layout';

export function rotaInicial(papel: 'professor' | 'aluno', precisaTrocarSenha: boolean): string {
  if (precisaTrocarSenha) return '/trocar-senha';
  return papel === 'professor' ? '/professor' : '/aluno';
}

export default function Login() {
  const { entrar, usuario, restaurarDemo } = useBanco();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={rotaInicial(usuario.papel, usuario.precisaTrocarSenha)} replace />;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      setErro(await entrar(email, senha));
    } catch (falha) {
      console.error('[enzo] Falha no login', falha);
      setErro('Não foi possível validar a senha neste navegador. Abra pelo endereço https ou localhost.');
    } finally {
      setEnviando(false);
    }
  };

  const preencher = (conta: { email: string; senha: string }) => {
    setEmail(conta.email);
    setSenha(conta.senha);
    setErro(null);
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="granulado relative hidden overflow-hidden lg:block">
        <motion.img
          src="fotos/taiko-forca.webp" alt="" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-tinta via-tinta/30 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12">
          <p className="font-jp text-6xl font-black text-sol">鍛錬</p>
          <p className="titulo-largo mt-4 text-6xl">Disciplina<br />vira<br />resultado.</p>
        </div>
      </div>

      <div className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Marca />
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/50 hover:text-papel">
            <ArrowLeft size={15} /> Voltar ao site
          </Link>
        </div>

        <motion.form
          onSubmit={enviar}
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto my-auto flex w-full max-w-sm flex-col gap-5 py-12"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-sol">Área exclusiva</p>
            <h1 className="titulo-largo mt-3 text-5xl">Entrar</h1>
            <p className="mt-3 text-sm text-white/55">Use o e-mail e a senha que o Enzo passou para você.</p>
          </div>
          <Campo rotulo="E-mail" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Campo rotulo="Senha" type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
          {erro && (
            <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} className="rounded-xl bg-sol/15 px-4 py-3 text-sm font-semibold text-sol-2" role="alert">
              {erro}
            </motion.p>
          )}
          <Botao type="submit" disabled={enviando} className="py-3.5 text-base">
            <LogIn size={18} /> {enviando ? 'Entrando…' : 'Entrar'}
          </Botao>

          <div className="mt-4 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
            <p className="text-xs font-bold uppercase tracking-wider text-white/45">Protótipo · contas de demonstração</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Botao variante="fantasma" onClick={() => preencher(CONTAS_DEMO.professor)} className="text-xs">Professor (Enzo)</Botao>
              <Botao variante="fantasma" onClick={() => preencher(CONTAS_DEMO.aluno)} className="text-xs">Aluna (Mariana)</Botao>
            </div>
            <button type="button" onClick={() => void restaurarDemo()} className="mt-3 text-xs text-white/35 underline-offset-2 hover:text-white/70 hover:underline">
              Restaurar dados de demonstração
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
