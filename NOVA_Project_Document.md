# NOVA

The Meeting-to-Action Machine

*An AI teammate that sits in your meeting, understands who is in the room, and gets the work done before everyone leaves.*

Hackathon Project Document \| Theme: GenAI for Enterprise (with Agentic AI elements)

**Design principle: SPEED FIRST, precision second**

# 1\. Project Name and Brief Introduction

## Project name

**NOVA** - the Meeting-to-Action Machine.

## Brief introduction

Every day, millions of business meetings end with the same problem: everyone agrees on what to do, and then nothing happens. Notes are written late, tasks are forgotten, follow-up emails are delayed, and the CRM is never updated.

NOVA is an AI meeting teammate that closes this gap. It listens to the conversation, watches who is in the room, and turns spoken words into finished work while the meeting is still happening. Tasks appear on a board, owners are assigned, decisions are recorded, and when someone says "Hey Nova, send the details to everyone in the room," it does exactly that.

NOVA does not just transcribe. It understands, decides what matters, acts, and asks for help only when it genuinely does not know something, such as the identity of an unrecognised person.

> **In one line:** You speak. NOVA listens, sees, understands, and executes.

# 2\. Short Pitch

> *"Meetings don't fail because people disagree. They fail because nobody follows up. NOVA sits in the room, hears every decision, recognises every attendee, and sends the follow-up before you've picked up your laptop. Say it once, and it's done."*

## 30-second version

NOVA is an AI that attends your meeting like a diligent colleague. It builds the summary, task board, and CRM updates live on a single screen. At the end it tells you what should be done and what should not, and with one spoken command it emails the right people, including people it has never met before, whom it politely identifies and verifies through a confirmation link.

## The three things judges will remember

- One screen, many things happening at once: transcript, board, emails, and actions all update live from a single conversation.

- It sees the room: faces are labelled in real time, and a new person turns from red to green the moment they confirm on their phone.

- It acts on its own: a spoken sentence becomes real emails, real tasks, and real records, with safety checks built in.

# 3\. Problem Statement

## The core problem

Knowledge workers spend a large share of their week in meetings, yet the outcome of those meetings is rarely captured, assigned, or communicated reliably. The value of a meeting is lost in the minutes after it ends.

## Specific problems that exist today

| **Problem**                                 | **What happens in real life**                                                                  | **Business cost**                                          |
|---------------------------------------------|------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Decisions get lost                          | Agreements are made verbally and remembered differently by each person.                        | Rework, disputes, missed commitments.                      |
| Action items have no owner                  | "Someone should do this" is said, but nobody is named or given a deadline.                     | Tasks stall; deadlines slip.                               |
| Manual note-taking                          | One person is stuck writing notes instead of participating.                                    | Lower quality discussion; notes still incomplete.          |
| Delayed follow-ups                          | Summary emails go out hours or days later, or never.                                           | Momentum is lost; clients feel ignored.                    |
| Outdated CRM / project tools                | Updating the CRM and task board is a separate chore after the meeting.                         | Inaccurate pipeline data and reporting.                    |
| Existing AI note-takers stop at the summary | Tools transcribe and summarise, but do not act, and do not know who is physically in the room. | Humans still do all the follow-through.                    |
| Wrong or missing recipients                 | Distribution lists are guessed. External guests (clients) are forgotten or mistyped.           | Missed communication; risk of sending to the wrong person. |
| Unverified identity                         | Anyone can type any email address, so details can leak to the wrong person.                    | Privacy and security exposure.                             |

## The gap

Today's tools are passive: they record and summarise. Nobody owns the step from "we decided" to "it was done and everyone was told." That missing step is the problem NOVA solves.

# 4\. How We Are Solving It

NOVA replaces the manual post-meeting routine with an automated, live pipeline. Each problem above is matched to a direct answer:

