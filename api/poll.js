import { sql, getSession, isAllowedAdmin } from './_lib.js';

async function view(p, uid) {
  const rows = await sql`SELECT choice, count(*)::int AS n FROM poll_votes WHERE poll_id = ${p.id} GROUP BY choice`;
  const counts = p.options.map((_, i) => (rows.find((r) => r.choice === i) || { n: 0 }).n);
  let myVote = null;
  if (uid) { const v = (await sql`SELECT choice FROM poll_votes WHERE poll_id = ${p.id} AND user_id = ${uid}`)[0]; if (v) myVote = v.choice; }
  return { id: p.id, question: p.question, options: p.options, counts, myVote, active: p.active };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const a = req.query.action, b = req.body || {};
  const s = getSession(req);
  const isAdmin = !!(s && s.role === 'admin' && isAllowedAdmin(s.username));
  const bad = (c, e) => res.status(c).json({ error: e });
  try {
    if (req.method === 'GET') {
      if (req.query.all) {
        if (!isAdmin) return bad(403, 'Admins only');
        const ps = await sql`SELECT id, question, options, active FROM polls ORDER BY id DESC LIMIT 30`;
        return res.json({ polls: await Promise.all(ps.map((p) => view(p, null))) });
      }
      const p = (await sql`SELECT id, question, options, active FROM polls WHERE active = true ORDER BY id DESC LIMIT 1`)[0];
      return res.json({ poll: p ? await view(p, s && s.id) : null, loggedIn: !!s });
    }
    if (req.method !== 'POST') return bad(405, 'Bad request');

    if (a === 'vote') {
      if (!s) return bad(401, 'Please log in to vote');
      const p = (await sql`SELECT id, options FROM polls WHERE id = ${Number(b.pollId)} AND active = true`)[0];
      const c = Number(b.choice);
      if (!p || !Number.isInteger(c) || c < 0 || c >= p.options.length) return bad(400, 'Invalid vote');
      await sql`INSERT INTO poll_votes (poll_id, user_id, choice) VALUES (${p.id}, ${s.id}, ${c}) ON CONFLICT (poll_id, user_id) DO NOTHING`;
      return res.json({ ok: true });
    }

    if (!isAdmin) return bad(403, 'Admins only');
    if (a === 'save') {
      const q = String(b.question || '').trim().slice(0, 200);
      const opts = (Array.isArray(b.options) ? b.options : []).map((o) => String(o || '').trim().slice(0, 80)).filter(Boolean).slice(0, 5);
      if (!q || opts.length < 2) return bad(400, 'Need a question and at least 2 options');
      if (b.active) await sql`UPDATE polls SET active = false`;
      const r = await sql`INSERT INTO polls (question, options, active) VALUES (${q}, ${JSON.stringify(opts)}::jsonb, ${!!b.active}) RETURNING id`;
      return res.json({ id: r[0].id });
    }
    if (a === 'setactive') {
      if (b.active) await sql`UPDATE polls SET active = false`;
      await sql`UPDATE polls SET active = ${!!b.active} WHERE id = ${Number(b.id)}`;
      return res.json({ ok: true });
    }
    if (a === 'delete') { await sql`DELETE FROM polls WHERE id = ${Number(b.id)}`; return res.json({ ok: true }); }
    return bad(400, 'Unknown action');
  } catch { return bad(500, 'Server error'); }
}
