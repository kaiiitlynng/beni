import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toE164 } from '@/lib/agent-rules';
import { smsHref } from '@/lib/beni-number';

export type SetupPatch = { first_name?: string; phone?: string; current_city?: string; interests?: string[]; sms_consent?: boolean; onboarding_complete?: boolean };
export type SetupInitial = { first_name: string; phone: string; current_city: string; interests: string[]; sms_consent: boolean };

const steps = ['details', 'insurance', 'care', 'Messages'];
const interests = ['dental', 'vision', 'mental health', 'preventive care', 'physical therapy'];
const interestEmoji = ['🦷', '👓', '🧠', '🌱', '🏃'];
const titles = ['Set up Beni', 'Enter your name and mobile number', 'Add your insurance', 'Choose care interests', 'Text Beni from your iPhone', 'Setup complete'];
const descriptions = [
  'Four steps, about 2 minutes. You finish by sending Beni your first text.',
  'Beni matches your texts to your account by this number, so use the phone you text from.',
  'Upload the PDF from your insurer. Beni lists the benefits it finds for you to review before anything is activated.',
  'Select the topics you want help with. You can skip this and change it later in Settings.',
  'Beni uses the Messages app already on your iPhone. There is no other app to install.',
  'Your answers are saved. You can change any of them in Settings.',
];
const FIRST_TEXT = 'hi beni';
const INVALID_PHONE = 'Enter a 10-digit US number, or start with + and your country code.';

/** +14155550100 → (415) 555-0100; other countries stay in international form. */
export function displayPhone(raw: string | null | undefined): string {
  const e164 = toE164(raw);
  if (!e164) return raw ?? '';
  const us = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return us ? `(${us[1]}) ${us[2]}-${us[3]}` : e164;
}

function contactCard(number: string) {
  const card = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;beni;;;', 'FN:beni', `TEL;TYPE=CELL:${number}`, 'END:VCARD'].join('\n');
  return `data:text/vcard;charset=utf-8,${encodeURIComponent(card)}`;
}

