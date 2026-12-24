import crypto from "crypto";
import { sql, getSession, isAllowedAdmin } from "./_lib.js";

const cookie = (req, n) => {
  const m = (req.headers.cookie || "").match(
    new RegExp("(?:^|; )" + n + "=([^;]+)")
  );
  return m ? m[1] : null;
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      // admin stats
      const s = getSession(req);
      if (!(s && s.role === "admin" && isAllowedAdmin(s.username)))
        return res.status(403).json({ error: "Admins only" });
      const tot = (
        await sql`SELECT count(*)::int AS views, count(DISTINCT vid)::int AS visitors FROM pageviews WHERE created_at > now() - interval '7 days'`
      )[0];
      const top =
        await sql`SELECT path, count(*)::int AS views FROM pageviews WHERE created_at > now() - interval '7 days' GROUP BY path ORDER BY views DESC LIMIT 8`;
      return res.json({ ...tot, top });
    }
    if (req.method !== "POST") return res.status(405).end();
    const b = req.body || {};
    const vid = cookie(req, "rt_vid");
    if (b.optout) {
      // visitor withdrew consent: delete their data and the cookie
      if (vid && /^[a-f0-9]{32}$/.test(vid))
        await sql`DELETE FROM pageviews WHERE vid = ${vid}`;
      res.setHeader(
        "Set-Cookie",
        "rt_vid=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax"
      );
      return res.json({ ok: true });
    }
    if (cookie(req, "rt_consent") !== "analytics") return res.status(204).end(); // no consent, nothing recorded
    let id = vid && /^[a-f0-9]{32}$/.test(vid) ? vid : null;
    if (!id) {
      id = crypto.randomBytes(16).toString("hex");
      res.setHeader(
        "Set-Cookie",
        `rt_vid=${id}; Path=/; Max-Age=15552000; HttpOnly; Secure; SameSite=Lax`
      );
    }
    const path = String(b.path || "").slice(0, 200);
    if (!/^\/[\w\-./#]*$/.test(path)) return res.status(400).end();
    let ref = "";
    try {
      ref = new URL(String(b.ref || "")).host.slice(0, 80);
    } catch {}
    await sql`INSERT INTO pageviews (vid, path, ref) VALUES (${id}, ${path}, ${ref})`;
    if (Math.random() < 0.01)
      await sql`DELETE FROM pageviews WHERE created_at < now() - interval '180 days'`;
    return res.status(204).end();
  } catch {
    return res.status(500).end();
  }
}
