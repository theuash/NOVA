/* NOVA dashboard client */
const $ = (s) => document.querySelector(s);

const state = {
  people: [],
  tracks: new Map(),      // trackId -> {id, box, desc, misses, personId, state, label}
  nextTrackId: 1,
  selectedTrack: null,
  started: false,
  pendingTimer: null,
};

let ws;
function connectWS() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    switch (m.type) {
      case 'activity': addActivity(m.activity); break;
      case 'task': addTask(m.task); break;
      case 'decision': addTranscriptTag(m.decision.text, 'decision'); break;
      case 'rejected': addTranscriptTag(m.rejected.text, 'rejected'); break;
      case 'people': state.people = m.people.map(cacheDesc); renderPeople(); break;
      case 'preview': showPreview(m.pending); break;
      case 'pending_cleared': hidePreview(m.id); break;
      case 'sent': hidePreview(); addActivity({ kind: 'email', text: `Sent: “${m.mail.subject}” → ${m.mail.recipients.join(', ')}${m.mail.mock ? ' (mock)' : ''}` }); break;
      case 'report': showReport(m.report); break;
    }
  };
}

// ---------- boot ----------
function cacheDesc(p) {
  p.descriptorCache = p.descriptor || null;
  return p;
}

async function boot() {
  connectWS();
  const res = await fetch('/api/state');
  const s = await res.json();
  state.people = s.people.map(cacheDesc);
  $('#engineTag').textContent =
    (s.llm === 'llm' ? 'LLM mode' : 'heuristic mode') + ' · ' +
    (s.emailMode === 'smtp' ? 'real email' : 'mock email');
  renderPeople();
  renderTasks(s.tasks);
  for (const a of s.activity.slice(-40)) addActivity(a);
  for (const t of s.transcript) addTranscriptLine(t.text, null, false);
}

// ---------- start meeting ----------
$('#startBtn').addEventListener('click', startMeeting);

async function startMeeting() {
  if (state.started) return;
  state.started = true;
  $('#videoStart').style.display = 'none';
  $('#statusDot').classList.add('on');

  // Camera
  const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio: false });
  $('#video').srcObject = stream;

  // Face models
  $('#roomHint').textContent = 'loading face models…';
  await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
  await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
  await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
  $('#roomHint').textContent = 'watching';

  startFaceLoop();
  startSpeech();
}

// ---------- face recognition ----------
const DET_OPTS = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, score: 0.4 });
const MATCH = 0.6;   // loose: distance below this = recognized
const MAYBE = 0.7;   // below this = uncertain

function startFaceLoop() {
  const video = $('#video');
  const canvas = $('#overlay');

  async function loop() {
    if (video.readyState >= 2) {
      const dets = await faceapi
        .detectAllFaces(video, DET_OPTS)
        .withFaceLandmarks()
        .withFaceDescriptors();

      const vw = video.videoWidth, vh = video.videoHeight;
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      const sx = cw / vw, sy = ch / vh;

      // match detections to tracks
      for (const d of dets) {
        const box = d.detection.box;
        const scaled = { x: box.x * sx, y: box.y * sy, w: box.width * sx, h: box.height * sy };
        let best = null, bestDist = Infinity;
        for (const t of state.tracks.values()) {
          if (t.misses > 4) continue;
          const dist = iou(scaled, t.box) > 0.2 ? 0 : euclid(d.descriptor, t.desc);
          const cx = scaled.x + scaled.w / 2, cy = scaled.y + scaled.h / 2;
          const inside = cx > t.box.x && cx < t.box.x + t.box.w && cy > t.box.y && cy < t.box.y + t.box.h;
          const score = inside ? dist * 0.5 : dist; // spatial continuity helps
          if (score < bestDist) { bestDist = score; best = t; }
        }
        if (best && bestDist < 0.5) {
          // update running-average descriptor
          best.desc = best.desc.map((v, i) => v * 0.8 + d.descriptor[i] * 0.2);
          best.box = smoothBox(best.box, scaled);
          best.misses = 0;
        } else {
          const t = {
            id: state.nextTrackId++,
            box: scaled,
            desc: Array.from(d.descriptor),
            misses: 0, personId: null, state: 'unknown', label: 'Unknown',
          };
          state.tracks.set(t.id, t);
        }
      }
      for (const t of state.tracks.values()) if (!dets.some((d) => {
        const box = d.detection.box;
        const cx = (box.x + box.width / 2) * sx, cy = (box.y + box.height / 2) * sy;
        return cx > t.box.x && cx < t.box.x + t.box.w && cy > t.box.y && cy < t.box.y + t.box.h;
      })) t.misses++;
      for (const [id, t] of state.tracks) if (t.misses > 10) state.tracks.delete(id);

      // recognize against directory
      for (const t of state.tracks.values()) {
        if (t.personId) continue;
        let bestP = null, bestD = Infinity;
        for (const p of state.people) {
          if (!p.hasFace) continue;
          const dist = euclid(t.desc, p.descriptorCache);
          if (dist < bestD) { bestD = dist; bestP = p; }
        }
        if (bestP && bestD < MATCH) {
          t.personId = bestP.id; t.state = 'recognized'; t.label = bestP.name;
        } else if (bestP && bestD < MAYBE) {
          t.state = 'uncertain'; t.label = `${bestP.name}?`;
        } else {
          t.state = 'unknown'; t.label = 'Unknown';
        }
      }
      // verified people with an email stay green; unknown stays red
      for (const t of state.tracks.values()) {
        const p = state.people.find((x) => x.id === t.personId);
        t.state = p ? (p.verified ? 'recognized' : 'unverified') : t.state;
      }

      drawOverlay(canvas, cw, ch);
    }
    requestAnimationFrame(() => setTimeout(loop, 120)); // ~8 fps, keeps CPU light
  }
  loop();

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let hit = null;
    for (const t of state.tracks.values()) {
      if (x > t.box.x && x < t.box.x + t.box.w && y > t.box.y && y < t.box.y + t.box.h) hit = t;
    }
    state.selectedTrack = hit ? hit.id : null;
    renderPeople();
  });
}

