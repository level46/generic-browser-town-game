// Plays a task by itself in the open page, to see that every one can be finished: paste into the console or load it, then
//   await autoplay('schule')     role: 0 customer, 1 at the till. It jumps to places, but takes, carries, counts and answers like a player.
window.autoplay = async (id, { role = 0, limit = 50 } = {}) => {
  const G = window.game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), log = [], q = (s, e = document) => [...e.querySelectorAll(s)], t0 = performance.now(); let last = '', done = null, tries = 0;
  document.querySelector('#hud').hidden || G.menu(); G.settings.quest = id; G.menu(); document.querySelector('#start').click();
  const put = (x, y, z) => { const b = G.players[0].body; Object.assign(b, { x, y, z, vx: 0, vy: 0, vz: 0 }); }, cents = (t) => Math.round(parseFloat(t.replace(/[^\d.,]/g, '').replace(',', '.')) * 100);
  while (performance.now() - t0 < limit * 1000) {
    await wait(40); const card = document.querySelector('#card'), p = G.players[0]; const goal = document.querySelector('#goal').textContent; if (goal && goal !== last) log.push((last = goal));
    if (!card.hidden) {
      if (card.querySelector('.stars')) { done = q('.on', card).length; card.querySelector('#ok').click(); break; }
      if (card.querySelector('.coins')) { let need = cents(card.querySelector('.sum b').textContent); for (const b of q('[data-c]', card)) while (need >= +b.dataset.c) { b.click(); need -= +b.dataset.c; } card.querySelector('#ok').click(); continue; }
      if (G.ui.key) { for (const k of [...G.ui.key]) card.querySelector(k).click(); continue; }
      const things = q('.things button:not(:disabled)', card); if (things.length) { things[0].click(); continue; }
      const a = q('.answers button', card); if (/Wer möchtest du sein|Who would you like to be/.test(card.textContent)) a[role].click(); else if (a.length) a[Math.floor(Math.random() * a.length)].click(); if (++tries > 400) break; continue;
    }
    if (p.load) { const s = G.job.spots.find((v) => (p.load.bin ? v.id === p.load.bin : !(v.one && v.full))); put(s.x, G.town.height(s.x, s.z + 1.1), s.z + 1.1); await wait(60); G.input.p[0].act = true; continue; }
    if (G.job) { const it = G.job.items.find((v) => !v.done); if (it) { put(it.x, it.y + .1, it.z); await wait(60); G.input.p[0].act = true; } continue; }
    if (G.wanted?.size) { const r = G.rack.find((v) => G.wanted.has(v.g.id)); put(r.x, r.g.high ? .85 : 0, r.z + .95); await wait(20); if (r.g.high) put(r.x, 1.9, r.z); G.input.p[0].act = true; continue; }
    if (G.hunt) { const s = G.picks.find((v) => v.need); if (s) put(s.x, s.y - .8, s.z); continue; }
    if (G.bellsUp) { const l = G.bellsUp[G.next]; if (l) put(l.x, l.y - 1.4, l.z); continue; }
    if (G.goal) put(G.goal.x, G.goal.x > 4000 ? 0 : G.town.height(G.goal.x, G.goal.z), G.goal.z);
  }
  return { id, role, stars: done, seconds: Math.round((performance.now() - t0) / 1000), log };
};
