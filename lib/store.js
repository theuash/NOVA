// Tiny JSON-file store with in-memory state. Good enough for the demo.
import fs from 'node:fs';
import path from 'node:path';

const FILE = path.join(process.cwd(), 'data', 'db.json');

const DEFAULTS = {
  people: [],      // {id, name, role, email, verified, descriptor|null, createdAt}
  tasks: [],       // {id, title, owner, deadline, status}
  decisions: [],   // {id, text, ts}
  rejected: [],    // {id, text, ts}
  transcript: [],  // {id, text, ts}
  activity: [],    // {id, kind, text, ts}
  pending: [],     // pending emails: {id, subject, body, recipients, createdAt, expiresAt}
  sent: [],        // {id, subject, body, recipients, ts, mock}
};

function load() {
  try {
    return { ...structuredClone(DEFAULTS), ...JSON.parse(fs.readFileSync(FILE, 'utf8')) };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

export const db = load();

let saveTimer = null;
export function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      fs.mkdirSync(path.dirname(FILE), { recursive: true });
      fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
    } catch (e) {
      console.error('save failed:', e.message);
    }
  }, 200);
}

let idc = 0;
export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${(idc++).toString(36)}`;

export function logActivity(kind, text) {
  const a = { id: uid('act'), kind, text, ts: Date.now() };
  db.activity.push(a);
  if (db.activity.length > 300) db.activity.splice(0, db.activity.length - 300);
  save();
  return a;
}
