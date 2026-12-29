# Beni mobile-browser onboarding demo

## Scope

Replace `/onboarding-demo` with a playful, phone-first conversation prototype. This is a mobile-browser experience, not an installable or fully functioning phone app. Do not change the homepage, authenticated onboarding, dashboard, calendar, insurance processing, or live messaging integrations.

The current demo uses the shared `SetupFlow`. Give the replacement its own presentation so real account setup remains untouched. Reuse Beni’s existing `b.` avatar, voice, and benefits/calendar/care use cases.

No accounts, real SMS, authentication codes, provider connections, notifications, uploads, bookings, or purchases. Personal entries remain in temporary page state; reset or reload clears them. Use one small “Demo” label, explicit simulated permission sheets, and sample labels on fictional findings rather than repeated disclaimers. Do not describe fictional benefits as the user’s actual coverage.

## Existing design system to reuse

- Colors: `background/foreground` forest and cream; `primary/primary-foreground` for prominent actions and inverted full-screen compositions; `accent/accent-foreground`, `card/card-foreground`, `secondary/secondary-foreground`, `muted-foreground`, `border`, and `ring` for supporting surfaces and focus. Reuse `message/message-foreground` for conversation bubbles. Check any sent-bubble combination for AA contrast; use another existing pair if needed.
- Typography: Instrument Serif display and DM Sans body; reuse the existing 38px mobile heading, 48px wordmark scale, 16–17px readable body/input sizes, and existing supporting sizes.
- Geometry: existing spacing scale, `--radius` and radius variants, pill buttons, `.phone-avatar` circle, and `.bubble` message shapes.
- Controls: existing `Button`, `Input`, `InputOTP`, `Select`, `Drawer`, `Sheet`, `Dialog`, `Switch`, `Card`, and `ScrollArea`. Compose or locally restyle them; do not globally change shared controls.
- Content: Beni’s existing dental, vision, preventive care, benefits review, and finding-time examples. Keep the existing lowercase wordmark and conversational tone.

No new colors, fonts, tokens, avatar art, decorative gradients, marketing sections, website navigation, or footer.

## Five screens before chat

| Screen | Content and action | One playful interaction | Existing elements reused |
|---|---|---|---|
| 1. Open | One headline, “Get started,” and “I already have an account.” Bubbles such as “What dental benefits do I have?”, “Help me find time for care,” and “What should I check before break?” | Oversized `b.` peeks from below and follows the pointer. Drag/flick bubbles with lightweight collisions; tapping chooses the first chat message. | `.phone-avatar`, `.bubble`, display type, Button, background/foreground and primary pairs. |
| 2. Phone | “Where should I text you?” Country selector, one phone field, live formatting, “Send my code.” Plain consent with frequency, rates, STOP/HELP and Terms/SMS Terms/Privacy sheets. | Avatar leans and nods as digits appear; action fills as the number becomes valid. | Input, Select, Button, Dialog, existing phone normalization/display rules, accent and primary pairs. |
| 3. Code | Six digits; paste and SMS-autofill-compatible field; auto-check on digit six. Change number, resend after 30 seconds. `123456` succeeds, `000000` fails, `999999` expires. | Avatar looks away; digits drop into slots; successful slots visually merge into a checked bubble. Wrong code shakes once and clears. | InputOTP, Button, `.bubble`, border/ring and message pairs. |
| 4. Name and style | Live “Hey, Sam” greeting; then “Keep it short,” “Give me details,” or “Make it fun,” each previewing the same message. Default “Make it fun”; Skip available. | Greeting responds to typing, then style options slide up and the avatar reacts. | Input, Button, existing card/radius styles, display font and accent pair. |
| 5. Where to text | “Messages” or “Right here in the app.” “You can switch any time. Your conversation comes with you.” Messages opens a simulated contact/first-text sheet with Save contact, Open Messages and Didn’t open?/Copy number. | Cards tilt on press; avatar hops toward the choice and the chosen card expands into chat. | Card, Button, Drawer, existing radius/spacing, `b.` avatar, primary and secondary pairs. |

Both destinations enter the same local chat. Contact saving and opening Messages are simulated, not real `sms:` links or contact downloads. Copy uses a clearly identified sample number, never Julie’s real number. “I already have an account” opens a simulated returning-user path without real sign-in.

Terms links open calm prototype sheets identifying their demo role; do not invent binding policies or claim legal acceptance. Consent is unchecked by default and never changes real text consent. A skip/use-chat alternative keeps optional messaging setup from becoming a dead end.

## Conversational setup: one ask, one useful result

All remaining moments live in one chat, not additional onboarding pages. Loop: ask one thing → accept or skip → short confirmation → useful result → next question.

