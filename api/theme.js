/* THE RANJAN TIMES: seasonal decorations + Easter eggs.
   Diwali/Holi dates move every year, so update MOV below once a year. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TRI = 'linear-gradient(90deg,#ff9933 33%,#ffffff 33% 66%,#138808 66%)';
  const HOLI = ['#ff1493', '#00bfff', '#ffd700', '#7fff00', '#ff4500', '#9b30ff'];
  const PARTY = ['#e63946', '#f4a261', '#2a9d8f', '#457b9d', '#ffd166', '#9b5de5'];
  const yr = new Date(Date.now() + 3 * 864e5).getFullYear();
  const OCC = {
    christmas: { text: '🎄 Merry Christmas from THE RANJAN TIMES! 🎅', bg: 'linear-gradient(90deg,#b3001b,#0b6e4f)', fg: '#fff', bar: 'linear-gradient(90deg,#b3001b,#ffd700,#0b6e4f)', fx: 'snow', pal: ['#ffffff'] },
    diwali: { text: '🪔 Happy Diwali! May your days be bright. 🪔', bg: 'linear-gradient(90deg,#ff7b00,#ffb300,#ff7b00)', fg: '#3b1d00', bar: 'linear-gradient(90deg,#ff7b00,#ffd700,#c01c28)', fx: 'sparkle', pal: ['#ffd700', '#ffb347', '#ff8c00', '#fff3b0', '#ff4d6d'] },
    holi: { text: '🎨 Happy Holi! Have a colourful day! 🎨', bg: 'linear-gradient(90deg,#ff1493,#ffb703,#00bfff,#7fff00,#9b30ff)', fg: '#111', bar: 'linear-gradient(90deg,#ff1493,#ffb703,#00bfff,#7fff00,#9b30ff)', fx: 'confetti', pal: HOLI, splash: true },
    newyear: { text: '🎆 Happy New Year ' + yr + '! 🎆', bg: 'linear-gradient(90deg,#14233a,#7b2cbf)', fg: '#ffd166', bar: 'linear-gradient(90deg,#7b2cbf,#ffd700,#4cc9f0)', fx: 'confetti', pal: ['#ffd700', '#ffffff', '#ff4d6d', '#4cc9f0'] },
    republic: { text: '🇮🇳 Happy Republic Day! 🇮🇳', bg: TRI, fg: '#222', bar: TRI, fx: 'confetti', pal: ['#ff9933', '#138808', '#000080'] },
    independence: { text: '🇮🇳 Happy Independence Day! 🇮🇳', bg: TRI, fg: '#222', bar: TRI, fx: 'confetti', pal: ['#ff9933', '#138808', '#000080'] }
  };

  // DETECT-START
  const MOV = {
    diwali: { d: ['2026-11-08', '2027-10-29', '2028-10-17', '2029-11-05'], b: 3, a: 2 },
    holi: { d: ['2027-03-22', '2028-03-11', '2029-03-01'], b: 2, a: 2 }
  };
  const FIX = [['christmas', 12, 25, 5, 1], ['newyear', 1, 1, 3, 1], ['republic', 1, 26, 2, 0], ['independence', 8, 15, 2, 0]];
  function detect(now) {
    const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const hit = (d, b, a) => { const x = Math.round((t - d) / 864e5); return x >= -b && x <= a; };
    for (const k in MOV) { const o = MOV[k]; for (const s of o.d) { const p = s.split('-').map(Number); if (hit(new Date(p[0], p[1] - 1, p[2]), o.b, o.a)) return k; } }
    for (const f of FIX) for (let y = t.getFullYear() - 1; y <= t.getFullYear() + 1; y++) if (hit(new Date(y, f[1] - 1, f[2]), f[3], f[4])) return f[0];
    return null;
  }
  // DETECT-END

  // ---- falling snow / confetti / firework sparkles ----
  function run(kind, pal) {
    if (reduce) return null;
    const c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';
    document.body.append(c);
    const g = c.getContext('2d'); let W = 0, H = 0, on = true, last = 0, ps = [];
    const fit = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; fit(); addEventListener('resize', fit);
    const pick = () => pal[Math.floor(Math.random() * pal.length)];
    const fall = (top) => ({ t: 'f', x: Math.random() * W, y: top ? -12 : Math.random() * H, s: 2 + Math.random() * 4, vx: (Math.random() - .5) * (kind === 'snow' ? .7 : 1.4), vy: (kind === 'snow' ? .5 : .9) + Math.random() * 1.4, a: Math.random() * 6, va: (Math.random() - .5) * .2, col: pick(), ph: Math.random() * 6 });
    const burst = (x, y, n, r) => { for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n, v = 1.5 + Math.random() * 2.5; ps.push({ t: 'b', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, r: r || 2, col: pick() }); } };
    if (kind !== 'sparkle') for (let i = 0; i < (kind === 'snow' ? 80 : 60); i++) ps.push(fall(false));
    function frame(ts) {
      if (!on) { c.remove(); removeEventListener('resize', fit); return; }
      if (!document.hidden) {
        g.clearRect(0, 0, W, H);
        if (kind === 'sparkle' && ts - last > 1100) { last = ts; burst(W * (.1 + Math.random() * .8), H * (.1 + Math.random() * .45), 28); }
        ps.forEach((p) => {
          if (p.t === 'f') {
            p.y += p.vy; p.x += p.vx + Math.sin(p.ph += .02) * .4; p.a += p.va;
            if (p.y > H + 12) Object.assign(p, fall(true));
            g.globalAlpha = .9; g.fillStyle = p.col;
            if (kind === 'snow') { g.beginPath(); g.arc(p.x, p.y, p.s * .6, 0, 7); g.fill(); }
            else { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); g.restore(); }
          } else {
            p.vy += .04; p.x += p.vx; p.y += p.vy; p.life -= .012;
            g.globalAlpha = Math.max(p.life, 0); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
          }
        });
        ps = ps.filter((p) => p.t === 'f' || p.life > 0); g.globalAlpha = 1;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { burst, stop() { on = false; } };
  }
  const temp = (kind, pal, ms) => { const f = run(kind, pal); if (f) setTimeout(f.stop, ms); return f; };
  window.rtParty = () => temp('confetti', PARTY, 5000);

  function toast(t) {
    const d = document.createElement('div'); d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;bottom:130px;transform:translateX(-50%);background:#121212;color:#fff;padding:10px 16px;border-radius:20px;font:600 14px Arial,sans-serif;z-index:300;box-shadow:0 4px 14px rgba(0,0,0,.35);max-width:90vw;text-align:center';
    document.body.append(d); setTimeout(() => d.remove(), 3800);
  }

  // ---- occasion decorations ----
  function apply(k) {
    const o = OCC[k]; window.RT_OCC = k; document.documentElement.dataset.occasion = k;
    const st = document.createElement('style'); st.textContent = 'body::before{background:' + o.bar + '!important}'; document.head.append(st);
    let hidden = false; try { hidden = sessionStorage.getItem('rt_occ_hide') === '1'; } catch {}
    if (!hidden) {
      const b = document.createElement('div'); b.id = 'rt-occ';
      b.style.cssText = 'background:' + o.bg + ';color:' + o.fg + ';text-align:center;padding:8px 36px;font:700 14px Arial,sans-serif;position:relative';
      b.textContent = o.text;
      const x = document.createElement('button'); x.textContent = '×'; x.setAttribute('aria-label', 'Hide banner');
      x.style.cssText = 'position:absolute;right:8px;top:2px;background:none;border:0;color:inherit;font-size:20px;cursor:pointer';
      x.onclick = () => { b.remove(); try { sessionStorage.setItem('rt_occ_hide', '1'); } catch {} };
      b.append(x); document.body.insertBefore(b, document.body.firstChild);
    }
    const fx = run(o.fx, o.pal);
    if (fx && o.splash) addEventListener('pointerdown', (e) => { if (!e.target.closest('a,button,input,textarea,select,label')) fx.burst(e.clientX, e.clientY, 26, 5); });
  }
  const q = new URLSearchParams(location.search).get('occasion'); // preview: ?occasion=diwali  (or none)
  const k = q ? (OCC[q] ? q : null) : detect(new Date());
  if (k) apply(k);

  // ---- Easter eggs ----
  const FACTS = ['Fun fact: "news" is not North-East-West-South. It is simply the plural of "new".', 'Fun fact: the first printed newspapers appeared in Europe in the early 1600s.', 'Beep boop! Our robot reads every headline twice. 🤖'];
  const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kb = [], buf = '';
  addEventListener('keydown', (e) => {
    const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    kb.push(e.key.length === 1 ? e.key.toLowerCase() : e.key); kb = kb.slice(-10);
    if (kb.length === 10 && KON.every((x, i) => kb[i] === x)) { temp('confetti', PARTY, 7000); toast('🕹️ Konami code! You found the secret press room.'); window.rtRobot && rtRobot.dance(); }
    if (e.key.length !== 1) return;
    buf = (buf + e.key.toLowerCase()).slice(-8);
    if (buf.endsWith('snow')) { temp('snow', ['#fff'], 9000); toast('❄️ Let it snow!'); }
    else if (buf.endsWith('holi')) { temp('confetti', HOLI, 9000); toast('🎨 Holi hai!'); }
    else if (buf.endsWith('diya')) { temp('sparkle', OCC.diwali.pal, 9000); toast('🪔 Shubh Deepavali!'); }
    else if (buf.endsWith('party')) { temp('confetti', PARTY, 9000); toast('🎉 Party time!'); }
    else if (buf.endsWith('robot')) { window.rtRobot && (rtRobot.dance(), rtRobot.say('Beep boop! 🤖 You found me!')); }
  });
  const home = location.pathname === '/' || location.pathname === '/index.html';
  const h1a = document.querySelector('.mast h1 a');
  if (h1a && home) { // tap the masthead 5 times
    let n = 0, tm;
    h1a.addEventListener('click', (e) => {
      e.preventDefault(); if (location.hash) location.hash = ''; scrollTo(0, 0);
      n++; clearTimeout(tm); tm = setTimeout(() => { n = 0; }, 1500);
      if (n >= 5) { n = 0; h1a.classList.add('rt-shimmer'); temp('confetti', PARTY, 3500); toast('📰 Extra! Extra! Read all about it!'); setTimeout(() => h1a.classList.remove('rt-shimmer'), 4000); }
    });
  }
  const dt = document.getElementById('date');
  if (dt) { let n = 0, tm; dt.addEventListener('click', () => { n++; clearTimeout(tm); tm = setTimeout(() => { n = 0; }, 2000); if (n >= 7) { n = 0; toast(FACTS[Math.floor(Math.random() * FACTS.length)]); } }); }
  const sh = document.createElement('style');
  sh.textContent = '.rt-shimmer{background:linear-gradient(90deg,#c01c28,#e66100,#26a269,#1a5fb4,#7b2cbf,#c01c28);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;animation:rtsh 1.5s linear infinite}@keyframes rtsh{to{background-position:300% 0}}';
  document.head.append(sh);
  try { console.log('%cTHE RANJAN TIMES', 'font:700 22px Georgia;color:#1a5fb4', '\nCurious? Try typing: snow, holi, diya, party, robot. Or the Konami code. 🤖'); } catch {}
})();
