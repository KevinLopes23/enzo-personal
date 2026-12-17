import { motion } from 'motion/react';
import { ChevronRight, Copy, Search, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { alunosDe, criarAluno } from '../../dados/acoes';
import { novoId } from '../../dados/armazenamento';
import { proximasAulas, hojeIso, formatarData } from '../../dominio/agenda';
import { emailValido, gerarSenhaProvisoria, hashSenha } from '../../dominio/senha';
import { useBanco } from '../../estado/Banco';
import { Botao, Campo, cascata, Modal, TituloPagina, Vazio } from '../../ui/componentes';

export function CredenciaisGeradas({ email, senha, aoFechar }: { email: string; senha: string; aoFechar: () => void }) {
  const { avisar } = useBanco();
  const texto = `Seu acesso ao app do Enzo:\nE-mail: ${email}\nSenha provisória: ${senha}\nNo primeiro acesso você cria sua senha.`;
  const copiar = () =>
    navigator.clipboard.writeText(texto).then(
      () => avisar('Copiado! Envie para o aluno.'),
      () => avisar('Não consegui copiar. Copie manualmente.', 'erro'),
    );
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-white/60">Passe estes dados para o aluno. Ele vai criar uma senha nova no primeiro acesso.</p>
      <div className="rounded-2xl bg-tinta p-4 font-mono text-sm ring-1 ring-white/10">
        <p><span className="text-white/40">E-mail:</span> {email}</p>
        <p><span className="text-white/40">Senha:</span> <span className="font-bold text-lima">{senha}</span></p>
      </div>
      <div className="flex gap-2">
        <Botao variante="lima" onClick={copiar} className="flex-1"><Copy size={15} /> Copiar mensagem</Botao>
        <Botao variante="fantasma" onClick={aoFechar}>Fechar</Botao>
      </div>
    </div>
  );
}

function ModalNovoAluno({ aberto, aoFechar }: { aberto: boolean; aoFechar: () => void }) {
  const { atualizar } = useBanco();
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', objetivo: '' });
  const [erro, setErro] = useState<string | null>(null);
  const [gerado, setGerado] = useState<{ email: string; senha: string } | null>(null);

  const fechar = () => {
    setForm({ nome: '', email: '', telefone: '', objetivo: '' });
    setGerado(null);
    setErro(null);
    aoFechar();
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!emailValido(form.email)) return setErro('E-mail inválido.');
    const senha = gerarSenhaProvisoria();
    let senhaHash: string;
    try {
      senhaHash = await hashSenha(form.email, senha);
    } catch (falha) {
      console.error('[enzo] Falha ao gerar senha', falha);
      return setErro('Este navegador não conseguiu gerar a senha. Abra pelo endereço https ou localhost.');
    }
    const problema = atualizar((d) => criarAluno(d, { ...form, senhaHash }, novoId('u'), new Date().toISOString()), 'Aluno cadastrado e liberado!');
    setErro(problema);
    if (!problema) setGerado({ email: form.email.trim().toLowerCase(), senha });
  };

  const campo = (k: keyof typeof form) => ({ value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value }) });

  return (
    <Modal aberto={aberto} aoFechar={fechar} titulo={gerado ? 'Acesso liberado' : 'Novo aluno'}>
      {gerado ? (
        <CredenciaisGeradas email={gerado.email} senha={gerado.senha} aoFechar={fechar} />
      ) : (
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <Campo rotulo="Nome" required autoFocus {...campo('nome')} />
          <Campo rotulo="E-mail (login)" type="email" required {...campo('email')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="WhatsApp" type="tel" placeholder="(14) 9…" {...campo('telefone')} />
            <Campo rotulo="Objetivo" placeholder="Ex.: hipertrofia" {...campo('objetivo')} />
          </div>
          {erro && <p role="alert" className="text-sm font-semibold text-sol-2">{erro}</p>}
          <Botao type="submit" variante="lima"><UserPlus size={16} /> Cadastrar e gerar senha</Botao>
        </form>
      )}
    </Modal>
  );
}

export default function Alunos() {
  const { db } = useBanco();
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState('');
  const novo = params.get('novo') === '1';
  const hoje = hojeIso();
  const termo = busca.trim().toLowerCase();
  const alunos = alunosDe(db).filter((a) => !termo || a.nome.toLowerCase().includes(termo) || a.email.includes(termo));

  return (
    <>
      <TituloPagina
        sobre="Professor" titulo="Alunos"
        acao={<Botao variante="lima" onClick={() => setParams({ novo: '1' })}><UserPlus size={17} /> Novo aluno</Botao>}
      />
      <div className="relative mb-5 max-w-md">
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35" />
        <input
          value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aluno…" aria-label="Buscar aluno"
          className="w-full rounded-full bg-white/[0.05] py-3 pl-10 pr-4 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-lima/70"
        />
      </div>

      {alunos.length === 0 ? (
        <Vazio titulo="Nenhum aluno encontrado" texto="Cadastre um aluno quando ele fechar o personal." />
      ) : (
        <motion.ul variants={cascata.container} initial="initial" animate="animate" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {alunos.map((a) => {
            const proxima = proximasAulas(db.aulas.filter((x) => x.alunoId === a.id), hoje)[0];
            return (
              <motion.li key={a.id} variants={cascata.item}>
                <Link
                  to={`/professor/alunos/${a.id}`}
                  className="group flex items-center gap-4 rounded-3xl bg-carvao p-4 ring-1 ring-white/[0.06] transition hover:-translate-y-1 hover:ring-lima/40"
                >
                  <span className={`grid size-12 shrink-0 place-items-center rounded-full text-lg font-black ${a.ativo ? 'bg-areia text-tinta' : 'bg-white/10 text-white/40'}`}>
                    {a.nome[0]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate font-bold">
                      {a.nome}
                      {!a.ativo && <span className="rounded-full bg-sol/20 px-2 py-0.5 text-[10px] font-bold uppercase text-sol-2">Bloqueado</span>}
                    </p>
                    <p className="truncate text-xs text-white/45">{a.objetivo ?? a.email}</p>
                    <p className="mt-1 text-xs text-lima/80">{proxima ? `Próxima: ${formatarData(proxima.data, { weekday: 'short', day: '2-digit', month: 'short' })} · ${proxima.hora}` : 'Sem aulas marcadas'}</p>
                  </div>
                  <ChevronRight className="text-white/25 transition group-hover:translate-x-1 group-hover:text-lima" />
                </Link>
              </motion.li>
            );
          })}
        </motion.ul>
      )}
      <ModalNovoAluno aberto={novo} aoFechar={() => setParams({})} />
    </>
  );
}