| **Problem**          | **NOVA's solution**                                                                                                                |
|----------------------|------------------------------------------------------------------------------------------------------------------------------------|
| Decisions get lost   | Decisions are detected live, highlighted in the transcript, and listed in a final "Do / Don't" report.                             |
| No owner for tasks   | Tasks are created automatically with the owner and deadline taken from the conversation.                                           |
| Manual note-taking   | NOVA writes the summary in real time so everyone can stay present in the discussion.                                               |
| Delayed follow-ups   | The follow-up email is drafted during the meeting and sent on a single spoken command.                                             |
| Outdated CRM / tools | Board cards and CRM entries update themselves as the conversation happens.                                                         |
| Passive AI tools     | NOVA acts: it creates, assigns, sends, and asks for missing information.                                                           |
| Wrong recipients     | "Everyone in the room" is resolved from faces actually seen, plus role lookups such as "branch manager."                           |
| Unverified identity  | Unknown people are asked for name and role, then verified through an email confirmation link before any meeting content is shared. |

## The approach in four steps

1.  **Listen:** live speech becomes text with speaker-aware context.

2.  **See:** the camera identifies who is present; anyone unknown is handled through a fallback flow.

3.  **Understand:** an AI model extracts decisions, tasks, owners, deadlines, rejected ideas, and spoken commands.

4.  **Act:** NOVA updates the board and CRM, drafts emails, and sends them to the right verified people.

# 5\. Complete Description

NOVA is a single-screen "mission control" application used during and after a meeting. A camera and microphone in the meeting room feed the system; everything else happens on one dashboard that the whole room can see.

## 5.1 What the user sees

| **Screen zone**       | **What it shows**                                                                                                                                                                           |
|-----------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Room view             | Live camera feed with a box around each face, a name, and a status colour: green (verified), yellow (uncertain or pending), red (unknown). An attendee list shows who has an email on file. |
| Live transcript       | What is being said, with decisions and action items highlighted the moment they are detected.                                                                                               |
| Live board            | A task board (To Do / In Progress / Done) where cards appear and snap to the right person automatically.                                                                                    |
| Agent activity feed   | A running list of what NOVA is doing: task created, CRM updated, email drafting, needs approval.                                                                                            |
| End-of-meeting report | Summary, what should be done, what should not be done, and the list of follow-ups.                                                                                                          |

## 5.2 Two modes of operation

- **Passive mode:** NOVA quietly listens and updates the board, summary, and CRM without interrupting anyone.

- **Command mode:** Activated by a wake word ("Hey Nova"). Example commands: "Send the summary to everyone in the room," "Email only Rahul and Priya the action items," "Add a follow-up call next Tuesday."

## 5.3 End-of-meeting conclusion

When the meeting ends, NOVA produces a clear conclusion in plain language:

- A short summary of what was discussed.

- What should be done: confirmed decisions and assigned tasks, with owners and dates.

- What should not be done: ideas that were discussed and rejected, so they are not accidentally revived.

- Pending follow-ups and any people who still need to be verified.

## 5.4 Identifying people in the room

NOVA tries three ways to know who someone is, in order:

1.  **Face recognition:** a previously enrolled person is recognised automatically.

2.  **Name and role:** if the face is not recognised, NOVA asks the person to state their name and role, and looks them up in the company directory.

3.  **Email confirmation:** if the person is brand new, NOVA sends a confirmation email. When they click the link, the identity is saved and the face on screen turns green.

## 5.5 The scenario in action

A meeting takes place between a client, Rahul (client manager), and Sumit (project manager). The meeting ends.

1.  The user says: "Hey Nova, send the details to everyone in the room and the branch manager."

2.  Sumit is recognised and his email is on file. The branch manager is found by role in the directory, even though he was not in the room.

3.  Two faces are unknown: the client and Rahul. NOVA asks each to give their name and role.

4.  Rahul gives his name and role. NOVA finds him in the directory and sends the details to his stored email. He is offered the chance to let NOVA remember his face.

5.  The client is not in the directory. NOVA sends a confirmation email containing no meeting content.

