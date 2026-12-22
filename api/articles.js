import { sql, getSession, isAllowedAdmin } from './_lib.js';

export default async function handler(req, res) {
  const s = getSession(req);
  const admin = s && s.role === 'admin' && isAllowedAdmin(s.username);
  const id = req.query.id ? Number(req.query.id) : null;

  try {
    if (req.method === 'GET') {
      if (req.query.all && admin) {
        return res.json(await sql`SELECT * FROM articles ORDER BY created_at DESC`);
      }
      if (id) {
        const r = await sql`SELECT * FROM articles WHERE id = ${id} AND published = true`;
        return r[0] ? res.json(r[0]) : res.status(404).json({ error: 'Not found' });
      }
      return res.json(await sql`SELECT id, title, summary, category, image_url, author, created_at FROM articles WHERE published = true ORDER BY created_at DESC LIMIT 60`);
    }

    if (!admin) return res.status(403).json({ error: 'Admins only' });
    const b = req.body || {};
    const f = {
      title: String(b.title || '').slice(0, 300),
      summary: String(b.summary || '').slice(0, 600),
      body: String(b.body || ''),
      category: String(b.category || 'World').slice(0, 40),
      image_url: /^https?:\/\//.test(b.image_url || '') ? b.image_url : '',
      author: String(b.author || s.username).slice(0, 80),
      published: !!b.published
    };

    if (req.method === 'POST') {
      if (!f.title) return res.status(400).json({ error: 'Title required' });
      const r = await sql`INSERT INTO articles (title, summary, body, category, image_url, author, published) VALUES (${f.title}, ${f.summary}, ${f.body}, ${f.category}, ${f.image_url}, ${f.author}, ${f.published}) RETURNING id`;
      return res.json(r[0]);
    }
    if (req.method === 'PUT' && id) {
      await sql`UPDATE articles SET title=${f.title}, summary=${f.summary}, body=${f.body}, category=${f.category}, image_url=${f.image_url}, author=${f.author}, published=${f.published}, updated_at=now() WHERE id=${id}`;
      return res.json({ ok: true });
    }
    if (req.method === 'DELETE' && id) {
      await sql`DELETE FROM articles WHERE id = ${id}`;
      return res.json({ ok: true });
    }
    return res.status(400).json({ error: 'Bad request' });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
}