/** Account setup. Every step saves through onSave; texts are allowed only by the unchecked-by-default consent box. */
export function SetupFlow({ initial, complete, beniNumber, hasPlan, textReceived, upload, onSave, onDone, onClose, demo = false }: {
  initial: SetupInitial; complete: boolean; beniNumber: string | null; hasPlan: boolean; textReceived: boolean;
  upload: ReactNode; onSave: (patch: SetupPatch) => Promise<string | null>; onDone: () => void; onClose: () => void; demo?: boolean;
}) {
  const [step, setStep] = useState(complete ? 5 : 0);
  const [name, setName] = useState(initial.first_name);
  const [phone, setPhone] = useState(displayPhone(initial.phone));
  const [city, setCity] = useState(initial.current_city);
  const [selected, setSelected] = useState<string[]>(initial.interests);
  const [consent, setConsent] = useState(initial.sms_consent);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) heading.current?.focus();
    mounted.current = true;
  }, [step]);

  const beniE164 = toE164(beniNumber);
  const textLink = smsHref(beniE164, FIRST_TEXT);
  const go = (to: number) => { setError(''); setStep(to); };
  async function save(patch: SetupPatch, then?: () => void) {
    setBusy(true); setError('');
    const failure = demo ? null : await onSave(patch);
    setBusy(false);
    if (failure) { setError(failure); return false; }
    then?.();
    return true;
  }
  function saveDetails(e: React.FormEvent) {
    e.preventDefault();
    const e164 = toE164(phone);
    if (!e164) { setError(INVALID_PHONE); return; }
    setPhone(displayPhone(e164));
    void save({ first_name: name.trim(), phone: e164, current_city: city.trim() }, () => go(2));
  }
  async function changeConsent(allowed: boolean) {
    if (await save({ sms_consent: allowed })) setConsent(allowed);
  }
  async function copyNumber() {
    if (!beniE164) return;
    try { await navigator.clipboard.writeText(beniE164); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  }

  return <main className="setup-page">
    <header className="setup-header">
      <span className="wordmark">beni.</span>
      <span className="setup-label">{demo ? 'Setup demo' : 'Account setup'}</span>
      <Button variant="ghost" className="min-h-11" aria-label="Close account setup" onClick={onClose}>Close</Button>
    </header>
    <section className="setup-walkthrough" aria-label="Account setup">
      {step > 0 && step < 5 && <><p className="setup-kicker">Step {step} of 4</p><ol className="setup-progress" aria-label="Setup progress">{steps.map((label, i) => <li key={label} aria-current={step === i + 1 ? 'step' : undefined}><span>{step > i + 1 ? '✓' : i + 1}</span> {label}</li>)}</ol></>}
      <div className="setup-content" key={step}>
        <span className="setup-emoji" aria-hidden="true">{['👋', '✍️', '📄', '🌱', '💬', '🙌'][step]}</span>
        <h1 ref={heading} tabIndex={-1} className="setup-title">{demo && step === 5 ? 'Walkthrough complete' : titles[step]}</h1>
        <p className="setup-description">{demo && step === 0 ? 'Walk through four steps, from your mobile number to your first conversation in Messages.' : demo && step === 2 ? 'Choose a PDF from Files to try the document-selection step.' : demo && step === 5 ? 'Here are the choices you tried. Restart to walk through setup again.' : descriptions[step]}</p>
        {step === 0 && <ol className="setup-roadmap">
          {[['✍️', 'Your name and mobile number', 'So Beni knows which texts are yours.'], ['📄', 'Your insurance PDF', 'Optional now. You can add it later.'], ['🌱', 'Care interests', 'Topics such as dental or vision.'], ['💬', 'Your first text to Beni', 'Sent from Messages on your iPhone.']].map(([emoji, title, detail], i) => <li key={title}><span aria-hidden="true">{emoji}</span><div><strong>{i + 1}. {title}</strong><p>{detail}</p></div></li>)}
        </ol>}
        {step === 1 && <form id="setup-details" noValidate onSubmit={saveDetails} className="space-y-5 mt-7">
          <label className="field">First name<Input autoComplete="given-name" autoCapitalize="words" enterKeyHint="next" required maxLength={60} value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="field">Mobile number<Input type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" placeholder="(415) 555-0100" required maxLength={24} aria-describedby="setup-phone-help" aria-invalid={error === INVALID_PHONE} value={phone} onChange={e => { setPhone(e.target.value); setError(''); }} /></label>
          <p id="setup-phone-help" className="setup-small-note">{demo ? 'Use the number on your iPhone to try how setup checks and formats it.' : 'Entering your number does not sign you up for texts. You choose that in step 4.'}</p>
          <label className="field">City (optional)<Input autoComplete="address-level2" enterKeyHint="done" placeholder="e.g. Berkeley" maxLength={100} value={city} onChange={e => setCity(e.target.value)} /></label>
        </form>}
        {step === 2 && <div className="mt-7">{upload}<p className="setup-tip">On iPhone, save the PDF to Files first, then tap <strong>browse files</strong> and choose it.</p></div>}
        {step === 3 && <>
          <div className="setup-interests" aria-label="Care interests">{interests.map((interest, i) => <button type="button" key={interest} aria-pressed={selected.includes(interest)} onClick={() => setSelected(values => values.includes(interest) ? values.filter(value => value !== interest) : [...values, interest])}><span aria-hidden="true">{interestEmoji[i]}</span>{interest}<span aria-hidden="true">{selected.includes(interest) ? '✓' : '+'}</span></button>)}</div>
          <p className="setup-tip">{selected.length ? `${selected.length} ${selected.length === 1 ? 'interest' : 'interests'} selected.` : 'No interests selected.'}</p>
        </>}
        {step === 4 && <ol className="setup-ios">
          <li><span>1.</span><div>
            <label className="setup-consent"><input type="checkbox" checked={consent} disabled={busy} onChange={e => void changeConsent(e.target.checked)} /><span>{demo ? 'Try allowing texts at ' : 'Beni can text me at '}{displayPhone(phone)}<small>Replies to your questions, plus reminders about your benefits and appointments. Message frequency varies. Message and data rates may apply. Reply STOP to stop or HELP for help. You can use Beni without texts.</small></span></label>
          </div></li>
          <li><span>2.</span><div><strong>Send Beni your first text</strong>
            {demo ? <>
              <p>In real setup, Open Messages prepares “{FIRST_TEXT}” for Beni. You tap the send arrow yourself; replies stay in that conversation.</p>
              <Button type="button" disabled={!consent} className="w-full mt-4 min-h-12" onClick={() => setPreview(true)}>💬 Preview Messages</Button>
              {!consent && <p>Try the checkbox above to continue.</p>}
              {preview && <div className="mt-5 space-y-3" aria-label="Messages preview"><p className="setup-small-note">Example conversation</p><p className="bubble bubble-sent">{FIRST_TEXT}</p><p className="bubble">Hi {name.trim() || 'there'}! What would you like help with?</p></div>}
            </> : textLink && beniE164 ? <>
              <p>Messages opens with “{FIRST_TEXT}” already typed. Tap the send arrow. Beni replies in the same conversation.</p>
              {consent ? <Button asChild className="w-full mt-4 min-h-12"><a href={textLink} aria-label={`Open Messages to text Beni at ${displayPhone(beniE164)}`}><span aria-hidden="true">💬</span>Open Messages</a></Button> : <Button type="button" disabled className="w-full mt-4 min-h-12"><span aria-hidden="true">💬</span>Open Messages</Button>}
              {!consent && <p>Check the box in step 1 first.</p>}
              <p>Not on your iPhone right now? Text “{FIRST_TEXT}” to {displayPhone(beniE164)}. <button type="button" className="setup-inline-button" onClick={() => void copyNumber()}>{copied ? 'Copied' : 'Copy number'}</button></p>
            </> : <p>Beni’s number isn’t available right now. You can text Beni later from your dashboard.</p>}
          </div></li>
          {(demo || beniE164) && <li><span>3.</span><div><strong>Keep the conversation easy to find</strong>
            <p>{demo ? "Add Beni’s number to Contacts" : <a className="setup-inline-button" href={contactCard(beniE164!)} download="beni.vcf">Add beni to Contacts</a>} so texts show the name instead of a number. In Messages, touch and hold the conversation and tap Pin.</p>
          </div></li>}
        </ol>}
        {step === 4 && !demo && <p role="status" className="setup-status">{textReceived ? '✅ Beni received your text. Look for the reply in Messages.' : consent && textLink ? '⏳ Waiting for your first text. This updates when it arrives.' : ''}</p>}
        {step === 5 && <dl className="setup-summary"><div><dt>Name</dt><dd>{name.trim() || 'Not entered'}</dd></div><div><dt>Mobile</dt><dd>{displayPhone(phone) || 'Not entered'}</dd></div><div><dt>City</dt><dd>{city.trim() || 'Not entered'}</dd></div><div><dt>Insurance</dt><dd>{hasPlan ? (demo ? 'PDF selected' : 'PDF uploaded') : 'Not added yet'}</dd></div><div><dt>Care interests</dt><dd>{selected.length ? selected.join(', ') : 'None selected'}</dd></div><div><dt>Texts</dt><dd>{demo ? (preview ? 'Messages previewed' : 'Not previewed') : consent ? (textReceived ? 'Allowed · first text received' : 'Allowed') : 'Not allowed'}</dd></div></dl>}
        {error && <p role="alert" className="setup-error">{error}</p>}
      </div>
      <div className="setup-actions">
        {step === 0 && <Button size="lg" className="w-full" onClick={() => go(1)}>Start</Button>}
        {step === 1 && <Button size="lg" className="w-full" type="submit" form="setup-details" disabled={busy || !name.trim() || !phone.trim()}>{busy ? 'Saving…' : 'Continue'}</Button>}
        {step === 2 && <Button size="lg" className="w-full" onClick={() => go(3)}>{hasPlan ? 'Continue' : 'Skip for now'}</Button>}
        {step === 3 && <Button size="lg" className="w-full" disabled={busy} onClick={() => void save({ interests: selected }, () => go(4))}>{busy ? 'Saving…' : 'Continue'}</Button>}
        {step === 4 && <Button size="lg" className="w-full" disabled={busy} onClick={() => void save({ onboarding_complete: true }, () => go(5))}>{busy ? 'Saving…' : demo ? 'Finish walkthrough' : 'Finish setup'}</Button>}
        {step === 5 && <Button size="lg" className="w-full" onClick={onDone}>{demo ? 'Restart demo' : 'Go to my benefits'}</Button>}
        {step === 0 ? null : step === 5 ? <button type="button" className="setup-text-button" onClick={() => go(1)}>Edit my answers</button> : <button type="button" className="setup-text-button" onClick={() => go(step - 1)}>Back</button>}
      </div>
    </section>
  </main>;
}
