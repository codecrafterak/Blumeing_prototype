/* ====================================================
   BLUEMING APP PROTOTYPE - JavaScript Logic
   Author: Blueming Engineering Team
   Version: Alpha 0.1.0
   ==================================================== */

// ── STATE ──────────────────────────────────────────────
const state = {
  isRecording: false,
  recordingTimer: null,
  recordingSeconds: 0,
  currentTab: 'stream',
  waveAnimId: null,
  flashcardFlipped: false,
  focusAnimComplete: false,
};

// ── INIT ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateClock();
  setInterval(updateClock, 10000);
  drawWaveform();
});

function updateClock() {
  const el = document.getElementById('status-time');
  if (el) {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
}

// ── NAVIGATION ─────────────────────────────────────────
function showScreen(screenName) {
  document.getElementById('splash-screen').classList.remove('active');
  document.getElementById('splash-screen').classList.add('hidden');

  const shell = document.getElementById('app-shell');
  shell.classList.remove('hidden');
  shell.classList.add('active');

  // Start waveform after showing
  setTimeout(() => drawWaveform(), 100);
}

function switchTab(tabName) {
  // Update content
  document.querySelectorAll('.tab-content').forEach(el => {
    el.classList.add('hidden');
    el.classList.remove('active');
  });

  const target = document.getElementById(`tab-${tabName}`);
  if (target) {
    target.classList.remove('hidden');
    target.classList.add('active');
  }

  // Update nav
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const navBtn = document.getElementById(`nav-${tabName}`);
  if (navBtn) navBtn.classList.add('active');

  state.currentTab = tabName;

  // Tab-specific init
  if (tabName === 'insights' && !state.focusAnimComplete) {
    setTimeout(animateFocusRing, 300);
    setTimeout(drawAttentionChart, 400);
    state.focusAnimComplete = true;
  }
  if (tabName === 'stream') {
    setTimeout(() => drawWaveform(), 100);
  }
}

// ── RECORDING ──────────────────────────────────────────
function toggleRecording() {
  state.isRecording = !state.isRecording;
  const btn = document.getElementById('nav-record');
  const playIcon = document.getElementById('rec-icon-play');
  const stopIcon = document.getElementById('rec-icon-stop');
  const badge = document.querySelector('.session-badge');

  if (state.isRecording) {
    btn.classList.add('recording');
    playIcon.classList.add('hidden');
    stopIcon.classList.remove('hidden');
    badge.textContent = '● LIVE';
    badge.classList.add('live');
    startTimer();
    simulateLiveTranscript();
  } else {
    btn.classList.remove('recording');
    playIcon.classList.remove('hidden');
    stopIcon.classList.add('hidden');
    badge.textContent = '● PAUSED';
    badge.classList.remove('live');
    stopTimer();
  }
}

function startTimer() {
  state.recordingSeconds = 0;
  state.recordingTimer = setInterval(() => {
    state.recordingSeconds++;
    const m = String(Math.floor(state.recordingSeconds / 60)).padStart(2, '0');
    const s = String(state.recordingSeconds % 60).padStart(2, '0');
    const el = document.getElementById('rec-timer');
    if (el) el.textContent = `${m}:${s}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(state.recordingTimer);
}

// ── WAVEFORM ANIMATION ─────────────────────────────────
function drawWaveform() {
  const canvas = document.getElementById('waveform-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let offset = 0;

  function animate() {
    canvas.width = canvas.offsetWidth || 320;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, 'rgba(79,124,255,0.3)');
    grad.addColorStop(0.5, 'rgba(139,92,246,0.8)');
    grad.addColorStop(1, 'rgba(79,124,255,0.3)');

    ctx.beginPath();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';

    for (let x = 0; x < w; x++) {
      const t = (x + offset) / 30;
      const freq1 = Math.sin(t * 1.5) * 20;
      const freq2 = Math.sin(t * 2.8 + 1) * 12;
      const freq3 = Math.sin(t * 0.8 + 2) * 8;
      const amp = state.isRecording ? 1 : 0.3;
      const y = h / 2 + (freq1 + freq2 + freq3) * amp;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    offset += state.isRecording ? 2.5 : 0.8;
    state.waveAnimId = requestAnimationFrame(animate);
  }

  if (state.waveAnimId) cancelAnimationFrame(state.waveAnimId);
  animate();
}

// ── LIVE TRANSCRIPT SIMULATION ─────────────────────────
const transcriptLines = [
  { speaker: 'Speaker 1', text: 'We should also consider the battery optimization for the alpha prototype.' },
  { speaker: 'Speaker 2', text: 'Agreed — target is six hours of continuous recording on a single charge.' },
  { speaker: 'Speaker 1', text: 'The NLP team confirmed the Whisper model has 94% accuracy on lecture audio.' },
  { speaker: 'Speaker 2', text: 'Great. Let\'s set the cloud pipeline deadline for end of next sprint.' },
];
let transcriptIdx = 0;

function simulateLiveTranscript() {
  if (!state.isRecording) return;
  const container = document.getElementById('live-transcript');
  if (!container || transcriptIdx >= transcriptLines.length) return;

  const entry = transcriptLines[transcriptIdx++];
  const div = document.createElement('div');
  div.className = 'transcript-line appearing';
  div.innerHTML = `<span class="speaker-tag">${entry.speaker}</span><span class="transcript-text">${entry.text}</span>`;

  const cursor = container.querySelector('.transcript-cursor');
  container.insertBefore(div, cursor);
  container.scrollTop = container.scrollHeight;

  setTimeout(() => {
    if (state.isRecording) simulateLiveTranscript();
  }, 3500);
}

// ── ACTION ITEMS ───────────────────────────────────────
function completeAction(id) {
  const item = document.getElementById(id);
  if (item) {
    item.classList.add('completed');
    const btn = item.querySelector('.check-btn');
    if (btn) {
      btn.style.background = 'rgba(6,214,160,0.2)';
      btn.style.borderColor = 'var(--success)';
      btn.style.color = 'var(--success)';
    }
  }
}

// ── FOCUS RING ANIMATION ───────────────────────────────
function animateFocusRing() {
  // Add gradient definition
  const svg = document.querySelector('.focus-ring');
  if (!svg) return;

  let defs = svg.querySelector('defs');
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    grad.setAttribute('id', 'ring-gradient');
    grad.setAttribute('x1', '0%'); grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '100%'); grad.setAttribute('y2', '0%');
    const s1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', '#4f7cff');
    const s2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    s2.setAttribute('offset', '100%'); s2.setAttribute('stop-color', '#8b5cf6');
    grad.appendChild(s1); grad.appendChild(s2);
    defs.appendChild(grad);
    svg.insertBefore(defs, svg.firstChild);
  }

  const targetScore = 82;
  const circumference = 2 * Math.PI * 50; // r=50
  const targetOffset = circumference - (targetScore / 100) * circumference;

  const ring = document.getElementById('focus-ring-fill');
  const numEl = document.getElementById('focus-number');
  if (!ring || !numEl) return;

  ring.style.strokeDashoffset = targetOffset;

  let current = 0;
  const interval = setInterval(() => {
    current = Math.min(current + 2, targetScore);
    numEl.textContent = current;
    if (current >= targetScore) clearInterval(interval);
  }, 25);
}

// ── ATTENTION CHART ────────────────────────────────────
function drawAttentionChart() {
  const canvas = document.getElementById('attention-chart');
  if (!canvas) return;

  canvas.width = canvas.offsetWidth || 320;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  const labels = ['8AM', '9', '10', '11', '12', '1PM', '2', '3', '4', '5'];
  const data   = [55, 68, 88, 91, 72, 45, 62, 74, 68, 55];
  const maxVal = 100;
  const padL = 30, padR = 10, padT = 10, padB = 24;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  // Grid lines
  ctx.strokeStyle = 'rgba(99,130,255,0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padT + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + chartW, y);
    ctx.stroke();
  }

  // Area gradient fill
  const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
  areaGrad.addColorStop(0, 'rgba(79,124,255,0.3)');
  areaGrad.addColorStop(1, 'rgba(79,124,255,0)');

  // Points
  const points = data.map((v, i) => ({
    x: padL + (chartW / (data.length - 1)) * i,
    y: padT + chartH - (v / maxVal) * chartH,
  }));

  // Fill area
  ctx.beginPath();
  ctx.moveTo(points[0].x, padT + chartH);
  points.forEach(p => ctx.lineTo(p.x, p.y));
  ctx.lineTo(points[points.length - 1].x, padT + chartH);
  ctx.closePath();
  ctx.fillStyle = areaGrad;
  ctx.fill();

  // Line
  const lineGrad = ctx.createLinearGradient(0, 0, w, 0);
  lineGrad.addColorStop(0, '#4f7cff');
  lineGrad.addColorStop(1, '#8b5cf6');
  ctx.beginPath();
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.stroke();

  // Dots
  points.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#4f7cff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Labels
  ctx.fillStyle = 'rgba(138,153,200,0.6)';
  ctx.font = '9px Inter';
  ctx.textAlign = 'center';
  labels.forEach((l, i) => {
    ctx.fillText(l, points[i].x, h - 4);
  });
}

// ── FLASHCARD ──────────────────────────────────────────
function flipCard() {
  const card = document.getElementById('flashcard');
  if (card) {
    state.flashcardFlipped = !state.flashcardFlipped;
    card.classList.toggle('flipped', state.flashcardFlipped);
  }
}

function nextCard(event, result) {
  event.stopPropagation();
  const card = document.getElementById('flashcard');
  if (!card) return;

  card.style.opacity = '0';
  card.style.transform = result === 'remember' ? 'translateX(60px)' : 'translateX(-60px)';
  card.style.transition = 'all 0.3s ease';

  setTimeout(() => {
    state.flashcardFlipped = false;
    card.classList.remove('flipped');
    card.style.opacity = '1';
    card.style.transform = '';
    card.style.transition = '';
  }, 350);
}

// ── VAULT SEARCH / FILTER ─────────────────────────────
function filterVault(query) {
  const items = document.querySelectorAll('.vault-item');
  const q = query.toLowerCase();
  items.forEach(item => {
    const text = item.textContent.toLowerCase();
    item.style.display = text.includes(q) ? 'flex' : 'none';
  });
}

function setFilter(btn, type) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');

  const items = document.querySelectorAll('.vault-item');
  items.forEach(item => {
    if (type === 'all') {
      item.style.display = 'flex';
    } else {
      item.style.display = item.dataset.type === type ? 'flex' : 'none';
    }
  });
}

function openSession(id) {
  // In the real app this would navigate to a session detail page
  const titles = {
    'session-1': 'Q3 Product Roadmap Meeting',
    'session-2': 'ML Lecture: Transformer Architecture',
    'session-3': 'Investor Pitch Prep Session',
    'session-4': 'NLP Fundamentals — Lecture 4',
    'session-5': 'Brainstorming: App UX Directions',
  };
  alert(`Opening: ${titles[id] || id}\n\n[Alpha Prototype — Full session view coming in Phase 2]`);
}

// ── SETTINGS ──────────────────────────────────────────
function toggleSetting(el) {
  el.classList.toggle('active');
}

// ── WINDOW RESIZE ─────────────────────────────────────
window.addEventListener('resize', () => {
  if (state.currentTab === 'stream') drawWaveform();
  if (state.currentTab === 'insights') drawAttentionChart();
});
