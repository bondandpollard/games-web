(function () {
  'use strict';
  const G = window.Greeter, $ = id => document.getElementById(id);
  const screen = $('screen'), input = $('reply');
  let state = G.create();
  function line(text, type = 'machine-reply') {
    const p = document.createElement('p'); p.className = type; p.textContent = text; screen.append(p);
    // Bound the visual transcript while keeping the remembered people intact.
    while (screen.childElementCount > 300) screen.firstElementChild.remove();
    screen.scrollTop = screen.scrollHeight;
  }
  function update() { $('memory').textContent = `${state.people.length} / ${G.LIMIT} remembered`; $('prompt').textContent = G.prompts[state.phase]; }
  function start() { state = G.create(); screen.replaceChildren(); line('BBC BASIC · GREETER', 'system'); line(G.greeting); update(); input.value = ''; }
  $('form').addEventListener('submit', event => {
    event.preventDefault(); const reply = input.value.trim(); const result = G.advance(state, reply);
    if (!result.accepted) return;
    line(reply, 'human'); state = result.state; result.lines.forEach(text => line(text)); update(); input.value = ''; input.focus();
  });
  $('reset').addEventListener('click', () => { if (state.people.length && !window.confirm('Forget everyone and start again?')) return; start(); input.focus(); });
  const full = $('full'), machine = document.querySelector('.machine');
  if (!machine.requestFullscreen || !document.fullscreenEnabled) full.hidden = true;
  full.addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await machine.requestFullscreen(); } catch { /* Browser may disallow fullscreen. */ } });
  document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
  start();
})();