6.  The client clicks the link on their phone. On the big screen, their face box turns green and shows their name and role. NOVA saves the record and releases the held meeting details.

## 5.6 Safety by design

- Preview before sending: a card shows exactly who will receive the email, with a short countdown and a Cancel button.

- No meeting content goes to unverified people. Details are held until the confirmation link is clicked.

- Consent first: people opt in to face enrolment, and only mathematical face embeddings are stored, never photos.

- Delete my data: any person can remove their record at any time.

# 6\. Complete Project Details (Non-Technical)

## 6.1 Vision and goals

- **Vision:** Make every meeting end with the work already in motion.

- **Primary goal:** Remove the gap between decision and execution.

- **Secondary goals:** Give people their attention back during meetings; keep records accurate; make follow-up instant and reliable.

## 6.2 Who it is for

| **User**                       | **How they benefit**                                                       |
|--------------------------------|----------------------------------------------------------------------------|
| Project / team managers        | Tasks and owners are captured without anyone taking notes.                 |
| Sales and client managers      | CRM is updated and clients receive follow-ups immediately, building trust. |
| Executives and branch managers | Receive concise decisions without attending every meeting.                 |
| Clients and external guests    | Get a prompt, accurate summary; their identity is verified safely.         |
| Compliance and IT teams        | Audit trail of who received what, and privacy controls built in.           |

## 6.3 Feature list

## Core features (must have)

- Live meeting transcript

- Automatic decision and action-item detection with owners and deadlines

- Self-filling task board

- Live summary

- Wake-word voice commands

- Email drafting and sending with preview and cancel

- Role lookup (for example, "branch manager")

- End-of-meeting report with Do and Don't lists

## Identity features (the differentiator)

- Face recognition with consent-based enrolment

- Colour-coded face status on screen

- Name and role fallback when the face is not recognised

- Email confirmation link that verifies identity and updates the screen live

- Ambiguity handling (for example, two people named Rahul)

- Link expiry and resend for people who have not confirmed

## Nice-to-have (if time allows)

- Voice replies from NOVA

- Sound cues when actions complete

- CRM and task-tool integration (Jira, HubSpot, and similar) beyond the demo mock

- Multi-language meetings

- Meeting analytics (talk time, decisions per meeting)

## 6.4 User journey

| **Stage**  | **Experience**                                                                                                                |
|------------|-------------------------------------------------------------------------------------------------------------------------------|
| Before     | The meeting is started on the dashboard. Regular attendees are already recognised. New people can enrol in about ten seconds. |
| During     | The screen fills itself: transcript, tasks, owners, summary. Nobody has to take notes.                                        |
| Commanding | Anyone says "Hey Nova" followed by what they want done.                                                                       |
| After      | The report appears. Emails go out to verified people. Unknown people are verified on the spot.                                |
| Later      | Everyone has the same record; tasks are already on the board.                                                                 |

## 6.5 Demo plan (for the hackathon)

1.  Open with action, not slides: start the pre-scripted two-minute meeting immediately.

2.  Let the screen fill with transcript, board cards, and CRM updates while the audience watches.

3.  Issue the command: "Hey Nova, send the details to everyone in the room and the branch manager."

4.  Show the recipient preview, with some people ready and two flagged as unknown.

5.  Have a teammate click the confirmation link on their phone, and let the room see the face box turn green.

6.  End on the report and the sent emails.

> **Backup:** keep a pre-recorded video of the full demo and a scripted fallback transcript, so a camera, microphone, or network failure never stops the presentation.

## 6.6 Business value

- Time saved: no manual notes, no manual follow-up emails, no manual CRM entry.

- Faster execution: tasks are assigned while the meeting is still going.

- Better accountability: every decision has an owner and a record.

- Better client experience: follow-ups arrive within seconds.

- Lower risk: verified recipients and consent-based identity.

## 6.7 Privacy, ethics, and trust

