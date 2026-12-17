import sharp from 'sharp';
import { readdirSync } from 'node:fs';
const dir = process.argv[2];
const files = readdirSync(dir).filter(f => /^enzo-\d+\.(jpg|webp)$/.test(f)).sort();
const W = 220, H = 290, cols = 7;
const rows = Math.ceil(files.length / cols);
const comps = await Promise.all(files.map(async (f, i) => {
  const img = await sharp(`${dir}/${f}`).resize(W, H - 24, { fit: 'cover' }).toBuffer();
  const label = Buffer.from(`<svg width="${W}" height="24"><rect width="100%" height="100%" fill="black"/><text x="6" y="17" font-size="16" fill="white" font-family="Arial">${f}</text></svg>`);
  const x = (i % cols) * W, y = Math.floor(i / cols) * H;
  return [{ input: img, left: x, top: y + 24 }, { input: label, left: x, top: y }];
}));
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: '#222' } })
  .composite(comps.flat()).jpeg({ quality: 70 }).toFile(process.argv[3]);
console.log(files.length);
