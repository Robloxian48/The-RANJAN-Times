import crypto from 'crypto';
import { newCaptcha } from './_lib.js';

// Easy-to-read captcha: 4 characters, upright, spaced out, with only light noise.
export default function handler(req, res) {
  const { text, token } = newCaptcha();
  const r = (n) => crypto.randomInt(n);
  let g = '';
  [...text].forEach((c, i) => {
    g += `<text x="${22 + i * 34}" y="${35 + r(4)}" font-size="32" font-family="Arial,sans-serif" font-weight="bold" fill="#222" transform="rotate(${r(9) - 4} ${30 + i * 34} 28)">${c}</text>`;
  });
  for (let i = 0; i < 2; i++) g += `<line x1="${r(160)}" y1="${r(50)}" x2="${r(160)}" y2="${r(50)}" stroke="#ccc" stroke-width="1"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="170" height="50" viewBox="0 0 170 50"><rect width="170" height="50" fill="#f3f1ec"/>${g}</svg>`;
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ svg, token });
}
