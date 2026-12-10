import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { db, save, uid, logActivity } from './lib/store.js';
import { llmEnabled } from './lib/llm.js';
import { emailMode } from './lib/email.js';
import { setBroadcast, handleTranscript, handleCommand, resolveRecipients, firePending, cancelPending, buildReport } from './lib/meeting.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json({ limit: '2mb' })); // face descriptors are 128 floats
app.use(express.static(path.join(__dirname, 'public')));

// ---------- REST ----------
app.get('/api/state', (req, res) => {
  res.json({
    people: db.people.map(publicPerson),
    tasks: db.tasks,
    decisions: db.decisions,
    rejected: db.rejected,
    transcript: db.transcript.slice(-80),
    activity: db.activity.slice(-60),
    llm: llmEnabled ? 'llm' : 'heuristic',
    emailMode,
  });
});

app.post('/api/people', (req, res) => {
  const { name, role, email } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'name required' });
  const person = {
    id: uid('p'),
    name: name.trim(),
    role: (role || '').trim(),
    email: (email || '').trim(),
    verified: Boolean((email || '').trim()),
    descriptor: null,
    createdAt: Date.now(),
  };
  db.people.push(person);
  save();
  logActivity('person', `Attendee added: ${person.name}${person.role ? ` (${person.role})` : ''}`);
  broadcast({ type: 'people', people: db.people.map(publicPerson) });
  res.json(person);
});

app.patch('/api/people/:id', (req, res) => {
  const p = db.people.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'not found' });
  const { name, role, email, verified, descriptor } = req.body || {};
  if (name !== undefined) p.name = name;
  if (role !== undefined) p.role = role;
  if (email !== undefined) { p.email = email; if (email) p.verified = true; }
  if (verified !== undefined) p.verified = verified;
  if (descriptor !== undefined) p.descriptor = descriptor;
  save();
  broadcast({ type: 'people', people: db.people.map(publicPerson) });
  res.json(publicPerson(p));
});

app.delete('/api/people/:id', (req, res) => {
  const i = db.people.findIndex((x) => x.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'not found' });
  logActivity('person', `Removed: ${db.people[i].name}`);
  db.people.splice(i, 1);
  save();
  broadcast({ type: 'people', people: db.people.map(publicPerson) });
  res.json({ ok: true });
});

// Enroll a face: bind a descriptor (and optionally a live track id) to a person
app.post('/api/enroll', (req, res) => {
  const { personId, descriptor, trackId } = req.body || {};
  const p = db.people.find((x) => x.id === personId);
  if (!p) return res.status(404).json({ error: 'person not found' });
  p.descriptor = descriptor;
  save();
  if (trackId) broadcast({ type: 'enrolled', trackId, personId, name: p.name });
  logActivity('person', `Face enrolled for ${p.name}`);
  broadcast({ type: 'people', people: db.people.map(publicPerson) });
  res.json(publicPerson(p));
});

app.post('/api/transcript', async (req, res) => {
  const { text } = req.body || {};
  if (!text?.trim()) return res.status(400).json({ error: 'text required' });
  const out = await handleTranscript(text.trim());
  res.json(out);
});

app.post('/api/command', async (req, res) => {
  const { text } = req.body || {};
  if (!text?.trim()) return res.status(400).json({ error: 'text required' });
  const out = await handleCommand(text.trim());
  res.json(out);
});

app.post('/api/send/:id/cancel', (req, res) => {
  res.json({ ok: cancelPending(req.params.id) });
});

app.post('/api/send/:id/send', (req, res) => {
  firePending(req.params.id); // don't await; WS events report result
  res.json({ ok: true });
});

app.post('/api/meeting/end', (req, res) => {
  const report = buildReport();
  broadcast({ type: 'report', report });
  logActivity('report', 'End-of-meeting report generated');
  res.json(report);
});

// ---------- WS ----------
const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const wsClients = new Set();

function broadcast(msg) {
  const data = JSON.stringify(msg);
  for (const c of wsClients) {
    if (c.readyState === 1) c.send(data);
  }
}
setBroadcast(broadcast);

wss.on('connection', (ws) => {
  wsClients.add(ws);
  ws.on('close', () => wsClients.delete(ws));
});

// Descriptors (128 floats) are sent along so the browser can match locally.
function publicPerson(p) {
  return { ...p, hasFace: Boolean(p.descriptor) };
}

server.listen(PORT, () => {
  console.log(`\n  NOVA is running →  http://localhost:${PORT}\n`);
  console.log(`  Extraction: ${llmEnabled ? 'hosted LLM' : 'heuristic engine (add GROQ_API_KEY for LLM)'}`);
  console.log(`  Email:      ${emailMode === 'smtp' ? 'SMTP configured' : 'mock mode (set SMTP_* env vars to send real email)'}\n`);
});
