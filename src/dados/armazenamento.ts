import type { Banco } from '../dominio/tipos';

export const CHAVE_BANCO = 'enzo-app-v1';
export const CHAVE_SESSAO = 'enzo-app-sessao';

function pareceBanco(x: unknown): x is Banco {
  if (typeof x !== 'object' || x === null) return false;
  const b = x as Record<string, unknown>;
  return (
    b.versao === 1 &&
    ['usuarios', 'treinos', 'registros', 'avaliacoes', 'conteudos', 'aulas'].every((k) => Array.isArray(b[k]))
  );
}

/** Lê o banco salvo; devolve null se não houver ou se estiver corrompido. */
export function carregarBanco(storage: Storage = localStorage): Banco | null {
  const bruto = storage.getItem(CHAVE_BANCO);
  if (!bruto) return null;
  try {
    const dados: unknown = JSON.parse(bruto);
    if (pareceBanco(dados)) return dados;
    console.warn('[enzo] Banco salvo em formato inesperado; recriando dados de demonstração.');
    return null;
  } catch (erro) {
    console.warn('[enzo] Banco salvo ilegível; recriando dados de demonstração.', erro);
    return null;
  }
}

/** Salva o banco. Lança erro legível se o navegador ficar sem espaço (fotos grandes). */
export function salvarBanco(db: Banco, storage: Storage = localStorage): void {
  try {
    storage.setItem(CHAVE_BANCO, JSON.stringify(db));
  } catch (erro) {
    if (erro instanceof DOMException && erro.name === 'QuotaExceededError') {
      throw new Error('O armazenamento do navegador encheu. Remova algumas fotos de avaliações antigas.');
    }
    throw erro;
  }
}

export function novoId(prefixo = 'id'): string {
  return `${prefixo}-${crypto.randomUUID().slice(0, 8)}`;
}
