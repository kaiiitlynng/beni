# beni foundation

# Onboarding comment review
- [x] Simplify setup copy and badges; place code actions together; replace destination choice with SMS guidance
- [x] Start a separate walkthrough guide and verify mobile flow without external actions
- [ ] Clarify whole-page “remove” comment — waiting for the intended element

# Conversational mobile demo (staged review)
- [x] Stage 1: Opening screen, visual avatar and static bubbles; only two entry actions, no metadata
- [x] Stage 2: Phone, code, name/style and destination screens; temporary state and simulated Messages
- [x] Text-first onboarding (from Instinct research): phone, code and name on the web; user sends the first text; contact card, care plan upload (file name only, never read), first task, hold approval and reply style happen in the thread
- [x] Screens restructured from the Instinct screenshots: sign in, code, basics, insurance PDF review and connect, channel, then an Apple-style iMessage or SMS thread
- [x] Review round (Dec 2026): Instinct-based spacing and field states, no circle logo or back button, iMessage-style opening texts, country code dropdown, number pad with From Messages, plan card review, no channel step, Messages screens sized from iOS 26 screenshots. Choose PDF shows a fictional plan and opens no file
- [x] Review round 2 (Dec 2026): sized to iPhone 17 (402×874 pt), shorter sign-in small print, empty attach area with Choose plan, Blue Cross Blue Shield of Massachusetts plan name and logo, member and employer names on the plan card, no demo wording on screen. Choosing a plan still opens no file
- [ ] Stage 3: Rest of the conversational flow (connections, notifications, richer cards) — waits for review of the text-first thread
- [ ] Stage 4: Edge states, chat controls and final accessibility — waits for Stage 3 review
 
# Insurance upload audit (real app, Dec 2026; found by code review, not fixed)
- [ ] Onboarding never asks to confirm an uploaded plan, so the text agent finds no active plan and reports "no plan uploaded yet"
- [ ] Onboarding treats any plan row as "PDF uploaded", including failed or still-processing files
- [ ] A plan left on "processing" after an interrupted read cannot be retried
- [ ] Changing plans closes the uploader when reading fails, so the error shows only in the documents list
- [ ] File check covers only the .pdf name ending and 20 MB limit; empty or renamed files fail late

# Mobile onboarding walkthrough
- [x] Keep real account setup separate from the public, temporary-state onboarding demo
- [x] Verify realistic demo phone entry, document selection, Messages preview and restart without accounts or external actions
- [x] Flatten decorative containers and replace vague copy with literal instructions and emoji cues
- [x] Apply iPhone-friendly safe areas, text sizes and thumb-friendly controls; verify the walkthrough
- [x] Create a playful no-save demo with short guided steps and iPhone Messages instructions
- [x] Verify mobile walkthrough, back/restart, no-save behavior, and account link
 
# Calendar usability and accessibility
- [x] Restrict linked Google calendar reads and exports to Julie’s verified account
- [x] English dates and 12-hour local times across Beni; remove decorative page slogans
- [x] Default weekly timeline, daily timeline, interactive month grid and event details
- [x] Daily availability within customizable 8 AM–8 PM hours, excluding busy/past periods and gaps below 30 minutes
- [x] Accessible slot-to-hold workflow with duration; preserve explicit Google export approval
- [x] Test calendar rules, private access, real refresh, hold persistence, and desktop/mobile layouts

# beni foundation (completed)
- [x] Editorial landing page and messaging preview
- [x] Profile sign-in and three-step onboarding
- [x] Private insurance PDF upload and stored preferences
- [x] Benefits dashboard and settings
- [x] Separate demo and messaging connection state
- [x] Desktop/mobile public flow and five safeguard/routing tests
- [x] Signed-in PDF upload, extraction and persistent benefit readback verified

