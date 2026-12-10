// LLM abstraction.
// - If GROQ_API_KEY (or OPENAI_API_KEY / OPENAI_BASE_URL) is set: fast hosted LLM in JSON mode.
// - Otherwise: a rule-based heuristic extractor so the demo works with zero keys.
import { db, save, uid, logActivity } from './store.js';

const LLM_KEY = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY || '';
const LLM_BASE = process.env.OPENAI_BASE_URL || (process.env.GROQ_API_KEY ? 'https://api.groq.com/openai/v1' : 'https://api.openai.com/v1');
const LLM_MODEL = process.env.LLM_MODEL || (process.env.GROQ_API_KEY ? 'llama-3.1-8b-instant' : 'gpt-4o-mini');

export const llmEnabled = Boolean(LLM_KEY);

const SYSTEM_PROMPT = `You are NOVA, a meeting assistant. Analyze a transcript chunk from a live meeting and reply with ONLY compact JSON:
{"is_command":bool,"tasks":[{"title":str,"owner":str|null,"deadline":str|null}],"decisions":[str],"rejected":[str],"action":"send_summary"|"send_to_person"|"add_followup"|null,"targets":[str]}
Rules: "targets" for send commands are names, roles (e.g. "branch manager"), or "everyone". Only include fields with content. Reject nothing silently.`;

async function llmExtract(text) {
  const res = await fetch(`${LLM_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${LLM_KEY}` },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text },
      ],
      temperature: 0,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    }),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`LLM ${res.status}`);
  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}

// --- Heuristic fallback (no API key) -------------------------------------
const NAME_RE = /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:will|is going to|should|to)\b/;

function heuristicExtract(text) {
  const out = { is_command: false, tasks: [], decisions: [], rejected: [], action: null, targets: [] };
  const lower = text.toLowerCase();

  if (/\b(we decided|decision is|let's go with|agreed|finalized|approved)\b/.test(lower)) {
    out.decisions.push(text.replace(/^\s*(so|ok|okay|alright|well)?,?\s*/i, '').trim());
  }
  if (/\b(rejected|won'?t do|not doing|drop(?:ped)? the idea|no to|scratch that|we are not)\b/.test(lower)) {
    out.rejected.push(text.trim());
  }
  // "X will do Y by <when>" or "assign Y to X"
  const m = text.match(/([A-Z][a-z]+)\s+will\s+(?:own|handle|do|take|build|send|prepare|draft|schedule)\s+(.{3,120}?)(?:\s+by\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|next week|eod|the end of the day|next monday|next friday|\d{1,2}(?:\/\d{1,2})?))?[.?!]?\s*$/i);
  if (m) {
    out.tasks.push({ title: m[2].trim(), owner: m[1], deadline: m[3] || null });
  } else {
    const m2 = text.match(/assign\s+(.{3,80}?)\s+to\s+([A-Z][a-z]+)/i);
    if (m2) out.tasks.push({ title: m2[1].trim(), owner: m2[2], deadline: null });
  }

  // Commands
  const cmd = text.match(/^\s*(?:hey\s+)?nova[,.!]?\s*(.*)$/i) || (lower.includes('nova,') ? text.match(/nova,\s*(.*)$/i) : null);
  if (cmd && cmd[1]) {
    out.is_command = true;
    const body = cmd[1];
    if (/\b(send|email|mail)\b/.test(lower) && /\b(summary|details|report|action items|minutes)\b/.test(lower)) {
      out.action = 'send_summary';
      if (/\beveryone\b|\bthe room\b|\ball\b/.test(lower)) {
        out.targets.push('everyone');
      }
      // named people
      for (const p of db.people) {
        if (new RegExp(`\\b${p.name.split(' ')[0]}\\b`, 'i').test(body) && !out.targets.includes(p.name)) out.targets.push(p.name.split(' ')[0]);
      }
      // roles in directory
      for (const r of new Set(db.people.map((p) => p.role).filter(Boolean))) {
        if (new RegExp(`\\b${r}\\b`, 'i').test(body) && !out.targets.includes(r)) out.targets.push(r);
      }
      // generic "the <role>" phrase even if not in directory
      const roleM = body.match(/\bthe\s+([a-z]+(?:\s+[a-z]+)?)\b/i);
      if (roleM && !out.targets.includes(roleM[1])) out.targets.push(roleM[1]);
    } else if (/\b(follow[- ]?up|schedule|remind)\b/.test(lower)) {
      out.action = 'add_followup';
      out.tasks.push({ title: body, owner: null, deadline: null });
    }
  }
  return out;
}

export async function extract(text) {
  if (llmEnabled) {
    try {
      return await llmExtract(text);
    } catch (e) {
      logActivity('error', `LLM failed (${e.message}); using heuristic fallback`);
    }
  }
  return heuristicExtract(text);
}