| Moment | Conversation and behavior | Playful interaction | Reuse |
|---|---|---|---|
| First run | Selected opening bubble becomes the user’s first text and gets a direct response. Otherwise greet by name and offer benefits, finding time, or care chips. Always allow typing. | Reply chips arrive sequentially and become sent bubbles when tapped; avatar settles in the header. | `.bubble`, avatar, Button, Input, message and primary pairs. |
| First connection | Offer a sample insurance document connection to explain benefits. Connect/Not now; calm sheet explains reads, limits and disconnecting; individually toggle simulated permissions. | Two existing emoji/service marks snap together after simulated success, outside the permission sheet. | Card, Drawer, Switch, Button, accent pair. |
| First useful moment | Connected path reveals a fictional, page-referenced benefit, for example “2 preventive dental visits per year” from a sample plan. Skipped path asks one care question or offers a sample file, then gives useful next-step guidance without coverage claims. | Flip-to-reveal card with equivalent “Show me” button; key fact in existing large type. No celebration for unclear/not-covered outcomes. | Card, Button, display type, primary and message pairs. |
| Notifications | Only after the finding: ask whether to receive updates about that finding. Yes opens a clearly simulated system-style prompt; No moves on. | Quiet confirmation, not celebratory permission motion. | Dialog, Button, Switch, background/foreground. |
| Optional second connection | Offer sample Google Calendar only when finding a time is relevant. Read-only sample busy times yield available windows; skip remains valid. Never access Julie’s linked calendar. | Brief joined-mark success, followed immediately by a useful sample time window. | Connection card, Drawer, existing accent pair. |
| First approval | Prepare a tentative calendar hold or reminder, with plain summary of action, cost if any, and changes. Approve/Change something/Not now. Confirm only after approval. | Deliberately calm card; no playful binding-action animation. All changes are local simulations, never provider bookings. | Card, Button, Dialog, existing text/border tokens. |
| Finish | “You’re set” card with first name and texting style only; closing text explains what the demo is watching. Share preview excludes phone, account, policy, prices and health details. | Card settles into the conversation; sharing stays a local preview unless the user explicitly invokes device sharing later. | Card, Button, avatar, display/body type and primary pair. |

Sample data lives in separate editable fixtures, not the live backend. If no useful finding exists, say so plainly and ask one helpful question. When the user goes off script, answer supported Beni topics first; for unsupported questions, explain the prototype’s limit without pretending to use live AI, then offer a relevant continuation.

## Chat controls and supporting states

- Header: search left, Beni avatar centered, menu right. Tapping avatar opens demo settings: connections, notifications, texting destination/style, what Beni knows, delete/reset demo data.
- History: agent left/user right, centered session timestamps, small Read label after simulated receipt, reactions, and text/photo/file/voice-note/link previews.
- Composer: plus opens simulated Camera, Photos and Files; Message field; microphone becomes Send when text exists. Recording preview includes cancel, stop, waveform, timer and send, without microphone/camera permissions or uploading personal media.
- Swipe right opens topic-grouped past conversations; provide a visible history button and searchable local history.
- STOP pauses simulated texts immediately; HELP gives plain demo instructions; “talk to a person” states no live handoff occurs; “what do you know about me?” shows only current temporary demo entries.
- Offline messages stay local and show “Not sent. Tap to retry.” Retry cannot duplicate messages. Failed connection offers Retry/Skip. Denied permission continues without it and explains settings.
- Simulated close/resume retains the same point while this page stays loaded. Actual reload/tab closure clears personal data, preserving the established account-free privacy rule rather than persisting phone numbers or transcripts.
- Long-press avatar opens a demo panel: jump to a step, connected/skipped paths, good/bad/no finding, error/offline states, simulate close/resume, reset. Provide an accessible menu alternative. Label its findings as sample data.

## New flow-specific compositions

1. MobileDemoShell: phone-sized browser canvas, safe areas, keyboard-aware actions and push/back transitions.
2. TravelingBeniAvatar and BubblePlayground: existing avatar/bubbles with transform-only motion and bounded dragging.
3. PhoneCodeSteps and NameStyleStep: compose existing input, OTP, select and button controls.
4. TextDestinationSheet: simulated contact and Messages guidance.
5. DemoConversation: history, composer, reply chips and local conversation state.
6. DemoConnectionCard, UsefulRevealCard and ApprovalCard: existing card/buttons/sheets with flow-specific behavior.
7. DemoSettings and DemoControlPanel: existing drawers/dialogs/switches.
8. Separate conversation script, sample fixtures and pure transition rules.

## Technical details and accessibility

Keep the existing TanStack route and title metadata. Place the new demo modules separately from shared real onboarding; scope styles to the demo. No backend schema, secrets, integrations, AI model calls or browser persistence.

Use one continuously mounted avatar across steps. Transform/opacity transitions of about 250–450ms, with tap feedback under 100ms; no animation delays input. Use pointer events and bounded transforms for the opening bubbles, not a physics dependency. Typing delays of 700–1500ms are cancelable/skippable; clean up pending timers on reset/navigation. Long-task status reflects simulated stages and remains stoppable.

Design at 390×844 and verify 360×800; larger previews use a plain centered phone-sized frame. Respect safe-area insets and visible viewport changes; scroll focused fields and keep primary actions above the keyboard where browser APIs support it. Do not promise native keyboard or haptic behavior from a browser.

At least 44px targets, visible focus, accessible field/error labels, live announcements for new messages and full readable history. Every gesture has a button alternative. Reduced motion replaces movement with fades/static tappable bubbles; no error shake when reduced motion is requested. Feature-detect optional haptics; sound off. Verify AA contrast for each used token pairing.

## Build order and review pauses

1. Open screen and continuous avatar: implement and check drag/tap/static alternatives, then pause for review.
2. Screens 2–5: implement code states, live name/style and simulated Messages path; check both destinations, then pause.
3. Chat flow: implement connected/skipped paths through finding, notifications, optional calendar, approval and finish; check both paths, then pause.
4. Edge states and controls: add history, attachments/voice previews, settings, demo panel, offline/retry/keywords, accessibility and final checks; pause for final review.

Each approval starts only its phase; do not proceed beyond a requested review pause automatically.

## Verification

Add small tests for phone/code validity, code expiry/resend, tone selection, one-ask progression, skip-not-reasked behavior, permission failure, approval gating, STOP/HELP, retry deduplication and reset isolation.

Browser-check 390×844, 360×800 and a larger preview frame; opening-message carryover, code success/wrong/expired, both destinations, connected/skipped/no-finding branches, declined permissions, approvals, settings, history, reduced motion and button alternatives. Assert no account creation, uploads, real messages, provider calls or private calendar access. Use the platform’s build check after changes. Physical iPhone/Android keyboard and haptics remain separately unverified unless tested on real devices.
