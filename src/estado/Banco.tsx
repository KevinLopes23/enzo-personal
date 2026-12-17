import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { definirSenha } from '../dados/acoes';
import { carregarBanco, CHAVE_SESSAO, salvarBanco } from '../dados/armazenamento';
import { criarBancoDemo } from '../dados/seed';
import { hojeIso } from '../dominio/agenda';
import { hashSenha, normalizarEmail, validarSenha } from '../dominio/senha';
import type { Banco, Usuario } from '../dominio/tipos';

export interface Aviso {
  readonly id: number;
  readonly texto: string;
  readonly tipo: 'ok' | 'erro';
}

interface ContextoBanco {
  readonly db: Banco;
  readonly usuario: Usuario | null;
  /** Aplica uma ação pura; devolve a mensagem de erro (ou null se deu certo). */
  atualizar(acao: (db: Banco) => Banco, sucesso?: string): string | null;
  entrar(email: string, senha: string): Promise<string | null>;
  sair(): void;
  trocarSenha(nova: string): Promise<string | null>;
  restaurarDemo(): Promise<void>;
  avisar(texto: string, tipo?: Aviso['tipo']): void;
  readonly avisos: readonly Aviso[];
}

const Contexto = createContext<ContextoBanco | null>(null);

const mensagem = (erro: unknown) => (erro instanceof Error ? erro.message : 'Algo deu errado. Tente de novo.');

export function ProvedorBanco({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Banco | null>(null);
  const [usuarioId, setUsuarioId] = useState<string | null>(() => localStorage.getItem(CHAVE_SESSAO));
  const [avisos, setAvisos] = useState<readonly Aviso[]>([]);
  const dbRef = useRef<Banco | null>(null);
  dbRef.current = db;

  useEffect(() => {
    const salvo = carregarBanco();
    if (salvo) {
      setDb(salvo);
      return;
    }
    criarBancoDemo(hojeIso(), new Date().toISOString())
      .then((novo) => {
        salvarBanco(novo);
        setDb(novo);
      })
      .catch((erro) => console.error('[enzo] Falha ao criar dados de demonstração', erro));
  }, []);

  const avisar = useCallback((texto: string, tipo: Aviso['tipo'] = 'ok') => {
    const id = Date.now() + Math.random();
    setAvisos((lista) => [...lista, { id, texto, tipo }]);
    setTimeout(() => setAvisos((lista) => lista.filter((a) => a.id !== id)), 3200);
  }, []);

  const gravar = useCallback((novo: Banco) => {
    salvarBanco(novo);
    dbRef.current = novo;
    setDb(novo);
  }, []);

  const atualizar = useCallback(
    (acao: (db: Banco) => Banco, sucesso?: string) => {
      const atual = dbRef.current;
      if (!atual) return 'Os dados ainda estão carregando.';
      try {
        gravar(acao(atual));
        if (sucesso) avisar(sucesso);
        return null;
      } catch (erro) {
        const texto = mensagem(erro);
        avisar(texto, 'erro');
        return texto;
      }
    },
    [avisar, gravar],
  );

  const entrar = useCallback(async (email: string, senha: string) => {
    const atual = dbRef.current;
    if (!atual) return 'Os dados ainda estão carregando.';
    const alvo = normalizarEmail(email);
    const conta = atual.usuarios.find((u) => u.email === alvo);
    if (!conta || conta.senhaHash !== (await hashSenha(alvo, senha))) return 'E-mail ou senha incorretos.';
    if (!conta.ativo) return 'Seu acesso está pausado. Fale com o Enzo para liberar.';
    localStorage.setItem(CHAVE_SESSAO, conta.id);
    setUsuarioId(conta.id);
    return null;
  }, []);

  const sair = useCallback(() => {
    localStorage.removeItem(CHAVE_SESSAO);
    setUsuarioId(null);
  }, []);

  const usuario = useMemo(() => {
    const u = db?.usuarios.find((x) => x.id === usuarioId) ?? null;
    return u && u.ativo ? u : null; // acesso bloqueado derruba a sessão
  }, [db, usuarioId]);

  const trocarSenha = useCallback(
    async (nova: string) => {
      const problema = validarSenha(nova);
      if (problema) return problema;
      if (!usuario) return 'Entre novamente.';
      const hash = await hashSenha(usuario.email, nova);
      return atualizar((d) => definirSenha(d, usuario.id, hash, false), 'Senha atualizada!');
    },
    [atualizar, usuario],
  );

  const restaurarDemo = useCallback(async () => {
    gravar(await criarBancoDemo(hojeIso(), new Date().toISOString()));
    avisar('Dados de demonstração restaurados.');
  }, [avisar, gravar]);

  if (!db) {
    return (
      <div className="grid min-h-dvh place-items-center bg-tinta">
        <div className="size-12 animate-ping rounded-full bg-sol" aria-label="Carregando" />
      </div>
    );
  }

  return (
    <Contexto.Provider value={{ db, usuario, atualizar, entrar, sair, trocarSenha, restaurarDemo, avisar, avisos }}>
      {children}
    </Contexto.Provider>
  );
}

export function useBanco(): ContextoBanco {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useBanco precisa estar dentro de <ProvedorBanco>.');
  return ctx;
}

/** Usuário logado (só usar dentro de rotas protegidas). */
export function useUsuario(): Usuario {
  const { usuario } = useBanco();
  if (!usuario) throw new Error('Rota protegida sem usuário logado.');
  return usuario;
}
