const LADO_MAXIMO = 900;
const QUALIDADE = 0.72;
const TAMANHO_MAXIMO_ORIGINAL = 25 * 1024 * 1024;

/**
 * Reduz a foto (frente/costas/lado) para caber no armazenamento do navegador.
 * Devolve uma data URL JPEG.
 */
export async function comprimirFoto(arquivo: File): Promise<string> {
  if (!arquivo.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.');
  if (arquivo.size > TAMANHO_MAXIMO_ORIGINAL) throw new Error('A foto é grande demais (máx. 25 MB).');
  const bitmap = await createImageBitmap(arquivo).catch(() => {
    throw new Error('Não foi possível ler essa imagem.');
  });
  const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Seu navegador não conseguiu processar a imagem.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', QUALIDADE);
}
