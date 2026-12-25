import { sql, getSession, isAllowedAdmin } from './_lib.js';

const keepRe = /^\/api\/image\?id=\d+(&v=\d+)?$/;
const okImg = (u) => /^https?:\/\//.test(u) || (u.length < 1500000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u));

export default async function handler(req, res) {
  const s = getSession(req);
  const admin = s && s.role === 'admin' && isAllowedAdmin(s.username);
  const id = req.query.id ? Number(req.query.id) : null;

  try {
    if (req.method === 'GET') {
      if (req.query.all && admin) {
        return res.json(await sql`SELECT id, title, summary, body, category, author, published, pinned, publish_at, created_at,
          CASE WHEN image_url LIKE 'data:%' THEN '/api/image?id=' || id || '&v=' || extract(epoch from updated_at)::bigint ELSE image_url END AS image_url
          FROM articles ORDER BY created_at DESC`);
      }
      if (id) {
        const r = await sql`SELECT id, title, summary, body, category, author, pinned, COALESCE(publish_at, created_at) AS created_at,
          CASE WHEN image_url LIKE 'data:%' THEN '/api/image?id=' || id || '&v=' || extract(epoch from updated_at)::bigint ELSE image_url END AS image_url
          FROM articles WHERE id = ${id} AND published = true AND (publish_at IS NULL OR publish_at <= now())`;
        return r[0] ? res.json(r[0]) : res.status(404).json({ error: 'Not found' });
      }
      return res.json(await sql`SELECT id, title, summary, category, author, pinned, COALESCE(publish_at, created_at) AS created_at,
        CASE WHEN image_url LIKE 'data:%' THEN '/api/image?id=' || id || '&v=' || extract(epoch from updated_at)::bigint ELSE image_url END AS image_url
        FROM articles WHERE published = true AND (publish_at IS NULL OR publish_at <= now())
        ORDER BY pinned DESC, COALESCE(publish_at, created_at) DESC LIMIT 60`);
    }

    if (!admin) return res.status(403).json({ error: 'Admins only' });
    const b = req.body || {};
    const img = String(b.image_url || '');
    const keep = keepRe.test(img);
    const f = {
      title: String(b.title || '').slice(0, 300),
      summary: String(b.summary || '').slice(0, 600),
      body: String(b.body || ''),
      category: String(b.category || 'World').slice(0, 40),
      image_url: !keep && okImg(img) ? img : '',
      author: String(b.author || s.username).slice(0, 80),
      published: !!b.published,
      pinned: !!b.pinned,
      publish_at: b.publish_at && !isNaN(Date.parse(b.publish_at)) ? new Date(b.publish_at).toISOString() : null
    };

    if (req.method === 'POST') {
      if (!f.title) return res.status(400).json({ error: 'Title required' });
      if (f.pinned) await sql`UPDATE articles SET pinned = false WHERE pinned = true`;
      const r = await sql`INSERT INTO articles (title, summary, body, category, image_url, author, published, pinned, publish_at) VALUES (${f.title}, ${f.summary}, ${f.body}, ${f.category}, ${f.image_url}, ${f.author}, ${f.published}, ${f.pinned}, ${f.publish_at}) RETURNING id`;
      return res.json(r[0]);
    }
    if (req.method === 'PUT' && id) {
      if (f.pinned) await sql`UPDATE articles SET pinned = false WHERE pinned = true AND id <> ${id}`;
      await sql`UPDATE articles SET title=${f.title}, summary=${f.summary}, body=${f.body}, category=${f.category}, image_url=COALESCE(${keep ? null : f.image_url}, image_url), author=${f.author}, published=${f.published}, pinned=${f.pinned}, publish_at=${f.publish_at}, updated_at=now() WHERE id=${id}`;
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
