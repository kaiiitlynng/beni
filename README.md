# beni

**An SMS health insurance agent for young adults.** Upload your insurance plan, and beni shows you what it covers, points out perks you didn't know about, and helps you fit care around your class schedule. You can do all of it over text.

Built for the **[Women in AI x Lovable Hackathon](https://luma.com/lw202zjx?tk=35Wf9B)**. Our project won 3rd place overall out of 120+ participants and 50 projects :) 

🌐 **Live app:** [beni-ai.lovable.app](https://beni-ai.lovable.app)  
🎥 **Demo video:** [loom.com/share/beni](https://www.loom.com/share/dc2539fc581240d48c0d13d82b541702)

---

## Table of contents

1. [The problem](#the-problem)
2. [Who it's for](#who-its-for)
3. [Core features](#core-features)
4. [How it works: the user journey](#how-it-works-the-user-journey)
5. [Product principles](#product-principles)
6. [Tech stack](#tech-stack)
7. [Architecture](#architecture)
8. [Data model](#data-model)
9. [Trust, safety and privacy](#trust-safety-and-privacy)
10. [Testing](#testing)
11. [Roadmap and status](#roadmap-and-status)
12. [Running locally](#running-locally)
13. [Project structure](#project-structure)

---

## The problem

Most young adults have health insurance, often through a school plan or a parent's plan, but few know what it covers. Plan documents run to dozens of pages of dense PDF. As a result:

- **Benefits go unused.** Free dental cleanings, vision exams, mental health visits and wellness perks are left on the table.
- **Care gets put off.** Between classes, jobs and trips home, booking an appointment keeps sliding down the list.
- **Coverage questions go unanswered.** "Am I covered for this?" usually means calling the insurer or guessing.

## Who it's for

| Persona | Need |
| --- | --- |
| **College student** on a school or family plan | "What do I actually get, and can I use it before the semester ends?" |
| **Young adult** on their first plan | "Is this covered, what will it cost, and where do I go?" |
| **Busy person who lives in their texts** | "Don't make me download another app. Just text me." |

## Core features

### 1. Insurance plan upload and AI extraction
- Users upload their plan PDF to private, owner-only storage.
- Claude reads the document and pulls out the plan details (provider, plan type, deductible, out-of-pocket max, effective dates) and each benefit's coverage status, cost, visit limits, prior-authorization rules and restrictions.
- **Every benefit is tied to the page it came from.** A benefit without a source page is not stored.
- Users review the extracted plan before activating it. Only **one active plan** feeds the dashboard, recommendations and the text agent. Older plans are kept as history.

### 2. Benefits dashboard
- Search, category filters and coverage indicators (covered, not covered, coverage unclear).
- A **hidden perks** filter for benefits people often miss.
- A detail view for each benefit with its cost, limits, restrictions and source page.
- Usage tracking: confirmed visits count against visit limits, so "2 of 3 used" stays accurate.

### 3. Conversational text agent (SMS / iMessage)
- Users text beni like a friend: *"am i covered for a dental cleaning?"*, *"what haven't i used yet?"*, *"can i get my eyes checked over winter break?"*
- Answers come only from the user's own stored plan data, with page citations such as "(p. 4)".
- The agent can:
  - answer coverage questions
  - point out unused benefits
  - suggest providers on file
  - propose a tentative calendar hold
  - make an "add to Google Calendar" link
  - log a visit after it happens
- **Every write needs an explicit "yes".** The agent proposes, saves the pending action, and waits for confirmation before anything is written.
- The same agent also runs a web-chat fallback on the `/demo` page, so the experience can be shown without a phone.

### 4. Proactive nudges
Consent-gated texts that bring people back at the right moment:

| Nudge | Trigger |
| --- | --- |
| Welcome | After onboarding with SMS consent |
| School break | Before a user's break: "you're home for 3 weeks, want to fit in a cleaning?" |
| Unused benefit | A covered benefit with visits left |
| Appointment | Reminder before a scheduled hold |
| Check-in | After a visit: "did you go? want me to log it?" |

The code picks which facts go into each nudge, and Claude only writes the wording, so a nudge can't make up coverage. Sensitive benefits are never named in unsolicited texts. Each nudge type has its own notification switch, and STOP / START keywords are honored.

### 5. Calendar and care planning
- Weekly, daily and month views of health appointments next to the user's Google Calendar.
- **Free-time finder:** works out open slots within customizable hours (8 AM–8 PM by default). It skips busy and past periods and gaps shorter than 30 minutes.
- Pick a free slot to create a **hold**. Holds are clearly labeled as tentative, never as "booked".
- An optional, explicitly approved export to Google Calendar, with retry-safe event IDs so retries don't create duplicates.
- beni can edit or delete only events it created. Events the user made in Google stay read-only.

### 6. My Care and Activity
- **My Care:** upcoming and completed visits and reminders, with add and confirm actions.
- **Activity:** a timeline of everything beni has done, including messages sent and holds proposed or confirmed.
- **Realtime sync:** something confirmed over text shows up on the website right away.

### 7. Onboarding and settings
- A three-step onboarding: profile, insurance upload, and preferences (school break dates, availability, interests, reminder preferences, SMS consent).
- Settings for personal info, notifications, documents, connected accounts and privacy.

## How it works: the user journey

```
 ┌─────────────┐   ┌──────────────┐   ┌──────────────┐   ┌────────────────┐
 │  Sign up &  │──▶│ Upload plan  │──▶│ Review &     │──▶│ Dashboard shows│
 │  onboard    │   │ PDF          │   │ activate plan│   │ benefits+perks │
 └─────────────┘   └──────────────┘   └──────────────┘   └───────┬────────┘
                                                                 │
        ┌────────────────────────────────────────────────────────┘
        ▼
 ┌──────────────┐   ┌──────────────────┐   ┌───────────────┐   ┌──────────────┐
 │ beni texts a │──▶│ User replies,    │──▶│ beni proposes │──▶│ User says    │
 │ timely nudge │   │ asks questions   │   │ a hold / log  │   │ "yes" → saved│
 └──────────────┘   └──────────────────┘   └───────────────┘   └──────────────┘
```

**Example conversation**

> **beni:** hey maya! 🌱 you're home dec 18–jan 10. your plan covers 2 dental cleanings a year at $0 (p. 6) and you haven't used either. want me to find a time?
> **maya:** sure, what's free?
> **beni:** you're open thu dec 21, 10am–1pm. want me to hold 10am for a cleaning? reply yes or no.
> **maya:** yes
> **beni:** done, it's on your calendar as a hold. you'll still need to book with the dentist.

## Product principles

These decisions shaped the build and are enforced in code, not just in the AI's instructions.

1. **Never make up coverage.** Stored benefits must cite a page. The agent says "I can't confirm that from your plan" rather than guess.
2. **Propose, then confirm.** The AI never writes data directly. It proposes, the proposal is saved as a `pending_action`, and only a parsed "yes" carries it out.
3. **A hold is not a booking.** beni never says an appointment is booked. The user still books with the provider.
4. **Network status must be verified.** A provider is called in-network only if marked `network_verified`.
5. **Consent comes first.** Real texts need SMS consent and the matching notification switch.
6. **Meet users where they are.** Text-first, written lowercase and briefly (about 320 characters), with no app download required.
7. **Be honest when something fails.** If Google Calendar fails, beni shows the real error instead of acting as if the calendar is empty.

## Tech stack

| Layer | Technology | Why |
| --- | --- | --- |
| **Framework** | [TanStack Start](https://tanstack.com/start) (React 19, SSR) + TanStack Router | Full-stack TypeScript with type-safe routes and server functions in one codebase |
| **Data fetching** | TanStack Query | Caching, suspense loaders and live refresh |
| **UI** | Tailwind CSS v4, shadcn/ui (Radix primitives), lucide-react, Recharts | Accessible components and a custom editorial look |
| **Forms and validation** | React Hook Form + Zod | One schema for form validation and AI structured output |
| **Database and auth** | Supabase (Postgres, Auth, Storage, Realtime) via Lovable Cloud | Owner-scoped row-level security, private PDF storage, live updates |
| **Schema** | Drizzle ORM / SQL migrations | Versioned schema history |
| **AI: conversation** | Anthropic Claude (`claude-opus-5-5`) via `@anthropic-ai/sdk` tool runner | Tool use for proposing holds, visit logs and calendar changes |
| **AI: document extraction** | Claude document input through the Lovable AI Gateway | Reads plan PDFs into a Zod-typed, page-cited schema |
| **Messaging** | [Linq](https://linqapp.com) v3 API (SMS / iMessage) | Two-way texting with signed webhooks |
| **Calendar** | Google Calendar via Lovable connector | Reads busy times and exports approved holds |
| **Hosting / runtime** | Nitro on Cloudflare (Wrangler), Vite 8 | Edge-deployed SSR |
| **Testing** | Vitest, Testing Library, jsdom | Unit tests for the business rules |
| **Tooling** | TypeScript, ESLint, Prettier, Bun | |
| **Built with** | [Lovable](https://lovable.dev) + Claude Code | AI-assisted development with two-way GitHub sync |

## Architecture

```
                         ┌─────────────────────────────────────────┐
   Browser (React 19)    │          TanStack Start server          │
 ┌───────────────────┐   │                                         │
 │ Public pages (SSR)│   │  Server functions                       │
 │ /, /auth          │◀─▶│   insurance · benefits · calendar · ai  │
 │                   │   │                                         │
 │ Authenticated app │   │  lib/server/                            │
 │ /dashboard        │   │   agent.server.ts   ◀── one agent ──┐   │
 │ /benefits         │   │   extract-plan.server.ts            │   │
 │ /calendar /care   │   │   nudge.server.ts                   │   │
 │ /insurance        │   │   google-event-sync.server.ts       │   │
 │ /activity /demo   │   │   linq.server.ts                    │   │
 └────────┬──────────┘   │                                     │   │
          │ Realtime     │  POST /api/public/linq-webhook ─────┘   │
          ▼              └──────┬──────────────┬──────────────┬────┘
 ┌─────────────────┐            │              │              │
 │    Supabase     │◀───────────┘              ▼              ▼
 │ Postgres + RLS  │                  ┌──────────────┐ ┌──────────────┐
 │ Storage (PDFs)  │                  │ Claude API   │ │ Linq (SMS /  │
 │ Auth · Realtime │                  │ + AI Gateway │ │ iMessage)    │
 └─────────────────┘                  └──────────────┘ └──────────────┘
                                                        Google Calendar
```

**Key design decisions**

- **One agent, two channels.** Texts arriving through Linq and the `/demo` web chat both go through the same `handleIncoming` function, so behavior is the same everywhere.
- **Pure rule modules.** Business rules (`agent-rules.ts`, `insurance-rules.ts`, `calendar-schedule.ts`, `google-calendar-rules.ts`) have no server imports, so they can be unit-tested on their own.
- **Server-only secrets.** API keys stay on the server and are never sent to the browser.
- **Public SSR, private client routes.** Marketing pages render on the server. Signed-in pages live under an `_authenticated` route group.

## Data model

| Table | Purpose |
| --- | --- |
| `profiles` | User info, school break dates, availability, notification and SMS consent settings, `pending_action` |
| `plans_uploaded` | Uploaded PDFs, processing status, extracted plan details, `is_active` flag |
| `benefits` | Extracted benefits: category, coverage status, cost, limits, `source_page`, `hidden_perk` |
| `visits` | Logged and confirmed care visits, linked to benefits for usage tracking |
| `providers` | Providers on file, with contact, booking link and `network_verified` |
| `calendar_events` | Holds and planned visits (`hold` → `planned` → `provider_confirmed`) |
| `messages` | Text and demo conversation history with channel and delivery status |
| `reminders` | Scheduled care reminders |
| `linq_webhook_receipts` | Webhook de-duplication |

## Trust, safety and privacy

Health and insurance data is sensitive, so protections exist at every layer:

- **Row-level security.** Users can only read and write their own rows. Benefits are read-only to the browser, so coverage can't be faked from the client.
- **Upload limits.** The browser can insert only the upload's identity fields. Coverage, processing status and activation are set on the server.
- **Profile field allowlist.** Every profile update is filtered so protected fields can't be resubmitted.
- **Webhook security.** Linq callbacks are checked with Standard Webhooks signatures and de-duplicated.
- **Atomic plan activation.** A unique index guarantees one active plan, so old and new benefits never mix.
- **Calendar ownership checks.** Google data is read or written only after the server confirms the signed-in owner.
- **AI guardrails.** The agent refuses to diagnose, sends urgent symptoms to a clinician or 911, won't assume cosmetic coverage, and stays on topic.

## Testing

```sh
npm test        # run the full Vitest suite
npm run test:watch
```

About 60 tests across 9 suites cover the rules that matter most:

| Suite | What it checks |
| --- | --- |
| `agent-backend` | Yes/no parsing, consent gating, STOP/START, nudge eligibility, benefit extraction mapping |
| `insurance-rules` | Single active plan, no mixing of benefits from old plans, activation ownership |
| `calendar-schedule` | Free-slot math, working hours, 30-minute minimum, past-time exclusion |
| `google-calendar-rules` / `shared-google-calendar` / `google-calendar-errors` | Edit and delete only beni-created events, owner checks, readable error messages |
| `profile-updates` | Editable-field allowlist |
| `app-routing` / `beni-rules` | Route protection and core product rules |

## Roadmap and status

**Shipped**
- ✅ Landing page, auth and three-step onboarding
- ✅ PDF upload → AI extraction with page citations → review → activation
- ✅ Benefits dashboard with hidden perks and usage tracking
- ✅ Calendar with week, day and month views, free-time finder, holds and Google sync
- ✅ Text agent with confirm-before-write, shared with the web demo
- ✅ Five types of proactive nudges with consent controls
- ✅ Signed Linq webhook with de-duplication and opt-out handling
- ✅ Realtime sync between texts and the website

**Next**
- ⏳ Production Linq outbound setup and webhook subscription
- ⏳ End-to-end check with a public sample plan
- 🔭 Provider search beyond the saved providers list
- 🔭 Scheduled (cron-driven) nudges

See [`roadmap.md`](./roadmap.md) for the detailed checklist.

## Running locally

**Prerequisites:** Node.js 20+ (or Bun), and a Lovable Cloud / Supabase project.

```sh
git clone https://github.com/kaiiitlynng/beni.git
cd beni
npm install
npm run dev
```

**Environment / secrets** (managed in Lovable Secrets, never committed):

| Variable | Used for |
| --- | --- |
| `ANTHROPIC_API_KEY` | Claude text agent and nudges |
| `LOVABLE_API_KEY` | Lovable AI Gateway (PDF extraction) and connectors |
| `LINQ_API_TOKEN`, `LINQ_FROM_NUMBER` | Outbound texts |
| `LINQ_WEBHOOK_SECRET` | Inbound webhook signature checks |

Supabase connection values come from the Lovable Cloud integration. Without Linq credentials, the `/demo` web chat still runs the full agent.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm test` | Run tests |
| `npm run lint` / `npm run format` | ESLint / Prettier |

## Project structure

```
src/
├── routes/
│   ├── index.tsx                 # Landing page
│   ├── auth.tsx                  # Sign in / sign up
│   ├── _authenticated/           # Signed-in app
│   │   ├── onboarding.tsx  dashboard.tsx  benefits.tsx  insurance.tsx
│   │   ├── calendar.tsx    care.tsx       activity.tsx  settings.tsx
│   │   └── demo.tsx              # Web-chat fallback + Linq connection check
│   └── api/public/linq-webhook.ts
├── lib/
│   ├── server/                   # Server-only: agent, extraction, nudges, Linq, Google sync
│   ├── *-rules.ts                # Pure, unit-tested business rules
│   └── *.functions.ts            # TanStack server functions called from the UI
├── components/
│   ├── beni/                     # Product components (timeline, upload, phone preview…)
│   └── ui/                       # shadcn/ui primitives
├── integrations/                 # Supabase + Lovable clients and auth middleware
└── test/                         # Vitest suites
```

---

Built with Lovable and Claude.
