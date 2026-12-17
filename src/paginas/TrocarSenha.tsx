import { motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { SENHA_MINIMA } from '../dominio/senha';
import { useBanco } from '../estado/Banco';
import { Botao, Campo } from '../ui/componentes';
import { Marca } from '../ui/Layout';

export default function TrocarSenha() {
  const { usuario, trocarSenha } = useBanco();
  const navegar = useNavigate();
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  if (!usuario) return <Navigate to="/entrar" replace />;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (senha !== confirmacao) {
      setErro('As senhas não são iguais.');
      return;
    }
    const problema = await trocarSenha(senha);
    if (problema) {
      setErro(problema);
      return;
    }
    navegar(usuario.papel === 'professor' ? '/professor' : '/aluno', { replace: true });
  };

  return (
    <div className="granulado relative grid min-h-dvh place-items-center overflow-hidden px-6">
      <motion.div
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -right-40 -top-40 size-[520px] rounded-full bg-sol/90"
      />
      <motion.form
        onSubmit={enviar}
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        className="relative flex w-full max-w-sm flex-col gap-5 rounded-[2rem] bg-carvao/90 p-7 ring-1 ring-white/10 backdrop-blur-xl"
      >
        <Marca />
        <div>
          <h1 className="titulo-largo text-4xl">Crie sua senha</h1>
          <p className="mt-2 text-sm text-white/55">
            Olá, {usuario.nome.split(' ')[0]}! No primeiro acesso, troque a senha provisória por uma só sua.
          </p>
        </div>
        <Campo rotulo="Nova senha" type="password" autoComplete="new-password" required minLength={SENHA_MINIMA} value={senha} onChange={(e) => setSenha(e.target.value)} dica={`Mínimo de ${SENHA_MINIMA} caracteres.`} />
        <Campo rotulo="Repita a senha" type="password" autoComplete="new-password" required value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
        {erro && <p role="alert" className="rounded-xl bg-sol/15 px-4 py-3 text-sm font-semibold text-sol-2">{erro}</p>}
        <Botao type="submit" variante="lima" className="py-3.5">Salvar e continuar</Botao>
      </motion.form>
    </div>
  );
}