function drawOverlay(canvas, w, h) {
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  for (const t of state.tracks.values()) {
    const sel = t.id === state.selectedTrack;
    const color = t.state === 'recognized' ? '#30d158' : t.state === 'uncertain' || t.state === 'unverified' ? '#ffd60a' : '#ff453a';
    ctx.strokeStyle = color;
    ctx.lineWidth = sel ? 3.5 : 2.5;
    const r = 12, { x, y, w: bw, h: bh } = t.box;
    roundRect(ctx, x, y, bw, bh, r);
    ctx.stroke();
    // label
    ctx.font = '600 13px system-ui';
    const label = t.label;
    const tw = ctx.measureText(label).width + 14;
    ctx.fillStyle = color;
    roundRect(ctx, x, y - 22, Math.max(tw, 40), 20, 8);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.fillText(label, x + 7, y - 8);
    if (sel) {
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      roundRect(ctx, x - 4, y - 4, bw + 8, bh + 8, r + 4);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
const iou = (a, b) => {
  const x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  return inter / (a.w * a.h + b.w * b.h - inter || 1);
};
const euclid = (a, b) => {
  if (!b) return Infinity;
  let s = 0;
  for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; }
  return Math.sqrt(s);
};
const smoothBox = (oldB, newB) => ({
  x: oldB.x * 0.6 + newB.x * 0.4,
  y: oldB.y * 0.6 + newB.y * 0.4,
  w: oldB.w * 0.6 + newB.w * 0.4,
  h: oldB.h * 0.6 + newB.h * 0.4,
});

// ---------- speech ----------
function startSpeech() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    $('#micChip').textContent = 'no speech API — use the text box';
    return;
  }
  const rec = new SR();
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = 'en-US';
  let interimEl = null;

  rec.onstart = () => { $('#micChip').textContent = 'listening'; $('#micChip').classList.add('on'); };
  rec.onresult = (e) => {
    let interim = '', final = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) final += e.results[i][0].transcript;
      else interim += e.results[i][0].transcript;
    }
    if (interim) {
      if (!interimEl) { interimEl = document.createElement('p'); interimEl.className = 'interim'; $('#transcript').appendChild(interimEl); }
      interimEl.textContent = interim;
    }
    if (final) {
      interimEl?.remove(); interimEl = null;
      submitLine(final.trim());
    }
  };
  rec.onerror = (e) => { if (e.error === 'not-allowed') $('#micChip').textContent = 'mic blocked'; };
  rec.onend = () => { try { rec.start(); } catch {} }; // auto-restart
  rec.start();
}

