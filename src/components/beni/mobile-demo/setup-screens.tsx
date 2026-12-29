import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { canPreviewMessages, demoCodeResult, demoCountries, formatDemoPhone, phoneDigits, validDemoPhone, type DemoCountry, type DemoDestination, type DemoStyle } from './setup-rules';

type Step = 'phone' | 'code' | 'name' | 'destination' | 'complete';
type PreviewSheet = 'Terms' | 'SMS Terms' | 'Privacy' | 'Messages' | null;
const styles: { label: DemoStyle; emoji: string; example: string }[] = [
  { label: 'Keep it short', emoji: '✂️', example: 'Hey, {name}. Let’s check your benefits.' },
  { label: 'Give me details', emoji: '📝', example: 'Hey, {name}. We’ll look at what your plan covers, then choose what to check next.' },
  { label: 'Make it fun', emoji: '🌱', example: 'Hey, {name}! Let’s give that benefits plan a little attention.' },
];

/** All actions stay in React state. No auth, storage, provider calls or external messaging. */
export function MobileDemoSetup({ returning = false, onExit }: { returning?: boolean; onExit: () => void }) {
  const [step, setStep] = useState<Step>('phone');
  const [country, setCountry] = useState<DemoCountry>('US');
  const [digits, setDigits] = useState('');
  const [consent, setConsent] = useState(false);
  const [code, setCode] = useState('');
  const [verified, setVerified] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [name, setName] = useState('');
  const [style, setStyle] = useState<DemoStyle>('Make it fun');
  const [destination, setDestination] = useState<DemoDestination>('in-app');
  const [sheet, setSheet] = useState<PreviewSheet>(null);
  const [contactAdded, setContactAdded] = useState(false);
  const [firstText, setFirstText] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const displayPhone = `${demoCountries[country].prefix} ${formatDemoPhone(digits, country)}`;
  const displayName = name.trim() || 'Sam';
  const messagesAllowed = canPreviewMessages(consent, verified);

  useEffect(() => { heading.current?.focus(); }, [step]);
  useEffect(() => {
    if (resendSeconds <= 0 || step !== 'code') return;
    const timer = window.setTimeout(() => setResendSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds, step]);

  function go(next: Step) { setError(''); setNotice(''); setStep(next); }
  function back() {
    if (step === 'phone') onExit();
    else if (step === 'code') go('phone');
    else if (step === 'name') go(verified ? 'code' : 'phone');
    else if (step === 'destination') go('name');
    else go('destination');
  }
  function submitPhone(event: FormEvent) {
    event.preventDefault();
    if (!validDemoPhone(digits, country)) { setError('Enter a complete mobile number for your selected country.'); return; }
    setCode(''); setVerified(false); setResendSeconds(30); go('code');
  }
  function submitCode(event: FormEvent) {
    event.preventDefault();
    const result = demoCodeResult(code);
    if (result !== 'verified') {
      setError(result === 'expired' ? 'That code has expired. Resend the demo code or enter 123456.' : 'That code doesn’t match. Try 123456.');
      return;
    }
    setVerified(true); setDestination(consent ? 'messages' : 'in-app'); go('name');
  }
  function submitName(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) { setError('Enter the name you’d like Beni to use.'); return; }
    setName(name.trim()); go('destination');
  }

  return <main className="beni-setup-screen">
    <header className="beni-setup-header"><Button variant="ghost" onClick={back}>← Back</Button><span>Demo</span></header>
    <div className="beni-setup-body" key={step}>
      {step === 'phone' && <form onSubmit={submitPhone} className="beni-setup-form" noValidate>
        <div className="beni-setup-cue" aria-hidden="true">☎️</div>
        <h1 ref={heading} tabIndex={-1}>{returning ? 'Welcome back.' : 'Your number, please.'}</h1>
        <p>{returning ? 'Try the returning-user setup preview.' : 'A familiar place to talk to Beni.'} Your number stays in this preview.</p>
        <label className="beni-setup-field">Country
          <Select value={country} onValueChange={value => {
            if (value in demoCountries) { setCountry(value as DemoCountry); setDigits(''); setVerified(false); setFirstText(false); setContactAdded(false); setError(''); }
          }}><SelectTrigger aria-label="Country"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(demoCountries).map(([key, value]) => <SelectItem key={key} value={key}>{value.label}</SelectItem>)}</SelectContent></Select>
        </label>
        <label className="beni-setup-field" htmlFor="demo-phone">Mobile number
          <Input id="demo-phone" type="tel" inputMode="tel" autoComplete="off" placeholder={country === 'US' || country === 'CA' ? '(415) 555-0123' : 'Your mobile number'} value={formatDemoPhone(digits, country)} aria-invalid={Boolean(error)} aria-describedby={error ? 'demo-setup-error' : undefined} onChange={event => { setDigits(phoneDigits(event.target.value, country)); setVerified(false); setFirstText(false); setContactAdded(false); setError(''); }} />
        </label>
        <label className="beni-setup-consent"><Checkbox checked={consent} onCheckedChange={value => { setConsent(value === true); if (value !== true) setDestination('in-app'); }} /><span>Try receiving texts from Beni.<small>Optional. Frequency varies. Message & data rates may apply. Reply STOP to stop or HELP for help.</small></span></label>
        <p className="beni-setup-legal">Preview the <Button type="button" variant="link" onClick={() => setSheet('Terms')}>Terms</Button>, <Button type="button" variant="link" onClick={() => setSheet('SMS Terms')}>SMS Terms</Button> and <Button type="button" variant="link" onClick={() => setSheet('Privacy')}>Privacy</Button> information.</p>
        {error && <p id="demo-setup-error" role="alert" className="beni-setup-error">{error}</p>}
        <div className="beni-setup-footer"><Button type="submit" size="lg">Continue</Button><Button type="button" variant="ghost" onClick={() => { setVerified(false); setDestination('in-app'); go('name'); }}>Use in-app instead</Button></div>
      </form>}

      {step === 'code' && <form onSubmit={submitCode} className="beni-setup-form" noValidate>
        <div className="beni-setup-cue" aria-hidden="true">💬</div>
        <h1 ref={heading} tabIndex={-1}>Six digits. That’s it.</h1>
        <p>Verification preview for <strong>{displayPhone}</strong>.</p>
        <Button type="button" variant="link" className="beni-setup-inline" onClick={() => go('phone')}>Change number</Button>
        <label className="beni-setup-field" htmlFor="demo-code">Verification code</label>
        <InputOTP id="demo-code" aria-label="Verification code" maxLength={6} inputMode="numeric" autoComplete="one-time-code" pattern="^[0-9]*$" value={code} onChange={value => { setCode(value); setError(''); }} aria-invalid={Boolean(error)} aria-describedby="demo-code-help" containerClassName="beni-setup-otp"><InputOTPGroup>{[0, 1, 2, 3, 4, 5].map(index => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup></InputOTP>
        <p id="demo-code-help" className="beni-setup-note">Use <strong>123456</strong>. No text is sent. Try 000000 for an incorrect code or 999999 for an expired one.</p>
        {error && <p role="alert" className="beni-setup-error">{error}</p>}
        {notice && <p role="status" className="beni-setup-note">{notice}</p>}
        <Button type="button" variant="link" className="beni-setup-inline" disabled={resendSeconds > 0} onClick={() => { setCode(''); setError(''); setResendSeconds(30); setNotice('A fresh demo code is ready: 123456.'); }}>{resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : 'Resend code'}</Button>
        <div className="beni-setup-footer"><Button type="submit" size="lg" disabled={code.length !== 6}>Verify code</Button></div>
      </form>}

      {step === 'name' && <form onSubmit={submitName} className="beni-setup-form" noValidate>
        <div className="beni-setup-cue" aria-hidden="true">👋</div>
        <h1 ref={heading} tabIndex={-1}>Hey, {displayName}.</h1>
        <p>What should Beni call you?</p>
        <label className="beni-setup-field" htmlFor="demo-name">First name<Input id="demo-name" autoComplete="off" maxLength={40} placeholder="Sam" value={name} aria-invalid={Boolean(error)} onChange={event => { setName(event.target.value); setError(''); }} /></label>
        <fieldset className="beni-setup-options"><legend>How do you like your replies?</legend>{styles.map(item => <Button type="button" variant="ghost" key={item.label} aria-pressed={style === item.label} onClick={() => setStyle(item.label)}><span aria-hidden="true">{item.emoji}</span><span>{item.label}</span><span className="beni-setup-check" aria-hidden="true">{style === item.label ? '✓' : ''}</span></Button>)}</fieldset>
        <div className="bubble beni-setup-example" aria-label="Reply preview">{styles.find(item => item.label === style)?.example.replace('{name}', displayName)}</div>
        {error && <p role="alert" className="beni-setup-error">{error}</p>}
        <div className="beni-setup-footer"><Button type="submit" size="lg">Continue</Button></div>
      </form>}

      {step === 'destination' && <div className="beni-setup-form">
        <div className="beni-setup-cue" aria-hidden="true">📬</div>
        <h1 ref={heading} tabIndex={-1}>Where should we talk?</h1>
        <p>Choose a place for your conversation preview.</p>
        <div className="beni-setup-options" role="group" aria-label="Texting choice">
          <Button variant="ghost" disabled={!messagesAllowed} aria-pressed={destination === 'messages'} onClick={() => setDestination('messages')}><span aria-hidden="true">💬</span><span>Messages<small>See how it looks on iPhone</small></span><span className="beni-setup-check" aria-hidden="true">{destination === 'messages' ? '✓' : ''}</span></Button>
          <Button variant="ghost" aria-pressed={destination === 'in-app'} onClick={() => setDestination('in-app')}><span aria-hidden="true">🌱</span><span>In-app<small>Keep the conversation here</small></span><span className="beni-setup-check" aria-hidden="true">{destination === 'in-app' ? '✓' : ''}</span></Button>
        </div>
        {!messagesAllowed && <p className="beni-setup-note">To preview Messages, enter a number and choose text consent first. <Button variant="link" onClick={() => go('phone')}>Edit phone setup</Button></p>}
        {destination === 'messages' ? <div className="beni-setup-guidance"><p>You send the first text: <strong>hi beni</strong>.</p><p>Add Beni to Contacts, then pin the conversation in Messages so it’s easy to find.</p>{firstText && <p role="status">First-text preview complete ✓</p>}</div> : <p className="beni-setup-guidance">No phone permissions needed. Your conversation stays in this browser preview.</p>}
        <div className="beni-setup-footer"><Button size="lg" onClick={() => { if (destination === 'messages' && !firstText) setSheet('Messages'); else go('complete'); }}>{destination === 'messages' && !firstText ? 'Preview Messages' : 'Finish setup preview'}</Button>{destination === 'messages' && firstText && <Button variant="ghost" onClick={() => setSheet('Messages')}>View Messages again</Button>}</div>
      </div>}

      {step === 'complete' && <div className="beni-setup-form">
        <div className="beni-setup-cue" aria-hidden="true">🌱</div><h1 ref={heading} tabIndex={-1}>All set, {displayName}.</h1>
        <p>Your setup preview is complete.</p>
        <dl className="beni-setup-summary"><div><dt>Name</dt><dd>{name}</dd></div><div><dt>Reply style</dt><dd>{style}</dd></div><div><dt>Conversation</dt><dd>{destination === 'messages' ? 'Messages preview' : 'In-app preview'}</dd></div></dl>
        <p className="beni-setup-note">No account was created. The conversational demo is the next stage.</p>
        <div className="beni-setup-footer"><Button size="lg" onClick={onExit}>Restart demo</Button><Button variant="ghost" onClick={() => go('destination')}>Review my choices</Button></div>
      </div>}
    </div>
    <Sheet open={sheet !== null} onOpenChange={open => { if (!open) setSheet(null); }}><SheetContent side="bottom" className="beni-setup-sheet">
      <SheetHeader><SheetTitle>{sheet === 'Messages' ? 'Your first text to Beni' : `${sheet ?? ''} preview`}</SheetTitle><SheetDescription>{sheet === 'Messages' ? 'An iPhone walkthrough, entirely inside this demo.' : 'Demo information, not a legal agreement.'}</SheetDescription></SheetHeader>
      {sheet === 'Messages' ? <div className="beni-setup-sheet-body">
        <Button variant="outline" onClick={() => setContactAdded(true)} disabled={contactAdded}>{contactAdded ? 'Beni added in preview ✓' : 'Preview adding Beni to Contacts'}</Button>
        <div className="beni-setup-conversation" aria-label="Messages preview"><p className="beni-setup-recipient">beni 🌱</p>{firstText ? <><div className="bubble-user">hi beni</div><div className="bubble">Hey, {displayName}! We can start by looking at a sample benefits plan.</div></> : <p>Your conversation starts with you.</p>}</div>
        <p className="beni-setup-note">On iPhone, touch and hold Beni’s conversation in Messages, then choose Pin.</p>
        <Button size="lg" onClick={() => { if (!firstText) setFirstText(true); else { setSheet(null); go('complete'); } }}>{firstText ? 'Finish setup preview' : 'Preview sending “hi beni”'}</Button>
      </div> : <div className="beni-setup-sheet-body"><p>{sheet === 'Terms' ? 'This walkthrough lets you try setup with temporary entries. Restarting or reloading clears your choices. It does not create an account or connect a service.' : sheet === 'SMS Terms' ? 'Text consent is optional in this preview. In a real text service, frequency varies, message and data rates may apply, STOP ends texts and HELP requests help. This demo sends no messages.' : 'Names, numbers and preferences entered here stay in temporary page state. They are not submitted to Beni or saved by this walkthrough.'}</p><Button onClick={() => setSheet(null)}>Got it</Button></div>}
    </SheetContent></Sheet>
  </main>;
}