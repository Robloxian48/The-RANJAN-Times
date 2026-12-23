(function () {
  const get = (n) => { const m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]+)')); return m ? m[1] : null; };
  const set = (v) => { document.cookie = 'rt_consent=' + v + '; Path=/; Max-Age=31536000; SameSite=Lax; Secure'; };
  const send = (o) => fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive: true }).catch(() => {});
  const track = () => { if (get('rt_consent') === 'analytics') send({ path: location.pathname + location.hash, ref: document.referrer }); };
  let box = null;
  function choose(v) {
    const was = get('rt_consent'); set(v);
    if (v === 'analytics') track(); else if (was === 'analytics') send({ optout: true });
    if (box) { box.remove(); box = null; }
  }
  window.rtConsent = function () {
    if (box) return;
    box = document.createElement('div'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cookie choices');
    box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:200;background:#121212;color:#fff;padding:16px;font:14px/1.45 Arial,sans-serif;box-shadow:0 -4px 20px rgba(0,0,0,.35)';
    const t = document.createElement('div'); t.style.cssText = 'max-width:900px;margin:0 auto';
    const p = document.createElement('p'); p.style.margin = '0 0 12px';
    p.textContent = 'We use essential cookies to keep you signed in and to remember this choice. With your permission we also use one analytics cookie that counts visits, so we can see which stories people read. No ads, and nothing is sold. You can change your mind any time from "Cookie settings" at the bottom of the page.';
    const a = document.createElement('a'); a.href = '/privacy.html'; a.textContent = ' Privacy and cookies'; a.style.color = '#6ea8fe'; p.append(a);
    const mk = (txt, v) => { const b = document.createElement('button'); b.textContent = txt; b.style.cssText = 'padding:10px 16px;margin:0 8px 6px 0;border:1px solid #fff;border-radius:2px;font:600 13px Arial,sans-serif;cursor:pointer;background:transparent;color:#fff'; b.onclick = () => choose(v); return b; };
    t.append(p, mk('Accept analytics', 'analytics'), mk('Essential only', 'essential'));
    box.append(t); document.body.append(box);
  };
  addEventListener('hashchange', track);
  if (get('rt_consent')) track(); else window.rtConsent();
})();