async function submitLine(text) {
  addTranscriptLine(text, null, true);
  const isCmd = /(?:hey\s+)?nova/i.test(text);
  const res = await fetch('/api/transcript', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  const out = await res.json();
  // tag the line we just added
  const tags = [];
  if (out.is_command && out.action) tags.push('command');
  if (out.decisions?.length) tags.push('decision');
  if (out.rejected?.length) tags.push('rejected');
  if (out.tasks?.length) tags.push('task');
  addTranscriptLine(text, tags, false);
}

// ---------- transcript render ----------
function addTranscriptLine(text, tags, interim) {
  const box = $('#transcript');
  if (!interim) box.querySelector('.hint')?.remove();
  const p = document.createElement('p');
  if (interim) p.className = 'interim';
  for (const tag of tags || []) {
    const s = document.createElement('span');
    s.className = `tag ${tag}`;
    s.textContent = { decision: 'DECISION', rejected: 'REJECTED', task: 'TASK', command: 'COMMAND' }[tag];
    p.appendChild(s);
  }
  p.appendChild(document.createTextNode(text));
  box.appendChild(p);
  box.scrollTop = box.scrollHeight;
  while (box.children.length > 120) box.firstChild.remove();
}
function addTranscriptTag(text, tag) {
  // annotate the most recent matching line, or add its own line
  const lines = [...$('#transcript').children];
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].textContent.includes(text.slice(0, 30))) {
      if (!lines[i].querySelector(`.${tag}`)) {
        const s = document.createElement('span');
        s.className = `tag ${tag}`;
        s.textContent = { decision: 'DECISION', rejected: 'REJECTED', task: 'TASK' }[tag];
        lines[i].prepend(s);
      }
      return;
    }
  }
  addTranscriptLine(text, [tag], false);
}

// ---------- board ----------
function renderTasks(tasks) {
  const list = $('#taskList');
  list.innerHTML = '';
  if (!tasks.length) { list.innerHTML = '<li class="hint">Tasks appear here automatically.</li>'; return; }
  for (const t of [...tasks].reverse()) list.appendChild(taskEl(t));
  $('#taskCount').textContent = `${tasks.length} task${tasks.length === 1 ? '' : 's'}`;
}
function taskEl(t) {
  const li = document.createElement('li');
  li.className = 'task-card';
  li.innerHTML = `<div class="t-title"></div><div class="t-meta"></div>`;
  li.querySelector('.t-title').textContent = t.title;
  const bits = [t.status.toUpperCase(), t.owner ? `owner: ${t.owner}` : null, t.deadline ? `by ${t.deadline}` : null].filter(Boolean);
  li.querySelector('.t-meta').textContent = bits.join(' · ');
  return li;
}
function addTask(t) {
  const list = $('#taskList');
  const hint = list.querySelector('.hint');
  hint?.remove();
  list.prepend(taskEl(t));
  const n = list.querySelectorAll('.task-card').length;
  $('#taskCount').textContent = `${n} task${n === 1 ? '' : 's'}`;
}

// ---------- activity ----------
const KIND_LABEL = { decision: 'decision', rejected: 'rejected', task: 'task', email: 'email', command: 'command', person: 'people', error: 'error', needs_info: 'needs info', needs_approval: 'hold on', report: 'report' };
function addActivity(a) {
  const list = $('#activityList');
  const hint = list.querySelector('.hint');
  hint?.remove();
  const li = document.createElement('li');
  const k = document.createElement('span');
  k.className = `a-kind ${a.kind}`;
  k.textContent = KIND_LABEL[a.kind] || a.kind;
  const t = document.createElement('span');
  t.textContent = a.text;
  li.append(k, t);
  list.prepend(li);
  while (list.children.length > 60) list.lastChild.remove();
}