# benefits hub expansion
- [x] Database: calendar hold details, plan effective dates, notification settings
- [x] Authenticated shell: collapsible sidebar (desktop) + bottom nav (mobile)
- [x] Home dashboard: insurance overview, hidden perks, upcoming care, calendar card, beni suggestions
- [x] My Benefits page: search, category filters, coverage indicators, hidden perks filter, detail view
- [x] My Calendar page: month/week/day views, holds, beni assistant panel, honest not-connected state
- [x] My Care page: upcoming / completed / reminders, add and confirm visits
- [x] Activity page: chronological beni activity feed with message preview
- [x] Settings page: personal info, notifications, documents, connected accounts, privacy
- [x] Rule tests: hold ≠ booked, consent gating, coverage indicators

# insurance intelligence + text agent (Claude API, Linq v3)
- [x] extract-plan: Lovable AI reads the uploaded PDF; only page-cited benefits are stored
- [x] agent: one agent for Linq texts and the /demo web-chat fallback, grounded in stored plan data (`src/lib/server/agent.server.ts`)
- [x] calendar holds and visit logs only after an explicit "yes" (`profiles.pending_action`)
- [x] send-nudge: welcome, school break, unused benefit, appointment, post-visit check-in; consent and notification switches enforced
- [x] linq-webhook: Standard Webhooks signature check, event de-duplication, STOP/START (`src/routes/api/public/linq-webhook.ts`)
- [x] realtime refresh so changes made by text appear on the site
- [ ] Lovable schema change applied (see AGENTS.md → Backend integration)
- [x] ANTHROPIC_API_KEY and LINQ_WEBHOOK_SECRET saved securely
- [ ] Linq outbound configuration — requires LINQ_API_TOKEN and LINQ_FROM_NUMBER for the current text agent
- [ ] Linq webhook subscription registered for `message.received`
- [x] Linq connection check and test text on /demo; webhook de-duplication on `linq_webhook_receipts`; unknown or opted-out numbers get a setup hint
- [ ] End-to-end check with a public sample plan

# real integrations
- [x] Switch calendar reads to Julie's shared connector, unlink personal OAuth client, and verify signed-in primary-calendar events, availability, refresh and mobile layout; 14 checks passed
- [x] Restore existing Google connector OAuth controls, secure per-user event/availability reads and explicitly approved export
- [x] Verify signed-in Google consent launch, canceled consent stays disconnected, persisted Beni approval, export cancellation and desktop/mobile controls; 13 relevant tests pass
- [ ] Verify an explicitly approved export to Julie's shared calendar — requires an appointment the user wants to publish to the shared calendar; real event reads and availability verified
- [x] Linq consent-gated test message and appointment reminders — built in `src/lib/server/nudge.server.ts` (secrets still to set)
- [x] Signed Linq reply webhook, private history and AI responses — built in `src/routes/api/public/linq-webhook.ts` + `src/lib/server/agent.server.ts`; extend these rather than adding a second webhook or agent
- [ ] Verify real integrations and document credential/setup blockers

Not started: provider search beyond the providers table.

# insurance management
- [x] Save the provided Linq webhook signing secret securely
- [x] Provide production signed Linq webhook URL
- [ ] Activate externally reachable webhook — blocked until Beni is published and Linq subscription is registered
- [x] Prominent My Insurance navigation, dashboard actions and private PDF review
- [x] Real extraction with citations, retry and explicit active-plan confirmation
- [x] One active plan across benefits, recommendations and text agent; preserve history
- [x] Verify actual PDF upload, extraction, replacement and refresh end-to-end; 25 tests pass; fictional fixtures removed

# Activity, calendar, reminders (Nov 2026 brief)
- [x] P1: Text Beni (Activity + dashboard), Ask Beni removed, top + Add Appointment, status choice, benefit → Find time / Remind me
- [x] P1: Verified insurance benefits with page citations and recent real Linq text round-trips
- [x] P2: Recurring reminders (create/edit/pause/complete/delete), 15-minute sender honoring consent and hours
- [ ] P2: "What Am I Missing?" AI analysis and prominent dashboard recommendations
- [ ] P3: Judge demo mode, dashboard polish