- Face data is opt-in, stored as numbers, and deletable on request.

- Nothing is sent without a visible preview and a chance to cancel.

- Unverified people never receive meeting content.

- All actions are logged, giving an audit trail.

- Honest limits: an email click proves control of the mailbox. Combined with the live face box, it provides a strong, practical level of assurance for a pilot.

## 6.8 Risks and how we handle them

| **Risk**                            | **Mitigation**                                                                           |
|-------------------------------------|------------------------------------------------------------------------------------------|
| Face recognition fails              | Name, role, and email fallback; the demo does not depend on face recognition succeeding. |
| Speech recognition errors           | Emails are never collected by voice; use a QR code or short link form.                   |
| Wrong person receives email         | Preview and cancel, plus confirmation-before-release for new people.                     |
| Internet or service failure in demo | Pre-recorded backup and scripted transcript.                                             |
| Privacy concerns                    | Consent screen, embeddings only, delete-my-data button.                                  |
| AI misunderstands a command         | Uncertain commands are shown as "needs approval" instead of being executed.              |

## 6.9 Success measures

- Delay from a spoken decision to its card on the board: under 2 seconds.

- Delay from spoken command to the preview appearing: under 1.5 seconds.

- Share of action items captured correctly with owner.

- Share of attendees identified without manual help.

- Time from end of meeting to follow-up delivered: under 30 seconds.

## 6.10 Roadmap

| **Phase**       | **Scope**                                                                                          |
|-----------------|----------------------------------------------------------------------------------------------------|
| Hackathon (now) | Live dashboard, transcript, tasks, commands, emails, identity fallback, mock CRM.                  |
| Pilot           | Real integrations (calendar, CRM, task tools), multi-room support, admin directory.                |
| Scale           | Multi-language, analytics, mobile companion app, enterprise single sign-on and compliance reports. |

# 7\. Complete Technical Details and Implementation Options

> **Speed is the top priority.** Every choice below favours low latency over perfect accuracy. Faster, slightly less precise results are accepted by design, and wake-word commands plus preview cards are the safety net.

## 7.1 An honest note on speed and C++

In a system like NOVA, most of the delay does not come from the programming language. It comes from three places: network round trips to the AI model, speech-to-text, and face processing. Choosing the fastest language for the right parts gives the biggest gain without slowing the team down.

| **Component**               | **Where time is spent**                     | **Best speed strategy**                                                                         |
|-----------------------------|---------------------------------------------|-------------------------------------------------------------------------------------------------|
| Face detection and matching | Heavy maths on every video frame            | C++ with ONNX Runtime / OpenCV. This is where C++ truly pays off.                               |
| Speech-to-text              | Model inference                             | whisper.cpp (C++) locally, or Groq-hosted Whisper for the fastest cloud option.                 |
| AI understanding            | Network + model generation                  | Fastest hosted inference (Groq or Cerebras), streaming responses, short prompts, small outputs. |
| Embedding search            | Comparing a face against a few dozen people | C++ SIMD dot-product. Takes microseconds.                                                       |
| Orchestration and email     | Waiting on networks                         | Any async runtime. The language is not the limit here.                                          |
| Dashboard                   | Rendering                                   | WebSocket push + canvas overlay; no polling.                                                    |

**Recommendation:** use C++ for the vision engine (and optionally speech), and a lightweight async service for orchestration. Writing the whole system in C++ would slow development without making the demo noticeably faster, because the AI model call dominates the delay.

## 7.2 Architecture overview

