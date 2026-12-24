(function () {
  const occ = window.RT_OCC || null;
  const SCARF = '<rect x="34" y="72" width="52" height="4" fill="#ff9933"/><rect x="34" y="76" width="52" height="4" fill="#fff" stroke="#ccc" stroke-width=".5"/><rect x="34" y="80" width="52" height="4" fill="#138808"/>';
  const ACC = {
    christmas: { noAnt: 1, svg: '<path d="M30 28 Q34 -4 66 -6 Q86 -6 92 8 Q92 20 90 28 Z" fill="#d62828" stroke="#7a1010" stroke-width="2"/><rect x="26" y="24" width="68" height="10" rx="5" fill="#fff" stroke="#ddd"/><circle cx="92" cy="6" r="6.5" fill="#fff" stroke="#ddd"/>' },
    diwali: { noAnt: 1, svg: '<path d="M42 16 Q60 34 78 16 Z" fill="#b5651d" stroke="#6b3a0f" stroke-width="2"/><path class="rb-flame" d="M60 -6 Q52 6 60 16 Q68 6 60 -6 Z" fill="#ff9f1c"/>' },
    holi: { svg: '<circle cx="40" cy="62" r="7" fill="#ff1493" opacity=".75"/><circle cx="82" cy="34" r="8" fill="#ffd166" opacity=".85"/><circle cx="60" cy="26" r="5" fill="#7fff00" opacity=".8"/><circle cx="48" cy="104" r="9" fill="#00bfff" opacity=".75"/><circle cx="72" cy="112" r="6" fill="#9b30ff" opacity=".75"/>' },
    newyear: { noAnt: 1, svg: '<path d="M44 26 L60 -12 L76 26 Z" fill="#7b2cbf" stroke="#4a1a78" stroke-width="2"/><circle cx="60" cy="-13" r="5" fill="#ffd166"/><path d="M50 14 L70 14" stroke="#ffd166" stroke-width="3"/><path d="M54 4 L66 4" stroke="#ffd166" stroke-width="3"/>' },
    republic: { svg: SCARF }, independence: { svg: SCARF }
  };
  const GREET = { christmas: 'Merry Christmas! 🎄 ', diwali: 'Happy Diwali! 🪔 ', holi: 'Happy Holi! 🎨 ', newyear: 'Happy New Year! 🎆 ', republic: 'Happy Republic Day! 🇮🇳 ', independence: 'Happy Independence Day! 🇮🇳 ' };
  const JOKES = ['Why did the robot go on vacation? It needed to recharge!', "What's a robot's favourite snack? Microchips!", 'Why was the newspaper so cold? It was full of drafts!', 'Why do robots never panic? They have nerves of steel!'];

  function robot() {
    const a = ACC[occ] || { svg: '', noAnt: 0 };
    return '<svg class="rb-svg" viewBox="-4 -16 128 176" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g class="rb-hover">' +
      '<g' + (a.noAnt ? ' style="display:none"' : '') + '><line x1="60" y1="22" x2="60" y2="8" stroke="#2b3a4a" stroke-width="3"/><circle class="rb-led" cx="60" cy="6" r="5" fill="#ff5d5d"/></g>' +
      '<rect x="26" y="22" width="68" height="52" rx="14" fill="#dfe7f1" stroke="#2b3a4a" stroke-width="3"/>' +
      '<rect x="16" y="38" width="8" height="18" rx="3" fill="#2b3a4a"/><rect x="96" y="38" width="8" height="18" rx="3" fill="#2b3a4a"/>' +
      '<rect x="34" y="31" width="52" height="34" rx="9" fill="#14233a"/>' +
      '<g class="rb-eyes"><ellipse cx="48" cy="46" rx="7" ry="8" fill="#e6f6ff"/><ellipse cx="72" cy="46" rx="7" ry="8" fill="#e6f6ff"/><circle class="rb-p" cx="48" cy="47" r="3.5" fill="#14233a"/><circle class="rb-p" cx="72" cy="47" r="3.5" fill="#14233a"/></g>' +
      '<path d="M50 58 Q60 65 70 58" stroke="#6ee7ff" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<rect x="38" y="78" width="44" height="40" rx="10" fill="#1a5fb4" stroke="#2b3a4a" stroke-width="3"/>' +
      '<rect x="48" y="88" width="24" height="14" rx="3" fill="#ffd166"/><text x="60" y="99" text-anchor="middle" font-size="9" font-weight="700" font-family="Arial" fill="#14233a">RT</text>' +
      '<circle cx="54" cy="110" r="2.5" fill="#6ee7ff"/><circle cx="66" cy="110" r="2.5" fill="#ff5d5d"/>' +
      '<rect x="24" y="82" width="12" height="28" rx="6" fill="#dfe7f1" stroke="#2b3a4a" stroke-width="3"/>' +
      '<g class="rb-wave"><rect x="84" y="82" width="12" height="28" rx="6" fill="#dfe7f1" stroke="#2b3a4a" stroke-width="3"/></g>' +
      '<rect x="44" y="120" width="12" height="12" rx="3" fill="#2b3a4a"/><rect x="64" y="120" width="12" height="12" rx="3" fill="#2b3a4a"/>' +
      a.svg + '</g><ellipse cx="60" cy="150" rx="24" ry="5" fill="rgba(0,0,0,.18)"/></svg>';
  }

  const css = `
#rtb-btn{position:fixed;right:10px;bottom:8px;z-index:150;width:78px;height:106px;background:none;border:0;padding:0;cursor:pointer}
.rb-svg{width:100%;height:100%;overflow:visible;transform-origin:50% 90%}
.rb-hover{animation:rbfloat 3s ease-in-out infinite}
.rb-wave{transform-box:fill-box;transform-origin:50% 8%;animation:rbwave 5s ease-in-out infinite}
.rb-eyes{transform-box:fill-box;transform-origin:50% 50%;animation:rbblink 5s infinite}
.rb-led{animation:rbled 1.6s ease-in-out infinite}.rb-flame{transform-box:fill-box;transform-origin:50% 100%;animation:rbflame .6s ease-in-out infinite}
.rb-p{transition:transform .08s}
.rb-dance .rb-svg{animation:rbdance .8s ease-in-out 4}
.rb-static *{animation:none!important}
@keyframes rbfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes rbwave{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-55deg)}80%{transform:rotate(-20deg)}90%{transform:rotate(-55deg)}}
@keyframes rbblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes rbled{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes rbflame{0%,100%{transform:scale(1)}50%{transform:scale(1.15,.9)}}
@keyframes rbdance{0%,100%{transform:rotate(0)}20%{transform:rotate(-12deg) translateY(-8px)}40%{transform:rotate(12deg)}60%{transform:rotate(-12deg) translateY(-8px)}80%{transform:rotate(12deg)}}
.rtb-tip{position:absolute;right:70px;top:6px;background:var(--bg,#fff);color:var(--ink,#121212);border:1px solid var(--ink,#121212);border-radius:12px;padding:6px 10px;font:600 12px Arial,sans-serif;white-space:nowrap;opacity:0;transition:opacity .25s;pointer-events:none}
.rtb-tip.show,#rtb-btn:hover .rtb-tip{opacity:1}
#rtb-panel{position:fixed;right:16px;bottom:16px;z-index:151;width:min(360px,calc(100vw - 24px));height:min(480px,75vh);display:none;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#121212);border:1px solid var(--ink,#121212);border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:14px/1.4 Arial,sans-serif;overflow:hidden}
#rtb-panel header{background:#1a5fb4;color:#fff;padding:6px 12px;display:flex;justify-content:space-between;align-items:center;font-weight:700;gap:8px}
#rtb-panel header .rb-av{width:34px;height:44px;flex:none}
#rtb-panel header button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer}
#rtb-note{padding:6px 12px;font-size:12px;color:var(--mut,#5a5a5a);border-bottom:1px solid var(--rule,#d9d6cf)}
#rtb-log{flex:1;overflow:auto;padding:10px 12px}
.rtb-m{margin:0 0 8px;padding:8px 10px;border-radius:8px;max-width:88%;white-space:pre-wrap;word-wrap:break-word}
.rtb-u{background:#1a5fb4;color:#fff;margin-left:auto}.rtb-a{background:var(--soft,#f7f5f0);border:1px solid var(--rule,#d9d6cf)}
#rtb-form{display:flex;gap:6px;padding:8px;border-top:1px solid var(--rule,#d9d6cf)}
#rtb-in{flex:1;margin:0;padding:9px;border:1px solid var(--rule,#d9d6cf);background:var(--bg,#fff);color:var(--ink,#121212);font:14px Arial,sans-serif;border-radius:4px}
#rtb-send{background:#1a5fb4;color:#fff;border:0;border-radius:4px;padding:0 14px;font-weight:700;cursor:pointer}
#rtb-send[disabled]{opacity:.6}
@media(prefers-reduced-motion:reduce){#rtb-btn *,#rtb-panel *{animation:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const h = (t, id, x) => { const e = document.createElement(t); if (id) e.id = id; if (x != null) e.textContent = x; return e; };

  const btn = h('button', 'rtb-btn'); btn.setAttribute('aria-label', 'Open Ask the Times AI chat');
  btn.innerHTML = robot() + '<span class="rtb-tip" id="rtb-tip"></span>';
  const tip = btn.querySelector('#rtb-tip');
  const panel = h('div', 'rtb-panel');
  const head = h('header'); const av = h('span'); av.className = 'rb-av rb-static'; av.innerHTML = robot();
  const title = h('span', null, 'Ask the Times AI'); title.style.flex = '1';
  const close = h('button', null, '×'); close.setAttribute('aria-label', 'Close'); head.append(av, title, close);
  const note = h('div', 'rtb-note', 'AI helper. It answers from our published stories and can make mistakes. Try /joke or /dance.');
  const log = h('div', 'rtb-log');
  const form = h('form', 'rtb-form'); const input = h('input', 'rtb-in'); input.placeholder = 'Ask about a story…'; input.maxLength = 500; input.autocomplete = 'off';
  const send = h('button', 'rtb-send', 'Send'); send.type = 'submit'; form.append(input, send);
  panel.append(head, note, log, form); document.body.append(btn, panel);

  let hist = [], busy = false, started = false, tt;
  const bubble = (cls, text) => { const d = h('div', null, text); d.className = 'rtb-m ' + cls; log.append(d); log.scrollTop = log.scrollHeight; return d; };
  const isOpen = () => panel.style.display === 'flex';

  window.rtRobot = {
    dance() { [btn, av].forEach((n) => { n.classList.add('rb-dance'); setTimeout(() => n.classList.remove('rb-dance'), 3300); }); },
    say(t, ms) { if (isOpen()) bubble('rtb-a', t); else { tip.textContent = t; tip.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => tip.classList.remove('show'), ms || 4500); } }
  };

  async function start() {
    if (started) return; started = true;
    let me = {}; try { me = await (await fetch('/api/auth?action=me')).json(); } catch {}
    if (!me.username) {
      const d = bubble('rtb-a', 'Please log in to chat with the Times AI. ');
      const a = document.createElement('a'); a.href = '/login.html'; a.textContent = 'Log in'; a.style.color = '#1a5fb4'; d.append(a);
      input.disabled = true; send.disabled = true; return;
    }
    bubble('rtb-a', (GREET[occ] || 'Hi! ') + 'Ask me about any story on the site, or for a simple explanation of something in the news.');
  }
  let lp = false, lpt;
  btn.addEventListener('pointerdown', () => { lpt = setTimeout(() => { lp = true; rtRobot.dance(); rtRobot.say('Whee! 💃'); }, 700); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, () => clearTimeout(lpt)));
  btn.onclick = () => { if (lp) { lp = false; return; } btn.style.display = 'none'; panel.style.display = 'flex'; start(); input.focus(); };
  close.onclick = () => { panel.style.display = 'none'; btn.style.display = 'block'; };
  btn.addEventListener('pointerenter', () => { tip.textContent = 'Ask me about the news!'; });
  try { if (!sessionStorage.getItem('rt_tip')) { sessionStorage.setItem('rt_tip', '1'); setTimeout(() => rtRobot.say('Hi! Ask me about the news! 🤖', 6000), 1500); } } catch {}
  addEventListener('pointermove', (e) => {
    if (btn.style.display === 'none') return;
    const r = btn.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height * .3;
    const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 200)) * 2.5, dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 200)) * 2;
    btn.querySelectorAll('.rb-p').forEach((p) => { p.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; });
  });

  form.onsubmit = async (e) => {
    e.preventDefault();
    const q = input.value.trim(); if (!q || busy) return;
    input.value = '';
    if (q === '/dance') { bubble('rtb-u', q); rtRobot.dance(); window.rtParty && rtParty(); bubble('rtb-a', '💃🤖 Beep boop beep!'); return; }
    if (q === '/joke') { bubble('rtb-u', q); bubble('rtb-a', JOKES[Math.floor(Math.random() * JOKES.length)]); return; }
    if (q === '/help') { bubble('rtb-u', q); bubble('rtb-a', 'Ask me about any story, or try /joke and /dance. I answer from the stories published on this site.'); return; }
    busy = true; send.disabled = true;
    bubble('rtb-u', q); hist.push({ role: 'user', content: q });
    const wait = bubble('rtb-a', 'Thinking…');
    try {
      const m = /^#(\d+)$/.exec(location.hash);
      const r = await fetch('/api/bot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist, articleId: m ? Number(m[1]) : 0 }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        wait.textContent = j.reply; hist.push({ role: 'assistant', content: j.reply });
        (j.sources || []).forEach((s) => { const a = document.createElement('a'); a.href = '#' + s.id; a.textContent = 'Read: ' + s.title; a.style.cssText = 'display:block;margin-top:6px;color:inherit;font-weight:700;text-decoration:underline'; a.onclick = () => { close.onclick(); }; wait.append(a); });
      }
      else { wait.textContent = j.error || 'Something went wrong.'; hist.pop(); }
    } catch { wait.textContent = 'Could not reach the assistant. Please try again.'; hist.pop(); }
    busy = false; send.disabled = false; log.scrollTop = log.scrollHeight; input.focus();
  };
})();
