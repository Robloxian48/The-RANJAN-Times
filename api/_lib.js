import crypto from "crypto";
import { newCaptcha } from "./_lib.js";

export default function handler(req, res) {
  const { text, token } = newCaptcha();
  const r = (n) => crypto.randomInt(n);
  let g = "";
  [...text].forEach((c, i) => {
    g += `<text x="${14 + i * 28}" y="${34 + r(8)}" font-size="${ 26 + r(6) }" font-family="Georgia,serif" font-weight="bold" fill="#222" transform="rotate(${ r(30) - 15 } ${20 + i * 28} 28)">${c}</text>`;
  });
  for (let i = 0; i < 6; i++)
    g += `<line x1="${r(160)}" y1="${r(50)}" x2="${r(160)}" y2="${r( 50 )}" stroke="#888" stroke-width="1.2"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="50" viewBox="0 0 160 50"><rect width="160" height="50" fill="#f3f1ec"/>${g}</svg>`;
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ svg, token });
}