// ---------- people panel ----------
function renderPeople() {
  const list = $('#peopleList');
  list.innerHTML = '';
  if (!state.people.length) { list.innerHTML = '<li class="hint">Add people — emails make them ready to receive.</li>'; return; }
  for (const p of state.people) list.appendChild(personEl(p));
  $('#selHint').textContent = state.selectedTrack ? 'face selected — pick a person to bind' : '';
}
function personEl(p) {
  const li = document.createElement('li');
  li.className = 'person';
  const st = document.createElement('span');
  st.className = `p-status ${p.email ? (p.verified ? 'ready' : 'unverified') : 'needs'}`;
  const name = document.createElement('span');
  name.className = 'p-name'; name.textContent = p.name;
  const role = document.createElement('span');
  role.className = 'p-role'; role.textContent = p.role || '';
  const email = document.createElement('span');
  email.className = 'p-email';
  const inp = document.createElement('input');
  inp.type = 'email'; inp.placeholder = 'add email…'; inp.value = p.email || '';
  inp.addEventListener('change', async () => {
    await fetch(`/api/people/${p.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: inp.value.trim() }),
    });
  });
  email.appendChild(inp);

  const bindBtn = document.createElement('button');
  bindBtn.className = 'btn small';
  bindBtn.textContent = p.hasFace ? 're-bind face' : 'bind face';
  bindBtn.addEventListener('click', async () => {
    const track = state.tracks.get(state.selectedTrack);
    if (!track) { alert('Click a face in the video first, then bind.'); return; }
    await fetch('/api/enroll', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ personId: p.id, descriptor: track.desc, trackId: track.id }),
    });
    p.descriptorCache = track.desc; p.hasFace = true;
    for (const t of state.tracks.values()) if (t.id === track.id) { t.personId = p.id; t.label = p.name; t.state = 'recognized'; }
    state.selectedTrack = null;
    renderPeople();
  });

  const del = document.createElement('button');
  del.className = 'btn small danger'; del.textContent = '✕';
  del.addEventListener('click', () => fetch(`/api/people/${p.id}`, { method: 'DELETE' }));

  li.append(st, name, role, email, bindBtn, del);
  return li;
}

$('#addPersonForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = { name: $('#inpName').value, role: $('#inpRole').value, email: $('#inpEmail').value };
  if (!body.name.trim()) return;
  const res = await fetch('/api/people', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const p = await res.json();
  state.people.push(p);
  renderPeople();
  $('#addPersonForm').reset();
  $('#inpName').focus();
});

// ---------- typed input ----------
$('#typeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = $('#typeInput').value.trim();
  if (!text) return;
  $('#typeInput').value = '';
  submitLine(text);
});

// ---------- email preview ----------
function showPreview(pending) {
  $('#previewCmd').textContent = `From: “${pending.command}”`;
  $('#previewBody').textContent = `${pending.subject}\n\n${pending.body}`;
  const list = $('#recipList');
  list.innerHTML = '';
  for (const r of pending.recipients) {
    const li = document.createElement('li');
    const st = document.createElement('span');
    st.className = `p-status ${r.email ? (r.state === 'ready' ? 'ready' : 'unverified') : 'needs'}`;
    li.appendChild(st);
    li.appendChild(Object.assign(document.createElement('span'), { textContent: r.name + (r.role ? ` · ${r.role}` : '') }));
    li.appendChild(Object.assign(document.createElement('span'), { className: `recip-state ${r.state}`, textContent: { ready: 'ready', unverified: 'unverified', needs_info: 'needs email' }[r.state] }));
    li.appendChild(Object.assign(document.createElement('span'), { className: 'hint', textContent: r.how }));
    list.appendChild(li);
  }
  $('#previewScrim').classList.remove('hidden');
  // countdown
  clearInterval(state.pendingTimer);
  const total = 8;
  $('#countdown').textContent = total;
  let left = total;
  state.pendingTimer = setInterval(() => {
    left--;
    $('#countdown').textContent = Math.max(0, left);
    if (left <= 0) clearInterval(state.pendingTimer);
  }, 1000);
}
function hidePreview() {
  $('#previewScrim').classList.add('hidden');
  clearInterval(state.pendingTimer);
}
$('#cancelSendBtn').addEventListener('click', () => {
  const id = currentPendingId();
  if (id) fetch(`/api/send/${id}/cancel`, { method: 'POST' });
  hidePreview();
});
$('#sendNowBtn').addEventListener('click', () => {
  const id = currentPendingId();
  if (id) fetch(`/api/send/${id}/send`, { method: 'POST' });
  hidePreview();
});
function currentPendingId() { return $('#previewScrim').dataset.pendingId || ''; }
// stash id when preview arrives
const _showPreview = showPreview;
showPreview = function (pending) { $('#previewScrim').dataset.pendingId = pending.id; _showPreview(pending); };

// ---------- report ----------
function showReport(report) {
  const fill = (el, items, empty) => {
    el.innerHTML = '';
    if (!items.length) el.innerHTML = `<li class="hint">${empty}</li>`;
    for (const it of items) el.appendChild(Object.assign(document.createElement('li'), { textContent: it }));
  };
  fill($('#doList'), report.do, 'Nothing decided yet.');
  fill($('#dontList'), report.dont, 'Nothing rejected.');
  $('#reportSummary').textContent = report.summary;
  $('#reportScrim').classList.remove('hidden');
}
$('#closeReportBtn').addEventListener('click', () => $('#reportScrim').classList.add('hidden'));
$('#endMeetingBtn').addEventListener('click', async () => {
  const r = await fetch('/api/meeting/end', { method: 'POST' });
  showReport(await r.json());
});

boot();
