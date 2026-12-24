import { sql, getSession } from './_lib.js';

// Profile picture of the signed-in person. It is only ever served to that person.
export default async function handler(req, res) {
  const s = getSession(req);
  if (!s) return res.status(401).json({ error: 'Please sign in' });
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    if (req.method === 'GET') {
      const r = (await sql`SELECT avatar FROM users WHERE id = ${s.id}`)[0];
      const m = r && /^data:image\/jpeg;base64,(.+)$/.exec(r.avatar || '');
      if (!m) return res.status(404).end();
      res.setHeader('Content-Type', 'image/jpeg');
      return res.send(Buffer.from(m[1], 'base64'));
    }
    if (req.method === 'POST') {
      const img = String((req.body || {}).image || '');
      if (img.length > 200000 || !img.startsWith('data:image/jpeg;base64,/9j/') || !/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(img)) {
        return res.status(400).json({ error: 'Please choose a different picture' });
      }
      await sql`UPDATE users SET avatar = ${img} WHERE id = ${s.id}`;
      return res.json({ ok: true });
    }
    if (req.method === 'DELETE') {
      await sql`UPDATE users SET avatar = '' WHERE id = ${s.id}`;
      return res.json({ ok: true });
    }
    return res.status(405).end();
  } catch { return res.status(500).json({ error: 'Server error' }); }
}