```text
  Browser / Room PC
  ┌────────────┐   frames    ┌──────────────────────┐
  │  Camera    ├────────────►│  VISION ENGINE (C++) │──┐ face tracks +
  └────────────┘             │  detect + embed +    │  │ identities
  ┌────────────┐  audio      │  match (SIMD)        │  │
  │ Microphone ├──────┐      └──────────────────────┘  │
  └────────────┘      ▼                                 ▼
              ┌───────────────┐   text    ┌──────────────────────────┐
              │ SPEECH-TO-TEXT├──────────►│  ORCHESTRATOR (async)    │
              │ (streaming)   │           │  - wake-word router      │
              └───────────────┘           │  - LLM extraction        │
                                          │  - tool executor         │
                                          └───┬──────────┬───────────┘
                                              │          │
                              ┌───────────────▼┐   ┌─────▼────────────┐
                              │ LLM (hosted)   │   │ Tools: email,    │
                              │ JSON output    │   │ board, CRM, link │
                              └────────────────┘   └─────┬────────────┘
                                                         │
                         WebSocket push  ◄───────────────┘
                              │
                     ┌────────▼─────────┐
                     │ REACT DASHBOARD  │
                     └──────────────────┘
```

## 7.3 Component options

## A. Face detection and recognition (open source)

| **Option**                                     | **Licence**                                | **Notes**                                                                                             |
|------------------------------------------------|--------------------------------------------|-------------------------------------------------------------------------------------------------------|
| OpenCV YuNet + SFace (C++)                     | Apache 2.0                                 | Recommended for speed and licence safety. Built into OpenCV's C++ API, tiny models, real-time on CPU. |
| InsightFace (SCRFD + ArcFace) via ONNX Runtime | Code MIT; pretrained models non-commercial | Higher accuracy. Fine for a hackathon; check licence before commercial use.                           |
| MediaPipe Face Detection                       | Apache 2.0                                 | Very fast detection and tracking; pair with a separate embedding model.                               |
| face-api.js (browser)                          | MIT                                        | Easiest, no backend; slower and less accurate. Good emergency fallback.                               |
| DeepFace (Python)                              | MIT                                        | Quick prototype wrapper; not the fastest.                                                             |

**Speed tactics:** detect faces every frame but compute embeddings only for new or changed face tracks; run at reduced resolution (for example 640x480); use a tracker to keep identities stable between frames; keep embeddings in a contiguous array and compare with SIMD dot product. A few dozen people can be searched in microseconds.

**Matching thresholds (to tune before the demo):** at or above the high threshold = recognised; between the two thresholds = uncertain, ask for confirmation; below the low threshold = unknown. The exact values depend on the model.

## B. Speech-to-text

| **Option**                                    | **Notes**                                                                                                                    |
|-----------------------------------------------|------------------------------------------------------------------------------------------------------------------------------|
| Groq-hosted Whisper (free tier, rate limited) | Very fast cloud transcription; best accuracy for the speed.                                                                  |
| whisper.cpp (open source, C++)                | Runs fully local with no network delay; use tiny/base models with streaming chunks for speed. Needs a reasonable CPU or GPU. |
| Browser Web Speech API                        | Zero setup, lowest effort, Chrome only; excellent as the fast default and a fallback.                                        |
| Vosk (open source)                            | Light, offline, real-time; lower accuracy.                                                                                   |

**Wake word:** detect "Hey Nova" directly in the streaming transcript for the quickest and simplest setup, or use an open-source detector such as openWakeWord for hands-free accuracy.

## C. Language model (free, hosted, non-local)

| **Provider**                    | **Strength**                            | **Use for**                                      |
|---------------------------------|-----------------------------------------|--------------------------------------------------|
| Groq (Llama 3.x hosted)         | Extremely low latency, JSON mode        | Live loop: task extraction and command parsing.  |
| Cerebras (free tier)            | Very high tokens per second             | Fast alternative or secondary live model.        |
| Google Gemini Flash             | Large context, strong structured output | End-of-meeting summary over the full transcript. |
| OpenRouter (free-tagged models) | Many models, single API                 | Fallback when another provider is rate limited.  |

Free tiers and model names change often, so confirm current limits before the event. Build a thin provider wrapper so switching providers is a one-line configuration change, and keep an automatic fallback chain (Groq, then Cerebras, then Gemini).

## Speed tactics for the AI calls

