import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { sql, hmac, safeEqual, setSession, clearSession, getSession, checkCaptcha, isAllowedAdmin } from './_lib.js';

const bad = (res, code, error) => res.status(code).json({ error });
const validUser = (u) => /^[a-zA-Z0-9_]{3,30}$/.test(u || '');

async function sendEmail(to, code) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.MAIL_FROM,
      to,
      subject: 'Your THE RANJAN TIMES sign-in code',
      text: `Your verification code is ${code}. It expires in 10 minutes.`
    })
  });
  if (!r.ok) throw new Error('mail failed');
}

export default async function handler(req, res) {
  const action = req.query.action;
  res.setHeader('Cache-Control', 'no-store');

  if (action === 'me') {
    const s = getSession(req);
    return res.json(s ? { username: s.username, role: (s.role === 'admin' && !isAllowedAdmin(s.username)) ? 'user' : s.role } : { username: null });
  }
  if (action === 'logout') { clearSession(res); return res.json({ ok: true }); }
  if (req.method !== 'POST') return bad(res, 405, 'POST only');

  const b = req.body || {};
  if (!checkCaptcha(b.captchaToken, b.captchaAnswer)) return bad(res, 400, 'Captcha incorrect or expired');

  try {
    if (action === 'register') {
      if (!validUser(b.username)) return bad(res, 400, 'Username: 3-30 letters, numbers, underscore');
      if (!b.password || b.password.length < 8) return bad(res, 400, 'Password must be at least 8 characters');
      const hash = await bcrypt.hash(b.password, 12);
      const emailHash = b.email ? hmac(String(b.email).trim().toLowerCase()) : null; // email itself is never stored
      try {
        await sql`INSERT INTO users (username, password_hash, email_hash, role) VALUES (${b.username}, ${hash}, ${emailHash}, 'user')`;
      } catch { return bad(res, 409, 'Username or email already in use'); }
      return res.json({ ok: true });
    }

    if (action === 'login') {
      const rows = await sql`SELECT * FROM users WHERE username = ${b.username || ''}`;
      const u = rows[0];
      // compare against a dummy hash if user missing, so timing doesn't reveal valid usernames
      const ok = await bcrypt.compare(b.password || '', u ? u.password_hash : '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali');
      if (!u || !ok) return bad(res, 401, 'Invalid username or password');
      if (b.admin && !(u.role === 'admin' && isAllowedAdmin(u.username))) return bad(res, 401, 'Invalid username or password');
      if (!b.admin && u.role === 'admin') return bad(res, 403, 'Admins must use the admin login page');
      setSession(res, u);
      return res.json({ ok: true, role: u.role });
    }

    if (action === 'otp-send') {
      const email = String(b.email || '').trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) return bad(res, 400, 'Enter a valid email');
      const eh = hmac(email);
      const rows = await sql`SELECT id, username, role FROM users WHERE email_hash = ${eh}`;
      if (rows[0] && (!b.admin || (rows[0].role === 'admin' && isAllowedAdmin(rows[0].username)))) {
        const code = String(crypto.randomInt(100000, 1000000));
        await sql`DELETE FROM otps WHERE email_hash = ${eh}`;
        await sql`INSERT INTO otps (email_hash, code_hash, expires_at) VALUES (${eh}, ${hmac('otp' + code)}, now() + interval '10 minutes')`;
        await sendEmail(email, code); // email only lives in memory for this request
      }
      return res.json({ ok: true }); // same answer whether or not the account exists
    }

    if (action === 'otp-verify') {
      const eh = hmac(String(b.email || '').trim().toLowerCase());
      const rows = await sql`SELECT * FROM otps WHERE email_hash = ${eh} AND expires_at > now()`;
      const o = rows[0];
      if (!o || o.attempts >= 5) return bad(res, 401, 'Code invalid or expired');
      if (!safeEqual(o.code_hash, hmac('otp' + String(b.code || '').trim()))) {
        await sql`UPDATE otps SET attempts = attempts + 1 WHERE id = ${o.id}`;
        return bad(res, 401, 'Code invalid or expired');
      }
      await sql`DELETE FROM otps WHERE email_hash = ${eh}`; // verification done: remove the record
      const u = (await sql`SELECT * FROM users WHERE email_hash = ${eh}`)[0];
      if (!u) return bad(res, 401, 'Code invalid or expired');
      if (b.admin && !(u.role === 'admin' && isAllowedAdmin(u.username))) return bad(res, 401, 'Code invalid or expired');
      if (!b.admin && u.role === 'admin') return bad(res, 403, 'Admins must use the admin login page');
      setSession(res, u);
      return res.json({ ok: true, role: u.role });
    }
    return bad(res, 400, 'Unknown action');
  } catch (e) {
    return bad(res, 500, 'Server error');
  }
}
