import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { demoCodeResult, formatDemoPhone, phoneDigits, validDemoPhone, type DemoCountry, type DemoStyle } from './setup-rules';
import { demoBeniNumber } from './content';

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
  /** US numbers only; +1 is implied. */
  const country: DemoCountry = 'US';
  const [digits, setDigits] = useState('');
  const [code, setCode] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);
  const [name, setName] = useState('');
  const [style, setStyle] = useState<DemoStyle>('Make it fun');
  const [sheet, setSheet] = useState<PreviewSheet>(null);
  const [contactAdded, setContactAdded] = useState(false);
  const [firstText, setFirstText] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const displayName = name.trim() || 'Sam';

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
    else if (step === 'name') go('code');
    else if (step === 'destination') go('name');
    else go('destination');
  }
  function submitPhone(event: FormEvent) {
    event.preventDefault();
    if (!validDemoPhone(digits, country)) { setError('Enter a complete 10-digit US mobile number.'); return; }
    setCode(''); setResendSeconds(30); go('code');
  }
  function submitCode(event: FormEvent) {
    event.preventDefault();
    const result = demoCodeResult(code);
    if (result !== 'verified') {
      setError(result === 'expired' ? 'That code has expired. Resend the code and try again.' : 'That code doesn’t match. Try again.');
      return;
    }
    go('name');
  }
  function submitName(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) { setError('Enter the name you’d like Beni to use.'); return; }
    setName(name.trim()); go('destination');
  }

  return <main className="beni-setup-screen">
    <header className="beni-setup-header"><Button variant="ghost" onClick={back}>← Back</Button></header>
    <div className="beni-setup-body" key={step}>
      {step === 'phone' && <form onSubmit={submitPhone} className="beni-setup-form beni-setup-phone-form" noValidate>
        <div className="beni-setup-content">
        <div className="beni-setup-cue" aria-hidden="true">☎️</div>
        <h1 ref={heading} tabIndex={-1}>{returning ? 'Welcome back.' : 'Your number, please.'}</h1>
        <label className="beni-setup-field" htmlFor="demo-phone">Mobile number
          <Input id="demo-phone" type="tel" inputMode="tel" autoComplete="off" placeholder="(415) 555-0123" value={formatDemoPhone(digits, country)} aria-invalid={Boolean(error)} aria-describedby={error ? 'demo-setup-error' : undefined} onChange={event => { setDigits(phoneDigits(event.target.value, country)); setFirstText(false); setContactAdded(false); setError(''); }} />
        </label>
        {error && <p id="demo-setup-error" role="alert" className="beni-setup-error">{error}</p>}
        </div>
        <div className="beni-setup-footer"><Button type="submit" size="lg">Continue</Button></div>
        <p className="beni-setup-legal">Preview the <Button type="button" variant="link" onClick={() => setSheet('Terms')}>Terms</Button>, <Button type="button" variant="link" onClick={() => setSheet('SMS Terms')}>SMS Terms</Button> and <Button type="button" variant="link" onClick={() => setSheet('Privacy')}>Privacy</Button> information.</p>
      </form>}

      {step === 'code' && <form onSubmit={submitCode} className="beni-setup-form" noValidate>
        <div className="beni-setup-content">
        <div className="beni-setup-cue" aria-hidden="true">💬</div>
        <h1 ref={heading} tabIndex={-1}>Six digits. That’s it.</h1>
        <label className="beni-setup-field" htmlFor="demo-code">Verification code</label>
        <InputOTP id="demo-code" aria-label="Verification code" maxLength={6} inputMode="numeric" autoComplete="one-time-code" pattern="^[0-9]*$" value={code} onChange={value => { setCode(value); setError(''); }} aria-invalid={Boolean(error)} containerClassName="beni-setup-otp"><InputOTPGroup>{[0, 1, 2, 3, 4, 5].map(index => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup></InputOTP>
        {error && <p role="alert" className="beni-setup-error">{error}</p>}
        {notice && <p role="status" className="beni-setup-note">{notice}</p>}
        <div className="beni-setup-code-actions"><Button type="button" variant="link" className="beni-setup-inline" onClick={() => go('phone')}>Change number</Button><Button type="button" variant="link" className="beni-setup-inline" disabled={resendSeconds > 0} onClick={() => { setCode(''); setError(''); setResendSeconds(30); setNotice('A fresh code is ready in the walkthrough.'); }}>{resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : 'Resend code'}</Button></div>
        </div>
        <div className="beni-setup-footer"><Button type="submit" size="lg" disabled={code.length !== 6}>Verify code</Button></div>
      </form>}

      {step === 'name' && <form onSubmit={submitName} className="beni-setup-form" noValidate>
        <div className="beni-setup-content">
        <div className="beni-setup-cue" aria-hidden="true">👋</div>
        <h1 ref={heading} tabIndex={-1}>Hey, {displayName}.</h1>
        <p>What should Beni call you?</p>
        <label className="beni-setup-field" htmlFor="demo-name">First name<Input id="demo-name" autoComplete="off" maxLength={40} placeholder="Sam" value={name} aria-invalid={Boolean(error)} onChange={event => { setName(event.target.value); setError(''); }} /></label>
        <fieldset className="beni-setup-options"><legend>How do you like your replies?</legend>{styles.map(item => <Button type="button" variant="ghost" key={item.label} aria-pressed={style === item.label} onClick={() => setStyle(item.label)}><span aria-hidden="true">{item.emoji}</span><span>{item.label}</span><span className="beni-setup-check" aria-hidden="true">{style === item.label ? '✓' : ''}</span></Button>)}</fieldset>
        <div className="bubble beni-setup-example" aria-label="Reply preview">{styles.find(item => item.label === style)?.example.replace('{name}', displayName)}</div>
        {error && <p role="alert" className="beni-setup-error">{error}</p>}
        </div>
        <div className="beni-setup-footer"><Button type="submit" size="lg">Continue</Button></div>
      </form>}

      {step === 'destination' && <div className="beni-setup-form">
        <div className="beni-setup-content">
        <div className="beni-setup-cue" aria-hidden="true">📬</div>
        <h1 ref={heading} tabIndex={-1}>Beni texts you first.</h1>
        <p className="beni-setup-guidance">Check Apple Messages — you should have received a text from Beni at <strong className="whitespace-nowrap">{demoBeniNumber}</strong>.</p>
        <ol className="beni-setup-sms-steps">
          <li><span aria-hidden="true">👤</span><div><strong>Create New Contact.</strong><p>Tap the number at the top of the thread, tap <strong>Info</strong>, then <strong>Create New Contact</strong> and save as Beni.</p></div></li>
          <li><span aria-hidden="true">💬</span><div><strong>Reply in the thread.</strong><p>Send <strong>hi beni</strong> in that same Messages thread to start chatting.</p></div></li>
          <li><span aria-hidden="true">📌</span><div><strong>Pin in Messages.</strong><p>In your Messages list, swipe right or touch and hold Beni’s thread, then tap <strong>Pin</strong>.</p></div></li>
        </ol>
        {firstText && <p role="status">First-text preview complete ✓</p>}
        </div>
        <div className="beni-setup-footer"><Button size="lg" onClick={() => { if (!firstText) setSheet('Messages'); else go('complete'); }}>{firstText ? 'Finish setup preview' : 'Preview Messages'}</Button>{firstText && <Button variant="ghost" onClick={() => setSheet('Messages')}>View Messages again</Button>}</div>
      </div>}

      {step === 'complete' && <div className="beni-setup-form">
        <div className="beni-setup-content">
        <div className="beni-setup-cue" aria-hidden="true">🌱</div><h1 ref={heading} tabIndex={-1}>All set, {displayName}.</h1>
        <p>Your setup preview is complete.</p>
        <dl className="beni-setup-summary"><div><dt>Name</dt><dd>{name}</dd></div><div><dt>Reply style</dt><dd>{style}</dd></div><div><dt>Conversation</dt><dd>SMS in Messages</dd></div></dl>
        <p className="beni-setup-note">No account was created. The conversational demo is the next stage.</p>
        </div>
        <div className="beni-setup-footer"><Button size="lg" onClick={onExit}>Restart demo</Button><Button variant="ghost" onClick={() => go('destination')}>Review SMS setup</Button></div>
      </div>}
    </div>
    <Sheet open={sheet !== null} onOpenChange={open => { if (!open) setSheet(null); }}><SheetContent side="bottom" className="beni-setup-sheet">
      <SheetHeader><SheetTitle>{sheet === 'Messages' ? 'Beni’s first message' : `${sheet ?? ''} preview`}</SheetTitle><SheetDescription>{sheet === 'Messages' ? 'An iPhone walkthrough, entirely inside this demo.' : 'Demo information, not a legal agreement.'}</SheetDescription></SheetHeader>
      {sheet === 'Messages' ? <div className="beni-setup-sheet-body">
        <div className="beni-setup-conversation" aria-label="Messages preview"><p className="beni-setup-recipient">{contactAdded ? `beni 🌱 · ${demoBeniNumber}` : demoBeniNumber}</p><div className="bubble">Hey, {displayName}! It’s Beni. Save this number, then reply “hi beni” when you’re ready.</div>{firstText && <><div className="bubble-user">hi beni</div><div className="bubble">We can start by looking at a sample benefits plan.</div></>}</div>
        <Button variant="outline" onClick={() => setContactAdded(true)} disabled={contactAdded}>{contactAdded ? 'Beni added in preview ✓' : 'Preview adding Beni to Contacts'}</Button>
        <p className="beni-setup-note">In Apple Messages, swipe right or touch and hold Beni’s thread, then tap Pin.</p>
        <Button size="lg" onClick={() => { if (!firstText) setFirstText(true); else { setSheet(null); go('complete'); } }}>{firstText ? 'Finish setup preview' : 'Preview sending “hi beni”'}</Button>
      </div> : <div className="beni-setup-sheet-body"><p>{sheet === 'Terms' ? 'This walkthrough lets you try setup with temporary entries. Restarting or reloading clears your choices. It does not create an account or connect a service.' : sheet === 'SMS Terms' ? 'Text consent is optional in this preview. In a real text service, frequency varies, message and data rates may apply, STOP ends texts and HELP requests help. This demo sends no messages.' : 'Names, numbers and preferences entered here stay in temporary page state. They are not submitted to Beni or saved by this walkthrough.'}</p><Button onClick={() => setSheet(null)}>Got it</Button></div>}
    </SheetContent></Sheet>
  </main>;
}