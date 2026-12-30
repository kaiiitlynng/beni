import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { demoCodeResult, formatDemoPhone, phoneDigits, validDemoPhone, type DemoCountry } from './setup-rules';
import { MobileDemoThread } from './thread-screen';
import { newThread, type DemoThread } from './thread-script';

type Step = 'phone' | 'code' | 'name' | 'text' | 'thread' | 'complete';
type PreviewSheet = 'Terms' | 'SMS Terms' | 'Privacy' | null;

/** All actions stay in React state. No auth, storage, provider calls or external messaging. */
export function MobileDemoSetup({ returning = false, onExit }: { returning?: boolean; onExit: () => void }) {
  const [step, setStep] = useState<Step>('phone');
  /** US numbers only; +1 is implied. */
  const country: DemoCountry = 'US';
  const [digits, setDigits] = useState('');
  const [code, setCode] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);
  const [name, setName] = useState('');
  const [sheet, setSheet] = useState<PreviewSheet>(null);
  const [contactAdded, setContactAdded] = useState(false);
  const [thread, setThread] = useState<DemoThread>(newThread);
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
    else if (step === 'text') go('name');
    else if (step === 'thread') go('text');
    else go('thread');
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
    setName(name.trim()); setThread(newThread); setContactAdded(false); go('text');
  }

  return <main className="beni-setup-screen">
    <header className="beni-setup-header"><Button variant="ghost" onClick={back}>← Back</Button></header>
    <div className="beni-setup-body" key={step}>
      {step === 'phone' && <form onSubmit={submitPhone} className="beni-setup-form beni-setup-phone-form" noValidate>
        <div className="beni-setup-content">
        <div className="beni-setup-cue" aria-hidden="true">☎️</div>
        <h1 ref={heading} tabIndex={-1}>{returning ? 'Welcome back.' : 'Your number, please.'}</h1>
        <label className="beni-setup-field" htmlFor="demo-phone">Mobile number
          <Input id="demo-phone" type="tel" inputMode="tel" autoComplete="off" placeholder="(415) 555-0123" value={formatDemoPhone(digits, country)} aria-invalid={Boolean(error)} aria-describedby={error ? 'demo-setup-error' : undefined} onChange={event => { setDigits(phoneDigits(event.target.value, country)); setError(''); }} />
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
        {error && <p role="alert" className="beni-setup-error">{error}</p>}
        </div>
        <div className="beni-setup-footer"><Button type="submit" size="lg">Continue</Button></div>
      </form>}

      {step === 'text' && <div className="beni-setup-form beni-setup-phone-form">
        <div className="beni-setup-content">
        <div className="beni-setup-cue" aria-hidden="true">💬</div>
        <h1 ref={heading} tabIndex={-1}>Now, say hi.</h1>
        <p>Beni lives in your texts. We wrote the first one for you, so just press send.</p>
        </div>
        <div className="beni-setup-footer"><Button size="lg" onClick={() => go('thread')}>{thread.messages.length ? 'Back to Messages' : 'Text Beni'}</Button></div>
        <p className="beni-setup-legal">Texting Beni means you agree to get replies and reminders. Message frequency varies. Message and data rates may apply. Reply STOP to stop or HELP for help.</p>
      </div>}

      {step === 'thread' && <MobileDemoThread name={displayName} thread={thread} contactSaved={contactAdded} onChange={setThread} onSaveContact={() => setContactAdded(true)} onFinish={() => go('complete')} />}

      {step === 'complete' && <div className="beni-setup-form">
        <div className="beni-setup-content">
        <div className="beni-setup-cue" aria-hidden="true">🌱</div><h1 ref={heading} tabIndex={-1}>All set, {displayName}.</h1>
        <p>To keep Beni handy, touch and hold the thread in Messages, then tap <strong>Pin</strong>.</p>
        <dl className="beni-setup-summary"><div><dt>Name</dt><dd>{name}</dd></div><div><dt>Care plan</dt><dd className="beni-setup-file-name">{thread.plan ?? 'Not added'}</dd></div><div><dt>Reply style</dt><dd>{thread.style}</dd></div><div><dt>Calendar hold</dt><dd>{thread.held ? thread.slot : 'None'}</dd></div></dl>
        <p className="beni-setup-note">This was a demo. No account was created, and no texts, files or calendar holds left this page.</p>
        </div>
        <div className="beni-setup-footer"><Button size="lg" onClick={onExit}>Restart demo</Button><Button variant="ghost" onClick={() => go('thread')}>Back to Messages</Button></div>
      </div>}
    </div>
    <Sheet open={sheet !== null} onOpenChange={open => { if (!open) setSheet(null); }}><SheetContent side="bottom" className="beni-setup-sheet">
      <SheetHeader><SheetTitle>{`${sheet ?? ''} preview`}</SheetTitle><SheetDescription>Demo information, not a legal agreement.</SheetDescription></SheetHeader>
      <div className="beni-setup-sheet-body"><p>{sheet === 'Terms' ? 'This walkthrough lets you try setup with temporary entries. Restarting or reloading clears your choices. It does not create an account or connect a service.' : sheet === 'SMS Terms' ? 'In a real text service, sending the first text is how you agree to get replies. Frequency varies, message and data rates may apply, STOP ends texts and HELP requests help. This demo sends no messages.' : 'Names, numbers, preferences and the name of any file you choose stay in temporary page state. Files are never opened or uploaded. Your entries are not submitted to Beni or saved by this walkthrough.'}</p><Button onClick={() => setSheet(null)}>Got it</Button></div>
    </SheetContent></Sheet>
  </main>;
}