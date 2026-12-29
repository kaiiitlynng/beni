# Beni mobile-browser onboarding demo

## Scope

Replace `/onboarding-demo` only with a playful mobile-browser conversation prototype, not an installable app. Leave the homepage, real onboarding, dashboard and integrations untouched.

The current demo shares `SetupFlow`; isolate its replacement to leave real onboarding untouched. Reuse Beni’s `b.` avatar, voice and benefits/calendar/care use cases.

Simulate accounts, codes, SMS, connections, permissions and notifications; no real uploads, bookings or purchases. Temporary entries clear on reset/reload. Use one Demo label, simulated permission labels and sample finding labels—not repeated disclaimers or actual coverage claims.

## Existing design system

Reuse forest/cream `background/foreground`, `primary/primary-foreground` for bold inverted screens, `accent/accent-foreground`, `card/card-foreground`, `secondary/secondary-foreground`, `muted-foreground`, `border`, `ring` and `message/message-foreground`. Check sent-bubble contrast and choose another existing pair if needed.

Reuse Instrument Serif and DM Sans, existing 38px headings/48px wordmark scale, 16–17px inputs/body, spacing scale, radius variants, pill buttons, `.phone-avatar` and `.bubble`. Controls: Button, Input, InputOTP, Select, Drawer, Sheet, Dialog, Switch, Card and ScrollArea. Restyle only within this flow.

Keep Beni’s dental, vision, preventive-care, benefits-review and finding-time content. No new tokens, fonts, colors, avatar art, gradients, website navigation or footer.

## Five screens before chat

| Screen | Content and action | One playful interaction | Existing elements reused |
|---|---|---|---|
| 1. Open | One headline, “Get started,” and “I already have an account.” Bubbles such as “What dental benefits do I have?”, “Help me find time for care,” and “What should I check before break?” | Oversized `b.` peeks from below and follows the pointer. Drag/flick bubbles with lightweight collisions; tapping chooses the first chat message. | `.phone-avatar`, `.bubble`, display type, Button, background/foreground and primary pairs. |
| 2. Phone | “Where should I text you?” Country selector, one phone field, live formatting, “Send my code.” Plain consent with frequency, rates, STOP/HELP and Terms/SMS Terms/Privacy sheets. | Avatar leans and nods as digits appear; action fills as the number becomes valid. | Input, Select, Button, Dialog, existing phone normalization/display rules, accent and primary pairs. |
| 3. Code | Six digits; paste and SMS-autofill-compatible field; auto-check on digit six. Change number, resend after 30 seconds. `123456` succeeds, `000000` fails, `999999` expires. | Avatar looks away; digits drop into slots; successful slots visually merge into a checked bubble. Wrong code shakes once and clears. | InputOTP, Button, `.bubble`, border/ring and message pairs. |
| 4. Name and style | Live “Hey, Sam” greeting; then “Keep it short,” “Give me details,” or “Make it fun,” each previewing the same message. Default “Make it fun”; Skip available. | Greeting responds to typing, then style options slide up and the avatar reacts. | Input, Button, existing card/radius styles, display font and accent pair. |
| 5. Where to text | “Messages” or “Right here in the app.” “You can switch any time. Your conversation comes with you.” Messages opens a simulated contact/first-text sheet with Save contact, Open Messages and Didn’t open?/Copy number. | Cards tilt on press; avatar hops toward the choice and the chosen card expands into chat. | Card, Button, Drawer, existing radius/spacing, `b.` avatar, primary and secondary pairs. |

Both destinations enter the same local chat. Contact saving and opening Messages are simulated, not real `sms:` links or contact downloads. Copy uses a clearly identified sample number, never Julie’s real number. “I already have an account” opens a simulated returning-user path without real sign-in.

Terms links open calm prototype sheets, not invented binding policies. Consent starts unchecked and never changes real consent. Skip/use-chat alternatives prevent dead ends.

## Conversational setup: one ask, one useful result

All remaining moments live in one chat, not additional onboarding pages. Loop: ask one thing → accept or skip → short confirmation → useful result → next question.

| Moment | Content and interaction | Existing reuse |
|---|---|---|
| First run | Send the chosen opening bubble and answer it directly; otherwise greet by name with benefits/time/care chips. Chips spring in and become sent bubbles; avatar settles in header. Typing always works. | Avatar, bubbles, Button, Input, message/primary pairs. |
| First connection | Sample insurance connection: Connect/Not now, calm reads/limits/disconnect sheet, individually toggled simulated permissions. Joined emoji marks snap together after success, not inside permissions. | Card, Drawer, Switch, accent pair. |
| Useful moment | Flip card plus “Show me.” Large fictional page-referenced benefit, e.g. “2 preventive dental visits per year.” Skipped path uses a sample file or one care question to give guidance, never actual coverage claims. Unclear/not-covered news stays calm. | Card, Button, display type, primary/message pairs. |
| Notifications | After the finding, ask about updates. Yes opens a clearly simulated system-style prompt; No continues. Quiet confirmation. | Dialog, Button, Switch. |
| Optional second connection | Offer sample Google Calendar only when finding time helps. Show sample availability after connection; skip works. Never read Julie’s calendar. Joined marks animate briefly. | Connection card, Drawer, accent pair. |
| Approval | Prepare a tentative hold/reminder. Plain summary of action, cost if any and changes; Approve/Change something/Not now. Confirm only after approval. No playful binding-action motion or real provider booking. | Card, Button, Dialog, border/text tokens. |
| Finish | Small “You’re set” card with first name/style only; closing text explains demo watching. Card settles in chat. Local share preview excludes contact, account, health, policy and price details; no external sharing. | Card, avatar, Button, primary pair. |

