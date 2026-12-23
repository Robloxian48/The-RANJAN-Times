import crypto from 'crypto';
import { sql, getSession, isAllowedAdmin, safeEqual } from './_lib.js';

const KEY = process.env.RAZORPAY_KEY_ID, SEC = process.env.RAZORPAY_KEY_SECRET;
const rz = (path, opt = {}) => fetch('https://api.razorpay.com/v1' + path, {
  ...opt, headers: { Authorization: 'Basic ' + Buffer.from(KEY + ':' + SEC).toString('base64'), 'Content-Type': 'application/json' }
});
const keepRe = /^\/api\/shop\?action=cover&id=\d+(&v=\d+)?$/;

// If a buyer paid but closed the tab before we verified, ask Razorpay and fix it.
async function syncPending(uid) {
  if (!KEY) return;
  const rows = await sql`SELECT id, order_id FROM purchases WHERE user_id = ${uid} AND status = 'created' AND created_at > now() - interval '2 days' ORDER BY id DESC LIMIT 3`;
  for (const p of rows) {
    try {
      const j = await (await rz(`/orders/${p.order_id}/payments`)).json();
      const ok = (j.items || []).find((x) => x.status === 'captured');
      if (ok) await sql`UPDATE purchases SET status = 'paid', payment_id = ${ok.id}, paid_at = now() WHERE id = ${p.id}`;
    } catch {}
  }
}

