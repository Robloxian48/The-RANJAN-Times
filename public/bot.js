(function () {
  const css = `
#rtb-btn{position:fixed;right:16px;bottom:16px;z-index:150;background:#1a5fb4;color:#fff;border:0;border-radius:24px;padding:12px 16px;font:700 14px Arial,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)}
#rtb-panel{position:fixed;right:16px;bottom:16px;z-index:151;width:min(360px,calc(100vw - 24px));height:min(480px,75vh);display:none;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#121212);border:1px solid var(--ink,#121212);border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:14px/1.4 Arial,sans-serif;overflow:hidden}
#rtb-panel header{background:#1a5fb4;color:#fff;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;font-weight:700}
#rtb-panel header button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}
#rtb-note{padding:6px 12px;font-size:12px;color:var(--mut,#5a5a5a);border-bottom:1px solid var(--rule,#d9d6cf)}
#rtb-log{flex:1;overflow:auto;padding:10px 12px}
.rtb-m{margin:0 0 8px;padding:8px 10px;border-radius:8px;max-width:88%;white-space:pre-wrap;word-wrap:break-word}
.rtb-u{background:#1a5fb4;color:#fff;margin-left:auto}.rtb-a{background:var(--soft,#f7f5f0);border:1px solid var(--rule,#d9d6cf)}
#rtb-form{display:flex;gap:6px;padding:8px;border-top:1px solid var(--rule,#d9d6cf)}
#rtb-in{flex:1;margin:0;padding:9px;border:1px solid var(--rule,#d9d6cf);background:var(--bg,#fff);color:var(--ink,#121212);font:14px Arial,sans-serif;border-radius:4px}
#rtb-send{background:#1a5fb4;color:#fff;border:0;border-radius:4px;padding:0 14px;font-weight:700;cursor:pointer}
#rtb-send[disabled]{opacity:.6}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const h = (t, id, x) => { const e = document.createElement(t); if (id) e.id = id; if (x != null) e.textContent = x; return e; };

  const btn = h('button', 'rtb-btn', '💬 Ask the Times AI');
  const panel = h('div', 'rtb-panel');
  const head = h('header'); head.append(h('span', null, 'Ask the Times AI'));
  const close = h('button', null, '×'); close.setAttribute('aria-label', 'Close'); head.append(close);
  const note = h('div', 'rtb-note', 'AI helper. It answers from our published stories and can make mistakes.');
  const log = h('div', 'rtb-log');
  const form = h('form', 'rtb-form'); const input = h('input', 'rtb-in'); input.placeholder = 'Ask about a story…'; input.maxLength = 500; input.autocomplete = 'off';
  const send = h('button', 'rtb-send', 'Send'); send.type = 'submit'; form.append(input, send);
  panel.append(head, note, log, form); document.body.append(btn, panel);

  let hist = [], busy = false, started = false;
  const bubble = (cls, text) => { const d = h('div', null, text); d.className = 'rtb-m ' + cls; log.append(d); log.scrollTop = log.scrollHeight; return d; };

  async function start() {
    if (started) return; started = true;
    let me = {}; try { me = await (await fetch('/api/auth?action=me')).json(); } catch {}
    if (!me.username) {
      const d = bubble('rtb-a', 'Please log in to chat with the Times AI. ');
      const a = document.createElement('a'); a.href = '/login.html'; a.textContent = 'Log in'; a.style.color = '#1a5fb4'; d.append(a);
      input.disabled = true; send.disabled = true; return;
    }
    bubble('rtb-a', 'Hi! Ask me about any story on the site, or for a simple explanation of something in the news.');
  }
  btn.onclick = () => { btn.style.display = 'none'; panel.style.display = 'flex'; start(); input.focus(); };
  close.onclick = () => { panel.style.display = 'none'; btn.style.display = 'block'; };

  form.onsubmit = async (e) => {
    e.preventDefault();
    const q = input.value.trim(); if (!q || busy) return;
    busy = true; send.disabled = true; input.value = '';
    bubble('rtb-u', q); hist.push({ role: 'user', content: q });
    const wait = bubble('rtb-a', 'Thinking…');
    try {
      const m = /^#(\d+)$/.exec(location.hash);
      const r = await fetch('/api/bot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist, articleId: m ? Number(m[1]) : 0 }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { wait.textContent = j.reply; hist.push({ role: 'assistant', content: j.reply }); }
      else { wait.textContent = j.error || 'Something went wrong.'; hist.pop(); }
    } catch { wait.textContent = 'Could not reach the assistant. Please try again.'; hist.pop(); }
    busy = false; send.disabled = false; log.scrollTop = log.scrollHeight; input.focus();
  };
})();
