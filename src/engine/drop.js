// A wave ends after four correct catches. Positions are fractions of the field,
// so rotating a phone changes the travel distance without moving a target offscreen.
export function startDrop(theme, audio, recordPops, leave) {
  const panel = document.querySelector('#drop');
  const field = panel.querySelector('.drop-field');
  const result = panel.querySelector('.drop-result');
  const targetImage = panel.querySelector('.target-image');
  const targetLabel = panel.querySelector('.target-label');
  const mix = list => list[Math.floor(Math.random() * list.length)];
  const pieces = new Map();
  const bestKey = 'pop-therapy:drop-best';
  let score, lives, wave, catches, target, elapsed, clock, frame, running;
  let best = 0;
  try { best = Number(localStorage.getItem(bestKey)) || 0; } catch {}
  function drawStats() {
    panel.querySelector('.drop-stats').textContent = 'Wave ' + wave + ' · ' + score + ' pts · ' + lives + ' lives';
    targetLabel.textContent = 'Catch ' + (target.label || target.id) + ' · ' + catches + '/4';
    targetImage.src = target.asset;
  }
  function clear() {
    pieces.clear();
    field.replaceChildren();
  }
  function chooseTarget() {
    target = mix(theme.items.filter(item => item !== target));
    catches = 0;
    elapsed = 0;
    clear();
    spawn(true);
    drawStats();
  }
  function spawn(forceTarget) {
    const match = forceTarget || Math.random() < .52;
    const item = match ? target : mix(theme.items.filter(other => other !== target));
    const button = document.createElement('button');
    button.className = 'falling';
    button.setAttribute('aria-label', item.label || item.id);
    button.style.left = (12 + Math.random() * 76) + '%';
    const img = new Image();
    img.alt = '';
    img.src = item.asset;
    button.append(img);
    const piece = {item, y: 0};
    pieces.set(button, piece);
    field.append(button);
    button.onclick = () => {
      if (!running || !pieces.delete(button)) return;
      button.remove();
      audio.unlock();
      if (!match) return loseLife('Wrong item');
      score += 100 * wave;
      catches++;
      recordPops();
      audio.play(item.sound);
      if (catches === 4) {
        wave++;
        panel.querySelector('.drop-feedback').textContent = 'Wave ' + wave + ' — new target!';
        chooseTarget();
      } else drawStats();
    };
  }
  function loseLife(reason) {
    lives--;
    panel.querySelector('.drop-feedback').textContent = reason;
    drawStats();
    if (lives) return;
    running = false;
    clear();
    best = Math.max(best, score);
    try { localStorage.setItem(bestKey, String(best)); } catch {}
    result.querySelector('p').textContent = score + ' points · Wave ' + wave + ' · Best ' + best;
    result.hidden = false;
    result.querySelector('button').focus();
  }
  function step(now) {
    if (!running) return;
    const dt = Math.min(50, now - clock);
    clock = now;
    if (!document.hidden) {
      elapsed += dt;
      if (elapsed >= Math.max(410, 900 - wave * 45)) {
        elapsed = 0;
        spawn(![...pieces.values()].some(p => p.item === target));
      }
      for (const [button, piece] of pieces) {
        piece.y += dt / Math.max(1700, 4250 - wave * 205);
        button.style.top = (piece.y * 100) + '%';
        if (piece.y >= 1) {
          pieces.delete(button);
          button.remove();
          if (piece.item === target) loseLife('Target got away');
        }
      }
    }
    if (running) frame = requestAnimationFrame(step);
  }
  function begin() {
    cancelAnimationFrame(frame);
    score = 0; lives = 3; wave = 1; running = true; clock = performance.now();
    result.hidden = true;
    panel.querySelector('.drop-feedback').textContent = 'Let everything else fall.';
    chooseTarget();
    frame = requestAnimationFrame(step);
  }
  panel.hidden = false;
  field.style.backgroundImage = 'linear-gradient(#07192b22,#07192b33), url("' + theme.background + '")';
  panel.querySelector('.drop-menu').onclick = () => {
    running = false;
    cancelAnimationFrame(frame);
    clear();
    panel.hidden = true;
    leave();
  };
  panel.querySelector('.drop-retry').onclick = begin;
  begin();
}