export default async function handler(req, res) {
  const a = req.query.action, b = req.body || {};
  const s = getSession(req);
  const isAdmin = !!(s && s.role === 'admin' && isAllowedAdmin(s.username));
  const owns = async (issueId) => isAdmin || (!!s && (await sql`SELECT 1 FROM purchases WHERE user_id = ${s.id} AND issue_id = ${issueId} AND status = 'paid'`).length > 0);
  const bad = (c, e) => res.status(c).json({ error: e });
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (req.method === 'GET' && a === 'list') {
      const rows = isAdmin && req.query.all
        ? await sql`SELECT id, number, title, description, price_paise, published, file_name,
            CASE WHEN cover LIKE 'data:%' THEN '/api/shop?action=cover&id=' || id || '&v=' || extract(epoch from updated_at)::bigint ELSE '' END AS cover,
            (SELECT count(*)::int FROM issue_files f WHERE f.issue_id = issues.id) AS parts,
            (SELECT count(*)::int FROM purchases p WHERE p.issue_id = issues.id AND p.status = 'paid') AS sold
            FROM issues ORDER BY number DESC`
        : await sql`SELECT id, number, title, description, price_paise,
            CASE WHEN cover LIKE 'data:%' THEN '/api/shop?action=cover&id=' || id || '&v=' || extract(epoch from updated_at)::bigint ELSE '' END AS cover
            FROM issues WHERE published = true AND file_name <> '' ORDER BY number DESC`;
      let owned = [];
      if (s) { await syncPending(s.id); owned = (await sql`SELECT issue_id FROM purchases WHERE user_id = ${s.id} AND status = 'paid'`).map((r) => r.issue_id); }
      return res.json({ issues: rows, owned, loggedIn: !!s, isAdmin });
    }

    if (req.method === 'GET' && a === 'cover') {
      const r = (await sql`SELECT cover, published FROM issues WHERE id = ${Number(req.query.id)}`)[0];
      const m = r && /^data:image\/jpeg;base64,(.+)$/.exec(r.cover);
      if (!m || (!r.published && !isAdmin)) return res.status(404).end();
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', r.published ? 'public, max-age=86400' : 'private, no-store');
      return res.send(Buffer.from(m[1], 'base64'));
    }

    if (req.method === 'GET' && (a === 'meta' || a === 'chunk')) {
      const id = Number(req.query.id);
      if (!s) return bad(401, 'Please sign in');
      if (!(await owns(id))) return bad(403, 'Buy this issue to download it');
      if (a === 'meta') {
        const r = (await sql`SELECT file_name, (SELECT count(*)::int FROM issue_files WHERE issue_id = ${id}) AS parts FROM issues WHERE id = ${id}`)[0];
        return r ? res.json(r) : bad(404, 'Not found');
      }
      const r = (await sql`SELECT data FROM issue_files WHERE issue_id = ${id} AND part = ${Number(req.query.n)}`)[0];
      if (!r) return bad(404, 'Not found');
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Cache-Control', 'private, no-store');
      return res.send(Buffer.from(r.data, 'base64'));
    }

    if (req.method !== 'POST') return bad(405, 'Bad request');

    if (a === 'order') {
      if (!s) return bad(401, 'Please sign in to buy');
      if (!KEY || !SEC) return bad(500, 'Payments are not set up yet');
      const iss = (await sql`SELECT id, title, price_paise FROM issues WHERE id = ${Number(b.issueId)} AND published = true AND file_name <> ''`)[0];
      if (!iss) return bad(404, 'Issue not found');
      if (await owns(iss.id)) return bad(409, 'You already own this issue');
      const r = await rz('/orders', { method: 'POST', body: JSON.stringify({ amount: iss.price_paise, currency: 'INR', receipt: `i${iss.id}u${s.id}t${Date.now()}`.slice(0, 40) }) });
      const o = await r.json();
      if (!r.ok) return bad(502, 'Payment service error');
      await sql`INSERT INTO purchases (user_id, issue_id, order_id, amount_paise) VALUES (${s.id}, ${iss.id}, ${o.id}, ${iss.price_paise})`;
      return res.json({ key: KEY, orderId: o.id, amount: iss.price_paise, title: iss.title });
    }

    if (a === 'verify') {
      if (!s) return bad(401, 'Please sign in');
      const p = (await sql`SELECT id FROM purchases WHERE order_id = ${String(b.razorpay_order_id)} AND user_id = ${s.id}`)[0];
      if (!p) return bad(404, 'Order not found');
      const exp = crypto.createHmac('sha256', SEC).update(b.razorpay_order_id + '|' + b.razorpay_payment_id).digest('hex');
      if (!safeEqual(exp, String(b.razorpay_signature || ''))) return bad(400, 'Payment could not be verified');
      await sql`UPDATE purchases SET status = 'paid', payment_id = ${String(b.razorpay_payment_id)}, paid_at = now() WHERE id = ${p.id}`;
      return res.json({ ok: true });
    }

    // ---- admin only below ----
    if (!isAdmin) return bad(403, 'Admins only');

    if (a === 'save') {
      const number = Math.round(Number(b.number)), paise = Math.round(Number(b.price) * 100);
      const title = String(b.title || '').trim().slice(0, 200);
      if (!(number >= 1) || !title || !(paise >= 100)) return bad(400, 'Need an issue number, a title and a price of at least ₹1');
      const cv = String(b.cover || '');
      const keep = keepRe.test(cv);
      const cover = !keep && cv.length < 1500000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(cv) ? cv : '';
      const desc = String(b.description || '').slice(0, 1000);
      if (b.id) {
        await sql`UPDATE issues SET number = ${number}, title = ${title}, description = ${desc}, price_paise = ${paise}, cover = COALESCE(${keep ? null : cover}, cover), published = (${!!b.published} AND file_name <> ''), updated_at = now() WHERE id = ${Number(b.id)}`;
        return res.json({ id: Number(b.id) });
      }
      const r = await sql`INSERT INTO issues (number, title, description, price_paise, cover) VALUES (${number}, ${title}, ${desc}, ${paise}, ${cover}) RETURNING id`;
      return res.json({ id: r[0].id });
    }

    if (a === 'chunk') {
      const id = Number(b.id), part = Number(b.part), data = String(b.data || '');
      if (!(id > 0) || !(part >= 0 && part <= 40) || !data || data.length > 3300000 || !/^[A-Za-z0-9+\/=]+$/.test(data)) return bad(400, 'Bad upload');
      if (part === 0) {
        if (!data.startsWith('JVBERi0')) return bad(400, 'That is not a PDF file');
        await sql`DELETE FROM issue_files WHERE issue_id = ${id}`;
        await sql`UPDATE issues SET file_name = '', published = false WHERE id = ${id}`;
      }
      await sql`INSERT INTO issue_files (issue_id, part, data) VALUES (${id}, ${part}, ${data}) ON CONFLICT (issue_id, part) DO UPDATE SET data = EXCLUDED.data`;
      return res.json({ ok: true });
    }

    if (a === 'finish') {
      const id = Number(b.id), parts = Number(b.parts);
      const n = (await sql`SELECT count(*)::int AS n FROM issue_files WHERE issue_id = ${id}`)[0].n;
      if (n !== parts || !parts) return bad(400, 'Upload incomplete, please try again');
      const name = String(b.name || 'issue.pdf').replace(/[^\w.\- ]/g, '_').slice(0, 100);
      await sql`UPDATE issues SET file_name = ${name}, updated_at = now() WHERE id = ${id}`;
      return res.json({ ok: true });
    }

    if (a === 'delete') {
      const id = Number(b.id);
      const sold = (await sql`SELECT count(*)::int AS n FROM purchases WHERE issue_id = ${id} AND status = 'paid'`)[0].n;
      if (sold) return bad(409, 'This issue has buyers. Take it off sale instead of deleting.');
      await sql`DELETE FROM purchases WHERE issue_id = ${id}`;
      await sql`DELETE FROM issues WHERE id = ${id}`;
      return res.json({ ok: true });
    }
    return bad(400, 'Unknown action');
  } catch { return bad(500, 'Server error'); }
}
