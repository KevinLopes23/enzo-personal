import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
// Origem (pasta raw/) → public/fotos/<nome>.webp, no máximo 1400px no lado maior
const [src, out] = process.argv.slice(2);
const MAPA = {
  'enzo-hero.jpg': 'hero', 'enzo-01.jpg': 'quadra-raquete', 'enzo-02.jpg': 'dia-professores',
  'enzo-06.jpg': 'treino-noturno', 'enzo-03.jpg': 'turma', 'enzo-22.jpg': 'corrida',
  'enzo-24.jpg': 'jogo', 'enzo-25.jpg': 'saque', 'enzo-27.jpg': 'ct-alunos', 'enzo-26.jpg': 'campeao',
  'enzo-13.jpg': 'podio', 'enzo-14.jpg': 'alunas-podio', 'enzo-11.webp': 'taiko-palco',
  'enzo-09.webp': 'taiko-forca', 'enzo-19.webp': 'taiko-tambor', 'enzo-28.jpg': 'dupla', 'enzo-07.jpg': 'desafio',
  'enzo-avatar.jpg': 'avatar',
};
mkdirSync(out, { recursive: true });
for (const [arq, nome] of Object.entries(MAPA)) {
  await sharp(`${src}/${arq}`).rotate().resize(1400, 1400, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 }).toFile(`${out}/${nome}.webp`);
}
console.log(Object.keys(MAPA).length, 'fotos');