- Send only the last few sentences plus a rolling summary, not the whole transcript.

- Ask for compact JSON with short field names; cap the output length.

- Stream the response and update the screen as each field arrives.

- Use a tiny prompt with a fixed schema; avoid long instructions.

- Run extraction and command detection in one call, not two.

- Skip the AI entirely for obvious wake-word patterns using a rule-based fast path, and let the AI handle only ambiguous ones.

- Cache role and directory lookups in memory.

## D. Orchestrator / backend

| **Option**                  | **Notes**                                                                                    |
|-----------------------------|----------------------------------------------------------------------------------------------|
| Rust (axum/tokio) or Go     | Fast, safe, excellent async and WebSockets. Strong choice if the team knows them.            |
| Node.js (Fastify + ws)      | Fastest to build; plenty fast because the work is network-bound.                             |
| Python (FastAPI + asyncio)  | Quickest for AI glue and the most libraries; fine since the LLM is the bottleneck.           |
| C++ (Drogon or Boost.Beast) | Maximum speed but slowest to develop; only worthwhile if the whole stack must be one binary. |

**Suggested split:** C++ vision engine exposing a local socket or gRPC interface, plus one async orchestrator (Node.js or Go for speed of development) talking to it. Use binary frames and shared memory or a local socket between processes to avoid copying images.

## E. Data storage

- **SQLite:** (single file, in-process, very fast) for the people directory, tasks, and audit log.

- **In-memory structures:** for the live meeting state and face tracks, so reads cost nothing.

- **Contiguous float array (or FAISS):** for face embeddings; plain SIMD search is enough below a few thousand people.

Suggested people table: id, name, role, email, verified flag, face embeddings, created time. Role queries (such as "branch manager") are simple lookups on this table.

## F. Email and confirmation links

- **Sending:** Resend or Brevo free tiers, or Gmail SMTP with an app password. Send asynchronously and in parallel to all recipients.

- **Confirmation token:** A signed, time-limited token (for example, itsdangerous in Python, or JWT) carrying name, role, email, and the face track ID; expires in about 15 minutes.

- **Live update:** When the link is opened, the server marks the person verified, broadcasts a WebSocket event, flips the face box to green, and releases the held emails.

- **Email collection:** Never by voice. Show a QR code or short link that opens a tiny phone form, or use a tablet at the table.

## G. Frontend dashboard

- React with Tailwind CSS for layout.

- Framer Motion for card and status animations.

- A canvas overlay on the camera feed for face boxes (cheaper than DOM elements for per-frame updates).

- A single WebSocket connection for all live updates; no polling.

- Optimistic UI: show a card the instant the first tokens arrive, then refine it.

## H. Tool integrations

- Task board: built-in Kanban for the demo; Jira or Trello API for a real integration.

- CRM: mock endpoint for the demo; HubSpot or Zoho free tiers if time permits.

- Calendar: Google Calendar API for follow-up scheduling (optional).

## 7.4 Command schema (AI structured output)

Every transcript chunk is classified in a single call. Passive chunks update the board; command chunks run tools.

```text
{
  "type": "command",
  "action": "send_email",
  "content": "summary_and_action_items",
  "recipients": [
    { "kind": "present_in_room" },
    { "kind": "role", "value": "branch manager" }
  ]
}
```

The backend resolves every recipient into one of three states: sent, needs_info, or pending_confirmation.

## 7.5 Identity resolution flow

```text
Command received
   │
   ▼
Build recipients = faces in room + role lookups
   │
   ▼
For each recipient
  ├─ Recognised and verified email ─► SEND
  ├─ Role found in directory ───────► SEND
  ├─ Uncertain face ─► "Is this Rahul?" ─► yes ─► SEND
  └─ Unknown face
        └─► Ask name + role
              ├─ In directory ─► SEND to stored email
              └─ Not in directory ─► send confirmation email
                                      └─ clicked ─► save + verify
                                                    + release held
                                                    + SEND
```

