import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, ChevronRight, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { demoPlan } from './content';
import { PlanCard } from './insurance-screen';
import { NumberPad } from './number-pad';
import { countryCodes, demoCode, demoCodeResult, demoCountries, formatDemoPhone, phoneDigits, prefersReducedMotion, validDemoEmail, validDemoPhone, type DemoCountry } from './setup-rules';
import { MobileDemoThread, type ThreadTimes } from './thread-screen';
import { newThread, type DemoThread } from './thread-script';

type Step = 'phone' | 'code' | 'name' | 'insurance' | 'review' | 'thread' | 'complete';
type PreviewSheet = 'Terms' | 'SMS Terms' | 'Privacy' | null;

/** All actions stay in React state. No auth, storage, provider calls or external messaging. */
export function MobileDemoSetup({ returning = false, onExit }: { returning?: boolean; onExit: () => void }) {
  const [step, setStep] = useState<Step>('phone');
  const [country, setCountry] = useState<DemoCountry>('US');
  const [digits, setDigits] = useState('');
  const [code, setCode] = useState('');
  const [padOpen, setPadOpen] = useState(false);
  const [resendOpen, setResendOpen] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [sheet, setSheet] = useState<PreviewSheet>(null);
  const [contactAdded, setContactAdded] = useState(false);
  const [thread, setThread] = useState<DemoThread>(newThread);
  const [times, setTimes] = useState<ThreadTimes | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const dial = demoCountries[country];
  const phone = `${dial.prefix} ${formatDemoPhone(digits, country)}`;
  const verified = code === demoCode;

  useEffect(() => { heading.current?.focus(); }, [step]);
  useEffect(() => {
    if (resendSeconds <= 0 || step !== 'code') return;
    const timer = window.setTimeout(() => setResendSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds, step]);

  /** Leaves the filled boxes on screen for a moment, as a real code check would. */
  useEffect(() => {
    if (step !== 'code' || !verified) return;
    const timer = window.setTimeout(() => go('name'), 450);
    return () => window.clearTimeout(timer);
  }, [step, verified]);

  function go(next: Step) { setError(''); setNotice(''); setStep(next); }
  function submitPhone(event: FormEvent) {
    event.preventDefault();
    if (!validDemoPhone(digits, country)) { setError(`That number looks incomplete. ${dial.name} numbers have ${dial.length} digits.`); return; }
    setCode(''); setPadOpen(false); setResendOpen(false); setResendSeconds(30); go('code');
  }
  function enterCode(value: string) {
    if (verified) return;
    setCode(value); setNotice('');
    if (value.length < 6) { if (value) setError(''); return; }
    const result = demoCodeResult(value);
    if (result === 'verified') { setError(''); if (prefersReducedMotion()) go('name'); return; }
    setCode('');
    setError(result === 'expired' ? 'That code expired. Grab a new one and try again.' : 'That code doesn’t match. Try again.');
  }
  function submitName(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !lastName.trim()) { setError('Add your first and last name.'); return; }
    if (!validDemoEmail(email)) { setError('That email doesn’t look right. Try you@example.com.'); return; }
    setName(name.trim()); setLastName(lastName.trim()); setEmail(email.trim());
    setThread(newThread); setTimes(null); setContactAdded(false); go('insurance');
  }
  function changeThread(next: DemoThread) {
    if (next.messages.length > thread.messages.length) {
      const now = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      setTimes(current => ({ first: current?.first ?? now, last: now }));
    }
    setThread(next);
  }
  const errorText = error && <p id="demo-setup-error" role="alert" className="beni-setup-error">{error}</p>;
  const legalLink = (label: Exclude<PreviewSheet, null>, text: string) => <button type="button" onClick={() => setSheet(label)}>{text}</button>;

  if (step === 'thread') return <MobileDemoThread name={name} thread={thread} times={times} contactSaved={contactAdded} onChange={changeThread} onSaveContact={() => setContactAdded(true)} onBack={() => go('review')} onFinish={() => go('complete')} />;

  return <main className="beni-setup-screen">
    <div className="beni-setup-body" key={step}>
      {step === 'phone' && <form onSubmit={submitPhone} className="beni-setup-form" noValidate>
        <h1 ref={heading} tabIndex={-1}>{returning ? 'Welcome back' : 'Sign in to Beni'}</h1>
        <p className="beni-setup-subtitle">We’ll text you a code. No password to remember.</p>
        <div className="beni-setup-phone">
          <div className="beni-setup-country">
            <span aria-hidden="true">{dial.flag}</span><ChevronDown aria-hidden="true" />
            <select aria-label="Country code" value={country} onChange={event => { const next = countryCodes.find(item => item === event.target.value) ?? 'US'; setCountry(next); setDigits(phoneDigits(digits, next)); setError(''); }}>
              {countryCodes.map(item => <option key={item} value={item}>{`${demoCountries[item].flag} ${demoCountries[item].name} (${demoCountries[item].prefix})`}</option>)}
            </select>
          </div>
          <span className="beni-setup-prefix" data-empty={!digits}>{dial.prefix}</span>
          <Input type="tel" inputMode="tel" autoComplete="tel-national" aria-label="Mobile number" placeholder={dial.example} value={formatDemoPhone(digits, country)} aria-invalid={Boolean(error)} aria-describedby={error ? 'demo-setup-error' : undefined} onChange={event => { setDigits(phoneDigits(event.target.value, country)); setError(''); }} />
        </div>
        {errorText}
        <div className="beni-setup-buttons"><Button type="submit" size="lg">Send code</Button></div>
        <p className="beni-setup-legal">By tapping “Send code”, you agree to Beni’s {legalLink('Terms', 'Terms of Service')} and {legalLink('SMS Terms', 'SMS Terms')}, and acknowledge the {legalLink('Privacy', 'Privacy Policy')}. Message and data rates may apply. Reply STOP to stop or HELP for help.</p>
      </form>}

      {step === 'code' && <div className="beni-setup-form">
        <h1 ref={heading} tabIndex={-1}>Check your texts</h1>
        <p className="beni-setup-subtitle">Enter the code we sent to <button type="button" aria-label={`Change number ${phone}`} onClick={() => go('phone')}>{phone}</button></p>
        <InputOTP aria-label="Verification code" maxLength={6} inputMode="none" autoComplete="one-time-code" pattern="^[0-9]*$" value={code} onChange={enterCode} onFocus={() => setPadOpen(true)} onClick={() => setPadOpen(true)} onBlur={event => { if (!pad.current?.contains(event.relatedTarget)) setPadOpen(false); }} aria-invalid={Boolean(error)} containerClassName="beni-setup-otp"><InputOTPGroup>{[0, 1, 2, 3, 4, 5].map(index => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup></InputOTP>
        {errorText}
        {notice && <p role="status" className="beni-setup-note">{notice}</p>}
        {!resendOpen
          ? <Button type="button" variant="link" className="beni-setup-inline" onClick={() => setResendOpen(true)}>Didn’t get a code?<ChevronRight /></Button>
          : <Button type="button" variant="link" className="beni-setup-inline" disabled={resendSeconds > 0} onClick={() => { setCode(''); setError(''); setResendSeconds(30); setNotice('A new demo code is ready.'); }}>{resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : 'Resend code'}</Button>}
      </div>}

      {step === 'name' && <form onSubmit={submitName} className="beni-setup-form" noValidate>
        <h1 ref={heading} tabIndex={-1}>Nice to meet you</h1>
        <p className="beni-setup-subtitle">Quick basics, then you’re in</p>
        <fieldset className="beni-setup-field"><legend>Name</legend><div className="beni-setup-pair">
          <Input aria-label="First name" placeholder="First name" autoComplete="given-name" maxLength={40} aria-invalid={Boolean(error) && !name.trim()} value={name} onChange={event => { setName(event.target.value); setError(''); }} />
          <Input aria-label="Last name" placeholder="Last name" autoComplete="family-name" maxLength={60} aria-invalid={Boolean(error) && !lastName.trim()} value={lastName} onChange={event => { setLastName(event.target.value); setError(''); }} />
        </div></fieldset>
        <label className="beni-setup-field">Email<Input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="you@example.com" maxLength={120} aria-invalid={Boolean(error) && Boolean(name.trim() && lastName.trim())} value={email} onChange={event => { setEmail(event.target.value); setError(''); }} /></label>
        {errorText}
        <div className="beni-setup-buttons"><Button type="submit" size="lg">Continue</Button></div>
        <p className="beni-setup-legal beni-setup-account"><span>{phone}</span><button type="button" onClick={onExit}>Sign out</button></p>
      </form>}

      {step === 'insurance' && <div className="beni-setup-form">
        <h1 ref={heading} tabIndex={-1}>Add your health insurance</h1>
        <p className="beni-setup-subtitle">From your new job, a parent’s plan or one you picked yourself</p>
        <div className="beni-setup-upload">
          <FileText aria-hidden="true" />
          <p><strong>Plan summary PDF</strong>Usually in your HR portal or your insurer’s app</p>
        </div>
        <div className="beni-setup-buttons"><Button size="lg" onClick={() => go('review')}>Choose PDF</Button></div>
        <p className="beni-setup-legal">This demo uses a made-up plan, so it won’t open your files.</p>
      </div>}

      {step === 'review' && <div className="beni-setup-form">
        <h1 ref={heading} tabIndex={-1}>Does this look right?</h1>
        <p className="beni-setup-subtitle">Here’s the plan we found</p>
        <PlanCard />
        <div className="beni-setup-buttons">
          <Button size="lg" onClick={() => go('thread')}>Text Beni</Button>
          <Button variant="link" onClick={() => go('insurance')}>Not my plan</Button>
        </div>
      </div>}

      {step === 'complete' && <div className="beni-setup-form">
        <h1 ref={heading} tabIndex={-1}>You’re all set, {name}</h1>
        <p className="beni-setup-subtitle">Pin Beni in Messages so it’s easy to find</p>
        <dl className="beni-setup-summary"><div><dt>Name</dt><dd>{name} {lastName}</dd></div><div><dt>Email</dt><dd className="beni-setup-truncate">{email}</dd></div><div><dt>Insurance</dt><dd>{demoPlan.insurer} {demoPlan.name}</dd></div><div><dt>Reply style</dt><dd>{thread.style}</dd></div><div><dt>Calendar hold</dt><dd>{thread.held ? thread.slot : 'None'}</dd></div></dl>
        <p className="beni-setup-note">This was a demo. No account was created, and no texts or calendar holds left this page.</p>
        <div className="beni-setup-buttons"><Button size="lg" onClick={onExit}>Restart demo</Button><Button variant="link" onClick={() => go('thread')}>Back to Messages</Button></div>
      </div>}
    </div>
    {step === 'code' && padOpen && <div ref={pad} className="beni-setup-pad"><NumberPad suggestion={demoCode} onSuggestion={() => enterCode(demoCode)} onDigit={digit => { if (code.length < 6) enterCode(code + digit); }} onDelete={() => { if (!verified) setCode(code.slice(0, -1)); }} /></div>}
    <Sheet open={sheet !== null} onOpenChange={open => { if (!open) setSheet(null); }}><SheetContent side="bottom" className="beni-setup-sheet">
      <SheetHeader><SheetTitle>{`${sheet ?? ''} preview`}</SheetTitle><SheetDescription>Demo information, not a legal agreement.</SheetDescription></SheetHeader>
      <div className="beni-setup-sheet-body"><p>{sheet === 'Terms' ? 'This walkthrough lets you try setup with temporary entries. Restarting or reloading clears your choices. It does not create an account or connect a service.' : sheet === 'SMS Terms' ? 'In a real text service, sending the first text is how you agree to get replies. Frequency varies, message and data rates may apply, STOP ends texts and HELP requests help. This demo sends no messages.' : 'Your name, email, number and preferences stay in temporary page state. No files are opened or uploaded. Your entries are not submitted to Beni or saved by this walkthrough.'}</p><Button onClick={() => setSheet(null)}>Got it</Button></div>
    </SheetContent></Sheet>
  </main>;
}
