// Meeting pipeline: transcript -> extraction -> board updates; commands -> recipients -> preview -> send.
import { db, save, uid, logActivity } from './store.js';
import { extract, llmEnabled } from './llm.js';
import { sendEmail, emailMode } from './email.js';

let broadcast = () => {};
export function setBroadcast(fn) { broadcast = fn; }

function push(kind, text) {
  const a = logActivity(kind, text);
  broadcast({ type: 'activity', activity: a });
  return a;
}

// --- Passive extraction ----------------------------------------------------
export async function handleTranscript(text) {
  const t = { id: uid('tr'), text, ts: Date.now() };
  db.transcript.push(t);
  if (db.transcript.length > 500) db.transcript.splice(0, db.transcript.length - 500);
  save();
  broadcast({ type: 'transcript', transcript: t });

  const out = await extract(text);

  // Wake word detected in a normal transcript chunk → switch to command mode.
  if (out.is_command && out.action) {
    await handleCommand(text);
    return out;
  }

  for (const d of out.decisions || []) {
    const rec = { id: uid('dec'), text: d, ts: Date.now() };
    db.decisions.push(rec);
    broadcast({ type: 'decision', decision: rec });
    push('decision', `Decision: ${d}`);
  }
  for (const r of out.rejected || []) {
    const rec = { id: uid('rej'), text: r, ts: Date.now() };
    db.rejected.push(rec);
    broadcast({ type: 'rejected', rejected: rec });
    push('rejected', `Rejected: ${r}`);
  }
  for (const task of out.tasks || []) {
    const rec = {
      id: uid('task'),
      title: task.title,
      owner: task.owner || null,
      deadline: task.deadline || null,
      status: 'todo',
      ts: Date.now(),
    };
    db.tasks.push(rec);
    broadcast({ type: 'task', task: rec });
    push('task', `Task created: "${rec.title}"${rec.owner ? ` → ${rec.owner}` : ''}${rec.deadline ? ` by ${rec.deadline}` : ''}`);
  }
  save();
  return out;
}

// --- Recipient resolution ---------------------------------------------------
export function resolveRecipients(targets) {
  const results = [];
  const seen = new Set();
  const add = (person, how) => {
    if (!person || seen.has(person.id)) return;
    seen.add(person.id);
    results.push({
      id: person.id,
      name: person.name,
      role: person.role || '',
      email: person.email || '',
      state: person.email ? (person.verified ? 'ready' : 'unverified') : 'needs_info',
      how,
    });
  };

  for (const t of targets) {
    if (/everyone|room|all/i.test(t)) {
      for (const p of db.people) add(p, 'in directory');
      continue;
    }
    const byName = db.people.find((p) => p.name.toLowerCase().includes(t.toLowerCase()));
    if (byName) { add(byName, 'matched by name'); continue; }
    const byRole = db.people.find((p) => (p.role || '').toLowerCase().includes(t.toLowerCase()));
    if (byRole) { add(byRole, `role: ${t}`); continue; }
    results.push({ id: null, name: t, role: t, email: '', state: 'needs_info', how: 'unknown person' });
  }
  return results;
}

// --- Command flow ------------------------------------------------------------
export async function handleCommand(text) {
  push('command', `Command heard: "${text}"`);
  const out = await extract(text);

  if (!out.is_command || !out.action) {
    // Wake word but nothing understood — ask for approval rather than guess.
    push('needs_approval', `I heard a command but I'm not sure what to do. Try: "Nova, send the summary to everyone in the room".`);
    return { ok: false, reason: 'unknown_command' };
  }

  if (out.action === 'add_followup') {
    const task = out.tasks?.[0];
    const rec = { id: uid('task'), title: task?.title || text, owner: task?.owner || null, deadline: task?.deadline || null, status: 'todo', ts: Date.now() };
    db.tasks.push(rec); save();
    broadcast({ type: 'task', task: rec });
    push('task', `Follow-up added: "${rec.title}"`);
    return { ok: true, action: 'followup' };
  }

  // send_summary (default action)
  const targets = out.targets?.length ? out.targets : ['everyone'];
  const recipients = resolveRecipients(targets);
  const content = buildSummaryEmail();
  const pending = {
    id: uid('mail'),
    subject: content.subject,
    body: content.body,
    recipients,
    createdAt: Date.now(),
    expiresAt: Date.now() + 8000,
    command: text,
  };
  db.pending.push(pending); save();
  broadcast({ type: 'preview', pending });
  push('email', `Preview ready — ${recipients.filter((r) => r.email).length} with email, ${recipients.filter((r) => !r.email).length} need info`);

  setTimeout(() => {
    const still = db.pending.find((p) => p.id === pending.id);
    if (still) firePending(still.id);
  }, 8000);

  return { ok: true, action: 'send_summary', pendingId: pending.id };
}

function buildSummaryEmail() {
  const lines = [];
  lines.push('Here is the summary of today\'s meeting.', '');
  if (db.decisions.length) {
    lines.push('DECISIONS');
    for (const d of db.decisions) lines.push(`- ${d.text}`);
    lines.push('');
  }
  if (db.tasks.length) {
    lines.push('ACTION ITEMS');
    for (const t of db.tasks) lines.push(`- ${t.title}${t.owner ? ` (owner: ${t.owner})` : ''}${t.deadline ? ` — by ${t.deadline}` : ''}`);
    lines.push('');
  }
  if (db.rejected.length) {
    lines.push('NOT GOING FORWARD');
    for (const r of db.rejected) lines.push(`- ${r.text}`);
    lines.push('');
  }
  if (!lines.slice(1).filter(Boolean).length) lines.push('(No decisions or action items were captured.)');
  return { subject: 'NOVA — Meeting summary & action items', body: lines.join('\n') };
}

export async function firePending(pendingId) {
  const idx = db.pending.findIndex((p) => p.id === pendingId);
  if (idx === -1) return;
  const pending = db.pending.splice(idx, 1)[0];
  save();

  const sendable = pending.recipients.filter((r) => r.email);
  const blocked = pending.recipients.filter((r) => !r.email);

  if (sendable.length) {
    const result = await sendEmail(sendable.map((r) => r.email), pending.subject, pending.body);
    const sentRec = {
      id: uid('mail'), subject: pending.subject, body: pending.body,
      recipients: sendable.map((r) => r.email), ts: Date.now(), mock: result.mock || emailMode === 'mock',
    };
    db.sent.push(sentRec); save();
    broadcast({ type: 'sent', mail: sentRec });
    push('email', `Email sent to ${sendable.map((r) => r.name).join(', ')}${result.mock ? ' (mock mode)' : ''}`);
  }
  for (const b of blocked) {
    push('needs_info', `${b.name} has no email on file — ask them via the attendee panel`);
  }
  broadcast({ type: 'pending_cleared', id: pendingId });
}

export function cancelPending(pendingId) {
  const idx = db.pending.findIndex((p) => p.id === pendingId);
  if (idx === -1) return false;
  db.pending.splice(idx, 1);
  save();
  broadcast({ type: 'pending_cleared', id: pendingId });
  push('email', 'Sending cancelled');
  return true;
}

// --- End of meeting ------------------------------------------------------------
export function buildReport() {
  return {
    ts: Date.now(),
    summary: buildSummaryEmail().body,
    do: db.decisions.map((d) => d.text).concat(db.tasks.map((t) => `${t.title}${t.owner ? ` → ${t.owner}` : ''}`)),
    dont: db.rejected.map((r) => r.text),
    pendingEmails: db.pending.length,
    llm: llmEnabled ? 'hosted LLM' : 'heuristic engine',
    emailMode,
  };
}