**Key rule:** each face has a track ID. When a person confirms, that track ID is bound to the verified identity, which is what makes the click mean "the person in this box is this email."

## 7.6 Latency budget (targets)

| **Step**                     | **Target**    | **How**                                        |
|------------------------------|---------------|------------------------------------------------|
| Camera frame to face box     | under 40 ms   | C++ detector at reduced resolution             |
| Face match                   | under 1 ms    | SIMD dot product on in-memory vectors          |
| Speech chunk to text         | 300 to 700 ms | Streaming chunks (Groq Whisper or whisper.cpp) |
| Text to extracted task       | 300 to 800 ms | Fast hosted LLM, small JSON, streaming         |
| Task to card on screen       | under 50 ms   | WebSocket push                                 |
| Command to recipient preview | under 1.5 s   | Rule-based fast path + LLM only if ambiguous   |
| Send to all recipients       | under 2 s     | Parallel async sends                           |

These are targets, not guarantees. Measure them early with a simple timing log and tune the slowest step first.

## 7.7 Speed-first engineering rules

- Streaming everywhere: audio in, text out, tokens out, UI updates. Never wait for a full result.

- Parallelise: run speech, vision, and AI calls on separate threads or tasks.

- Keep the hot path small: process only the latest transcript window.

- Pre-warm everything: load models and open connections before the meeting starts.

- Avoid copying images: pass frames by reference or shared memory.

- Prefer approximate answers fast, then correct them: show a card immediately and refine it when the full sentence arrives.

- Use a fast-path rule engine for common commands to skip the AI call.

- Record timing for every stage and show a small latency meter on the dashboard. Judges like seeing speed.

## 7.8 Security and privacy implementation

- Store only face embeddings, encrypted at rest; never store photos.

- Consent screen before enrolment; delete-my-data endpoint removes embeddings and record.

- Confirmation tokens are signed, single-use, and expire in 15 minutes.

- Meeting content is held in a pending queue until the identity is verified.

- Every action is written to an audit log (who, what, when).

- Secrets and API keys in environment variables, never in the repository.

## 7.9 Suggested build plan

| **Step** | **Build**                                                           | **Result**                |
|----------|---------------------------------------------------------------------|---------------------------|
| 1        | Dashboard shell with a scripted fake meeting                        | Backup demo ready early   |
| 2        | Live extraction: tasks, decisions, summary into the board           | Core wow moment           |
| 3        | Wake-word commands and email with preview and countdown             | NOVA acts                 |
| 4        | Directory, role lookup, name/role/email fallback, confirmation link | Identity fallback working |
| 5        | C++ face detection and recognition feeding the room list            | Faces on screen           |
| 6        | Face-to-identity binding and the green flip                         | Signature demo moment     |
| 7        | End-of-meeting report, sounds, latency meter, polish                | Presentation ready        |

Because step 4 works without faces, the demo never depends on recognition succeeding.

## 7.10 Final recommended stack (speed-first)

| **Layer**       | **Choice**                                                                                                  |
|-----------------|-------------------------------------------------------------------------------------------------------------|
| Vision engine   | C++ with OpenCV YuNet + SFace (or InsightFace via ONNX Runtime) and SIMD matching                           |
| Speech-to-text  | Groq-hosted Whisper for accuracy-speed balance; Web Speech API as instant fallback; whisper.cpp for offline |
| Live AI         | Groq-hosted Llama with JSON mode; Cerebras as second option                                                 |
| Summary AI      | Google Gemini Flash                                                                                         |
| Orchestrator    | Node.js (Fastify + ws) or Go; Python if the team prefers                                                    |
| Storage         | SQLite + in-memory state                                                                                    |
| Email           | Resend or Brevo (free tier), Gmail SMTP as backup                                                           |
| Frontend        | React, Tailwind, Framer Motion, canvas overlay, one WebSocket                                               |
| Identity tokens | Signed, time-limited tokens (15-minute expiry)                                                              |
