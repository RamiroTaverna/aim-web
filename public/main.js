const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const accEl = document.getElementById('accuracy');
const timeEl = document.getElementById('time');
const startBtn = document.getElementById('startBtn');

const overlay = document.getElementById('overlay');
const finalScoreEl = document.getElementById('finalScore');
const finalAccEl = document.getElementById('finalAcc');
const nameInput = document.getElementById('nameInput');
const saveBtn = document.getElementById('saveBtn');
const retryBtn = document.getElementById('retryBtn');
const leaderboardEl = document.getElementById('leaderboard');

let W = 0, H = 0;
let running = false;
let countingDown = false;
let startTime = 0;
let roundSeconds = 30;
let score = 0;
let clicks = 0;
let hits = 0;

const target = { x: 0, y: 0, r: 28, vx: 0, vy: 0 };

function resize() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * devicePixelRatio);
  canvas.height = Math.floor(rect.height * devicePixelRatio);
  W = canvas.width;
  H = canvas.height;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

window.addEventListener('resize', resize);
resize();

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function spawnTarget() {
  const margin = 40;
  target.r = Math.round(rand(18, 34));
  target.x = Math.round(rand(margin, canvas.clientWidth - margin));
  target.y = Math.round(rand(margin, canvas.clientHeight - margin));
  // velocidad inicial aleatoria (en píxeles por frame)
  target.vx = rand(-1.2, 1.2);
  target.vy = rand(-1.2, 1.2);
}

function drawHUD(rem) {
  ctx.save();
  const barW = Math.min(canvas.clientWidth - 24, 600);
  const x = (canvas.clientWidth - barW) / 2, y = 12;
  ctx.fillStyle = '#0c1420';
  ctx.fillRect(x, y, barW, 10);
  ctx.fillStyle = '#31c3ff';
  ctx.fillRect(x, y, barW * (rem / roundSeconds), 10);
  ctx.restore();
}

function drawTarget() {
  ctx.save();
  ctx.shadowColor = 'rgba(49,195,255,.35)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(49,195,255,.18)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#31c3ff';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(target.x, target.y, Math.max(2, target.r * 0.35), 0, Math.PI * 2);
  ctx.fillStyle = '#31c3ff';
  ctx.fill();
  ctx.restore();
}

// actualizar posición del círculo
function updateTarget() {
  target.x += target.vx * 2.2; // factor velocidad general
  target.y += target.vy * 2.2;

  // rebote contra los bordes del canvas
  const margin = target.r + 5;
  if (target.x <= margin || target.x >= canvas.clientWidth - margin) target.vx *= -1;
  if (target.y <= margin || target.y >= canvas.clientHeight - margin) target.vy *= -1;
}

function drawCountdown(text) {
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  ctx.save();
  ctx.font = 'bold 120px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#31c3ff';
  ctx.shadowColor = 'rgba(49,195,255,.6)';
  ctx.shadowBlur = 20;
  ctx.fillText(text, canvas.clientWidth / 2, canvas.clientHeight / 2);
  ctx.restore();
}

function update() {
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  if (!running) return;

  updateTarget();
  const elapsed = (performance.now() - startTime) / 1000;
  const remaining = Math.max(0, roundSeconds - elapsed);
  drawHUD(remaining);
  drawTarget();

  scoreEl.textContent = String(score);
  const acc = clicks > 0 ? (hits / clicks * 100) : 100;
  accEl.textContent = `${acc.toFixed(0)}%`;
  timeEl.textContent = remaining.toFixed(1);

  if (remaining <= 0) {
    endRound();
  } else {
    requestAnimationFrame(update);
  }
}

canvas.addEventListener('mousedown', (e) => {
  if (!running || countingDown) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  clicks++;
  const dx = x - target.x, dy = y - target.y;
  const hit = Math.hypot(dx, dy) <= target.r;
  if (hit) {
    hits++;
    score++;
    spawnTarget();
  }
});

async function startRound() {
  countingDown = true;
  score = 0;
  clicks = 0;
  hits = 0;
  startBtn.classList.add('active');
  
  // Countdown: 3, 2, 1, ¡Ya!
  const countdownSequence = ['3', '2', '1', '¡Ya!'];
  for (const text of countdownSequence) {
    drawCountdown(text);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  countingDown = false;
  running = true;
  startTime = performance.now();
  spawnTarget();
  update();
}

function endRound() {
  running = false;
  startBtn.classList.remove('active');
  const acc = clicks > 0 ? (hits / clicks * 100) : 100;
  finalScoreEl.textContent = String(score);
  finalAccEl.textContent = `${acc.toFixed(0)}%`;
  overlay.classList.remove('hidden');
  loadLeaderboard();
}

startBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  startRound();
});

retryBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  startRound();
});

async function loadLeaderboard() {
  leaderboardEl.innerHTML = '<li>Cargando...</li>';
  try {
    const r = await fetch('/api/leaderboard');
    const data = await r.json();
    const top = data.slice(0, 10);
    leaderboardEl.innerHTML = '';
    for (const item of top) {
      const li = document.createElement('li');
      li.textContent = `${item.name} — ${item.score} pts · ${Math.round(item.accuracy)}%`;
      leaderboardEl.appendChild(li);
    }
  } catch (e) {
    leaderboardEl.innerHTML = '<li>No se pudo cargar.</li>';
  }
}

saveBtn.addEventListener('click', async () => {
  const name = (nameInput.value || 'Player').trim();
  const acc = clicks > 0 ? (hits / clicks * 100) : 100;
  try {
    await fetch('/api/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        score,
        accuracy: acc,
        timestamp: new Date().toISOString()
      })
    });
    await loadLeaderboard();
    saveBtn.disabled = true;
    saveBtn.textContent = 'Guardado ✓';
    setTimeout(() => {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Guardar score';
    }, 1500);
  } catch (e) {
    alert('No se pudo guardar el score');
  }
});

// primer render
ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
