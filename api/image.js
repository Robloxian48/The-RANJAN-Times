import { sql, getSession, isAllowedAdmin } from './_lib.js';

export default async function handler(req, res) {
  try {
    const id = Number(req.query.id);
    const a = (await sql`SELECT image_url, published FROM articles WHERE id = ${id}`)[0];
    const s = getSession(req);
    const admin = s && s.role === 'admin' && isAllowedAdmin(s.username);
    const m = a && /^data:image\/jpeg;base64,(.+)$/.exec(a.image_url);
    if (!m || (!a.published && !admin)) return res.status(404).end();
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', a.published ? 'public, max-age=86400' : 'private, no-store');
    res.send(Buffer.from(m[1], 'base64'));
  } catch { res.status(500).end(); }
}
