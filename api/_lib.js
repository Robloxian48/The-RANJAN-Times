import { neon } from '@neondatabase/serverless';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

export const sql = neon(process.env.DATABASE_URL);
const SECRET = process.env.JWT_SECRET;

export const hmac = (v) => crypto.createHmac('sha256', SECRET).update(String(v)).digest('hex');

export function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function setSession(res, u) {
  const t = jwt.sign({ id: u.id, role: u.role, username: u.username }, SECRET, { expiresIn: '8h' });
  res.setHeader('Set-Cookie', `session=${t}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`);
}
export function clearSession(res) {
  res.setHeader('Set-Cookie', 'session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0');
}
export function getSession(req) {
  const m = (req.headers.cookie || '').match(/(?:^|; )session=([^;]+)/);
  if (!m) return null;
  try { return jwt.verify(m[1], SECRET); } catch { return null; }
}

// Stateless captcha: the answer is never sent to the browser, only an HMAC of it.
export function newCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let text = '';
  for (let i = 0; i < 4; i++) text += chars[crypto.randomInt(chars.length)];
  const exp = Date.now() + 5 * 60 * 1000;
  return { text, token: `${exp}.${hmac('captcha' + text + exp)}` };
}
export function checkCaptcha(token, answer) {
  if (!token || !answer) return false;
  const [exp, sig] = String(token).split('.');
  if (!exp || !sig || Date.now() > Number(exp)) return false;
  return safeEqual(sig, hmac('captcha' + String(answer).trim().toUpperCase() + exp));
}

// Only these usernames may ever act as admin (login, email login, publishing).
export const ADMIN_USERNAMES = ['AayanshMohapatra6E', 'RudraTashyadri6G'];
export const isAllowedAdmin = (name) => ADMIN_USERNAMES.includes(String(name));
