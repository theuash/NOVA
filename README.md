# NOVA — the Meeting-to-Action Machine

AI meeting teammate: listens, watches the room, extracts decisions/tasks live, and sends
the follow-up on one spoken command.

## Run it

```bash
npm install
npm start
```

Open **http://localhost:3000** in **Chrome** (speech recognition is Chrome-only).
Click **Start meeting** and allow camera + microphone.

> Speech recognition needs a secure context: `localhost` works out of the box.
> To open the dashboard from another device on the LAN, serve over HTTPS (e.g. via
> `npx local-ssl-proxy`) or use Chrome flags.

## Reset demo data

```bash
npm run reset
```

## How it works (no keys needed)

With zero configuration it runs on the **heuristic engine** + **mock email** —
everything works end to end, emails are simulated.

- **Speech-to-text:** browser Web Speech API (live, streaming)
- **Wake word:** say *"Nova, send the summary to everyone in the room"*
  (or type it in the transcript box — safer in a noisy demo room)
- **Face recognition:** face-api.js in the browser, loose threshold (0.6).
  Click a face → click **bind face** next to a person → the box turns green.
- **Extraction:** decisions ("we decided…"), tasks ("X will do Y by Friday"),
  rejections ("we are not doing…") appear on the board automatically.
- **Email flow:** command → recipient resolution → 8-second preview with Cancel → send.
  People without an email are blocked and flagged as *needs info* — add their email in
  the attendee panel.

## Adding real keys (when you have them)

Create a `.env`-style export or run with env vars:

**Fast LLM extraction (Groq — recommended):**
```bash
GROQ_API_KEY=gsk_... npm start
```

**Real email via SMTP (e.g. Gmail app password):**
```bash
SMTP_HOST=smtp.gmail.com SMTP_PORT=587 SMTP_USER=you@gmail.com SMTP_PASS=apppassword MAIL_FROM=you@gmail.com npm start
```

| Var | Purpose | Default |
| --- | --- | --- |
| `GROQ_API_KEY` | hosted LLM extraction & command parsing | heuristic engine |
| `OPENAI_API_KEY` / `OPENAI_BASE_URL` / `LLM_MODEL` | alternative LLM provider | — |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `MAIL_FROM` | real email sending | mock mode |
| `PORT` | server port | 3000 |

## Architecture

```
Browser (Chrome)
├── Web Speech API ──► POST /api/transcript ──► extraction (LLM or heuristic)
│        └── "Nova, …" commands ──► POST /api/command ──► recipients ──► preview
├── face-api.js (camera) ──► face tracks ──► bind to directory people
└── WebSocket ◄── live events: transcript, tasks, decisions, preview, sent
Node server (Express + ws)
├── SQLite-free JSON store (data/db.json)
├── lib/llm.js     — Groq/OpenAI wrapper + heuristic fallback
├── lib/email.js   — nodemailer SMTP or mock sender
└── lib/meeting.js — pipeline: transcript → board, command → email
```

## Demo script (2 minutes)

1. Add 2–3 attendees in the panel, give them emails. Bind your face to one.
2. Say: *"We decided to launch the pilot next month."* → decision highlighted.
3. Say: *"Priya will prepare the demo checklist by Friday."* → task card appears.
4. Say: *"We are not doing the native app."* → rejected.
5. Say: *"Nova, send the summary to everyone in the room and the branch manager."*
   → preview appears; someone without an email shows as *needs info*.
6. End meeting → report with **Do / Don't** lists.
