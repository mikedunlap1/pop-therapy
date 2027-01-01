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
  let previewMs = 0, perfect = true;
  const card = panel.querySelector('.wave-card');
  let decoysLeft = 1, lastLane = -1;
  const poopies = theme.items.find(item => item.id === 'poop');
  let openingGoal, openingDecoy;
  let best = 0;
  try { best = Number(localStorage.getItem(bestKey)) || 0; } catch {}
  function drawStats() {
    panel.querySelector('.drop-stats').textContent = 'Wave ' + wave + ' · ' + score + ' pts · ' + lives + ' lives';
    targetLabel.textContent = 'Catch ' + (target.label || target.id) + ' · ' + catches + '/4';

  }
  function clear() {
    pieces.clear();
    field.replaceChildren();
  }
  function chooseTarget() {
    if (poopies && wave === openingGoal) {
      target = poopies;
    } else {
      target = mix(theme.items.filter(item => item !== target && !(item === poopies && wave < openingGoal)));
    }
    catches = 0;
    elapsed = 0;
    clear();
    perfect = true;
    decoysLeft = 1;
    previewMs = 1200;
    targetImage.src = target.asset;
    card.querySelector('small').textContent = 'WAVE ' + wave;
    card.querySelector('img').src = target.asset;
    card.querySelector('strong').textContent = 'Catch ' + (target.label || target.id);
    card.hidden = false;
    drawStats();
  }
  function spawn() {
    const match = decoysLeft === 0;
    if (match) decoysLeft = 1 + Math.floor(Math.random() * 3);
    else decoysLeft--;
    const featuredDecoy = !match && openingDecoy && target !== poopies;
    const item = match ? target : featuredDecoy ? poopies : mix(theme.items.filter(other => other !== target));
    openingDecoy = false;
    const button = document.createElement('button');
    button.className = 'falling';
    button.setAttribute('aria-label', item.label || item.id);
    const lane = mix([0,1,2,3].filter(value => value !== lastLane));
    lastLane = lane;
    button.style.left = (13 + lane * 24 + Math.random() * 2) + '%';
    const img = new Image();
    img.alt = '';
    img.src = item.asset;
    button.append(img);
    const piece = {item, y: 0};
    pieces.set(button, piece);
    field.append(button);
    const catchPiece = () => {
      if (!running || !pieces.delete(button)) return;
      button.remove();
      audio.unlock();
      audio.play(item.sound);
      if (!match) return loseLife('Wrong item');
      score += 100 * wave;
      catches++;
      recordPops();
      panel.querySelector('.drop-feedback').textContent = '+' + 100 * wave + ' · ' + catches + '/4';
      if (catches === 4) {
        if (perfect) { score += 200 * wave; lives = Math.min(3, lives + 1); }
        audio.play('wave');
        wave++;
        panel.querySelector('.drop-feedback').textContent = perfect ? 'Perfect wave! +' + 200 * (wave - 1) : 'Wave cleared!';
        chooseTarget();
      } else drawStats();
    };
    button.onpointerdown = event => {
      if (event.button !== 0) return;
      event.preventDefault();
      catchPiece();
    };
    button.onclick = event => { if (event.detail === 0) catchPiece(); };
  }
  function loseLife(reason) {
    perfect = false;
    audio.play('miss');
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
    if (!document.hidden && previewMs > 0) {
      previewMs -= dt;
      if (previewMs <= 0) {
        card.hidden = true;
        spawn();
      }
    } else if (!document.hidden) {
      elapsed += dt;
      if (elapsed >= Math.max(340, 650 - wave * 35)) {
        elapsed = 0;
        spawn();
      }
      for (const [button, piece] of pieces) {
        piece.y += dt / Math.max(1550, 3430 - wave * 170);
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
    target = null;
    openingGoal = poopies ? 1 + Math.floor(Math.random() * 3) : 0;
    openingDecoy = Boolean(poopies);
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
    card.hidden = true;
    panel.hidden = true;
    leave();
  };
  panel.querySelector('.drop-retry').onclick = begin;
  begin();
}