Keep sample data separate from live data. No finding: say so and ask one helpful question. Answer supported off-script topics first; acknowledge unsupported requests without pretending to use live AI.

## Chat controls and edge states

- Header: search left, avatar center, menu right. Avatar opens settings for connections, notifications, destination/style, temporary knowledge and reset.
- Agent/user bubbles, session timestamps, simulated Read status, reactions, photo/file/link/voice previews. Swipe right opens searchable topic history; include a history button.
- Composer: plus opens simulated Camera/Photos/Files; mic becomes Send with text. Recording preview supports cancel, stop, waveform, timer and send; no device permissions or uploads.
- STOP pauses simulated texts; HELP provides instructions; “talk to a person” explains there is no live handoff; “what do you know about me?” shows temporary entries.
- Offline: “Not sent. Tap to retry,” with no duplicate sends. Failed connections offer Retry/Skip. Denied permissions never block completion.
- Simulated close/resume keeps the current point while the page stays loaded. Actual reload/tab closure clears personal data rather than persisting phone numbers or transcripts.
- Long-press avatar opens controls for step jumping, connected/skipped paths, good/bad/no findings, errors/offline, close/resume and reset. Include an accessible menu alternative; label fixtures as sample data.

## New compositions and technical details

Flow-specific compositions, all built from existing tokens/controls:
1. MobileDemoShell: phone-sized canvas, safe areas, keyboard-aware actions and push/back transitions.
2. TravelingBeniAvatar/BubblePlayground: existing avatar and bubbles, bounded pointer dragging and transform motion.
3. PhoneCodeSteps/NameStyleStep: existing inputs, OTP, select and buttons.
4. TextDestinationSheet: simulated contact/Messages guidance.
5. DemoConversation: history, composer, chips and local state.
6. DemoConnectionCard/UsefulRevealCard/ApprovalCard: existing cards, buttons and sheets.
7. DemoSettings/DemoControlPanel: drawers, dialogs and switches.
8. Separate editable conversation script, sample fixtures and pure transition rules.

Keep the TanStack demo route and metadata; isolate modules/styles from real onboarding. No backend changes, secrets, integrations, model calls or browser persistence. Use one mounted avatar, bounded transforms rather than a physics dependency, and cancelable timers cleaned up on reset/navigation.

## Motion and accessibility

Design at 390×844, verify 360×800, and show a plain centered phone-sized frame in larger previews. Respect safe areas, visible viewport changes and focused-field scrolling; keep actions above the keyboard where supported. Do not promise native browser keyboard/haptic behavior.

250–450ms spring-like transitions, tap feedback under 100ms, input never blocked. Typing indicators last 700–1500ms and can be skipped; simulated task statuses stay stoppable. At least 44px targets, visible focus, labels/errors, readable message history and live announcements. All gestures have button alternatives. Reduced motion uses fades/static bubbles and suppresses the wrong-code shake. Feature-detect optional haptics; sound off. Check AA contrast for every used token pair.

## Build order and review pauses

1. Open screen and continuous avatar: implement and check drag/tap/static alternatives, then pause for review.
2. Screens 2–5: implement code states, live name/style and simulated Messages path; check both destinations, then pause.
3. Chat flow: implement connected/skipped paths through finding, notifications, optional calendar, approval and finish; check both paths, then pause.
4. Edge states and controls: add history, attachments/voice previews, settings, demo panel, offline/retry/keywords, accessibility and final checks; pause for final review.

Each approval starts only its phase; do not proceed beyond a requested review pause automatically.

## Verification

Add small tests for phone/code validity, code expiry/resend, tone selection, one-ask progression, skip-not-reasked behavior, permission failure, approval gating, STOP/HELP, retry deduplication and reset isolation.

Browser-check 390×844, 360×800 and a larger preview frame; opening-message carryover, code success/wrong/expired, both destinations, connected/skipped/no-finding branches, declined permissions, approvals, settings, history, reduced motion and button alternatives. Assert no account creation, uploads, real messages, provider calls or private calendar access. Use the platform’s build check after changes. Physical iPhone/Android keyboard and haptics remain separately unverified unless tested on real devices.
