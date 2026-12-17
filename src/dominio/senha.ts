export const SENHA_MINIMA = 6;

/**
 * Hash SHA-256 de e-mail + senha. É um protótipo sem servidor: isso só evita
 * guardar a senha em texto puro no navegador, não substitui um back-end de autenticação.
 */
export async function hashSenha(email: string, senha: string): Promise<string> {
  const dados = new TextEncoder().encode(`${normalizarEmail(email)}::${senha}`);
  const digest = await crypto.subtle.digest('SHA-256', dados);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function emailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizarEmail(email));
}

/** Mensagem de erro, ou null se a senha for aceitável. */
export function validarSenha(senha: string): string | null {
  if (senha.length < SENHA_MINIMA) return `A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`;
  return null;
}

/** Senha provisória legível (sem 0/O, 1/l) para o Enzo passar ao aluno. */
export function gerarSenhaProvisoria(aleatorio: () => number = Math.random): string {
  const alfabeto = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 8 }, () => alfabeto[Math.floor(aleatorio() * alfabeto.length)]).join('');
}
