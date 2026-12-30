import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronRight, MessageCircle, MessageSquareText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { MobileDemoInsurance } from './insurance-screen';
import { demoCode, demoCodeResult, formatDemoPhone, phoneDigits, validDemoEmail, validDemoPhone, type DemoChannel } from './setup-rules';
import { MobileDemoThread, type ThreadTimes } from './thread-screen';
import { newThread, type DemoThread } from './thread-script';

type Step = 'phone' | 'code' | 'name' | 'insurance' | 'text' | 'thread' | 'complete';
type PreviewSheet = 'Terms' | 'SMS Terms' | 'Privacy' | null;
const previous: Partial<Record<Step, Step>> = { code: 'phone', name: 'phone', insurance: 'name', text: 'insurance', thread: 'text', complete: 'thread' };
const channels: { value: DemoChannel; label: string; detail?: string }[] = [
  { value: 'imessage', label: 'iMessage' },
  { value: 'sms', label: 'SMS', detail: 'Works on any phone' },
];

/** All actions stay in React state. No auth, storage, provider calls or external messaging. */
export function MobileDemoSetup({ returning = false, onExit }: { returning?: boolean; onExit: () => void }) {
  const [step, setStep] = useState<Step>('phone');
  const [digits, setDigits] = useState('');
  const [code, setCode] = useState('');
  const [resendOpen, setResendOpen] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [channel, setChannel] = useState<DemoChannel>('imessage');
  const [sheet, setSheet] = useState<PreviewSheet>(null);
  const [contactAdded, setContactAdded] = useState(false);
  const [thread, setThread] = useState<DemoThread>(newThread);
  const [times, setTimes] = useState<ThreadTimes | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const phone = `+1 ${formatDemoPhone(digits)}`;

  useEffect(() => { heading.current?.focus(); }, [step]);
  useEffect(() => {
    if (resendSeconds <= 0 || step !== 'code') return;
    const timer = window.setTimeout(() => setResendSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds, step]);

  function go(next: Step) { setError(''); setNotice(''); setStep(next); }
  function back() { const to = previous[step]; if (to) go(to); else onExit(); }
  function restartThread(plan: string | null) { setThread({ ...newThread, plan }); setTimes(null); setContactAdded(false); }
  function submitPhone(event: FormEvent) {
    event.preventDefault();
    if (!validDemoPhone(digits)) { setError('Enter a complete 10-digit US mobile number.'); return; }
    setCode(''); setResendOpen(false); setResendSeconds(30); go('code');
  }
  function enterCode(value: string) {
    setCode(value); setNotice('');
    if (value.length < 6) { if (value) setError(''); return; }
    const result = demoCodeResult(value);
    if (result === 'verified') { go('name'); return; }
    setCode('');
    setError(result === 'expired' ? 'That code has expired. Get a new one and try again.' : 'That code doesn’t match. Try again.');
  }
  function submitName(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !lastName.trim()) { setError('Enter your first and last name.'); return; }
    if (!validDemoEmail(email)) { setError('Enter an email address like you@example.com.'); return; }
    setName(name.trim()); setLastName(lastName.trim()); setEmail(email.trim());
    restartThread(thread.plan); go('insurance');
  }
  function leaveInsurance(plan: string | null) {
    if (plan !== thread.plan) restartThread(plan);
    go('text');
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

  if (step === 'thread') return <MobileDemoThread name={name} thread={thread} channel={channel} times={times} contactSaved={contactAdded} onChange={changeThread} onSaveContact={() => setContactAdded(true)} onBack={back} onFinish={() => go('complete')} />;

  return <main className="beni-setup-screen">
    <header className="beni-setup-header"><Button variant="ghost" onClick={back}>← Back</Button></header>
    <div className="beni-setup-body" key={step}>
      {step === 'phone' && <form onSubmit={submitPhone} className="beni-setup-form" noValidate>
        <h1 ref={heading} tabIndex={-1}>{returning ? 'Welcome back' : 'Sign in to Beni'}</h1>
        <p className="beni-setup-subtitle">We’ll send you a code to sign in</p>
        <div className="beni-setup-phone">
          <span aria-hidden="true">🇺🇸</span><span className="beni-setup-prefix">+1</span>
          <Input type="tel" inputMode="tel" autoComplete="off" aria-label="Mobile number" placeholder="(555) 000-0000" value={formatDemoPhone(digits)} aria-invalid={Boolean(error)} aria-describedby={error ? 'demo-setup-error' : undefined} onChange={event => { setDigits(phoneDigits(event.target.value)); setError(''); }} />
        </div>
        {errorText}
        <div className="beni-setup-buttons"><Button type="submit" size="lg">Send code</Button></div>
        <p className="beni-setup-legal">By tapping “Send code”, you agree to Beni’s {legalLink('Terms', 'Terms of Service')} and {legalLink('SMS Terms', 'SMS Terms')}, and acknowledge the {legalLink('Privacy', 'Privacy Policy')}.</p>
      </form>}

      {step === 'code' && <div className="beni-setup-form">
        <h1 ref={heading} tabIndex={-1}>Check your texts</h1>
        <p className="beni-setup-subtitle">Enter the code we sent to <button type="button" aria-label={`Change number ${phone}`} onClick={() => go('phone')}>{phone}</button></p>
        <InputOTP aria-label="Verification code" maxLength={6} inputMode="numeric" autoComplete="one-time-code" pattern="^[0-9]*$" value={code} onChange={enterCode} aria-invalid={Boolean(error)} containerClassName="beni-setup-otp"><InputOTPGroup>{[0, 1, 2, 3, 4, 5].map(index => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup></InputOTP>
        {errorText}
        {notice && <p role="status" className="beni-setup-note">{notice}</p>}
        <Button type="button" variant="outline" className="beni-setup-autofill" onClick={() => enterCode(demoCode)}><span>From Messages</span>{demoCode}</Button>
        {!resendOpen
          ? <Button type="button" variant="link" className="beni-setup-inline" onClick={() => setResendOpen(true)}>Didn’t get a code?<ChevronRight /></Button>
          : <Button type="button" variant="link" className="beni-setup-inline" disabled={resendSeconds > 0} onClick={() => { setCode(''); setError(''); setResendSeconds(30); setNotice('A new demo code is ready.'); }}>{resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : 'Resend code'}</Button>}
      </div>}

      {step === 'name' && <form onSubmit={submitName} className="beni-setup-form" noValidate>
        <h1 ref={heading} tabIndex={-1}>Nice to meet you</h1>
        <p className="beni-setup-subtitle">Just a few basics to get started</p>
        <fieldset className="beni-setup-field"><legend>Name</legend><div className="beni-setup-pair">
          <Input aria-label="First name" placeholder="First name" autoComplete="off" maxLength={40} value={name} onChange={event => { setName(event.target.value); setError(''); }} />
          <Input aria-label="Last name" placeholder="Last name" autoComplete="off" maxLength={60} value={lastName} onChange={event => { setLastName(event.target.value); setError(''); }} />
        </div></fieldset>
        <label className="beni-setup-field">Email<Input type="email" inputMode="email" autoComplete="off" autoCapitalize="none" placeholder="you@example.com" maxLength={120} value={email} onChange={event => { setEmail(event.target.value); setError(''); }} /></label>
        {errorText}
        <div className="beni-setup-buttons"><Button type="submit" size="lg">Continue</Button></div>
        <p className="beni-setup-legal beni-setup-account"><span>{phone}</span><button type="button" onClick={onExit}>Sign out</button></p>
      </form>}

      {step === 'insurance' && <MobileDemoInsurance plan={thread.plan} onConnect={leaveInsurance} onSkip={() => leaveInsurance(null)} />}

      {step === 'text' && <div className="beni-setup-form">
        <h1 ref={heading} tabIndex={-1}>Let’s get started</h1>
        <p className="beni-setup-subtitle">Where do you plan to text Beni?</p>
        <RadioGroup aria-label="Where to text Beni" className="beni-setup-channels" value={channel} onValueChange={value => setChannel(value === 'sms' ? 'sms' : 'imessage')}>
          {channels.map(item => <label key={item.value} data-selected={channel === item.value}>
            <span className={`beni-channel-icon beni-channel-${item.value}`} aria-hidden="true">{item.value === 'imessage' ? <MessageCircle fill="currentColor" /> : <MessageSquareText />}</span>
            <span>{item.label}{item.detail && <small>{item.detail}</small>}</span>
            <RadioGroupItem value={item.value} aria-label={item.label} />
          </label>)}
        </RadioGroup>
        <div className="beni-setup-buttons"><Button size="lg" onClick={() => go('thread')}>{thread.messages.length ? 'Back to Messages' : 'Send a text'}</Button></div>
        <p className="beni-setup-legal">Texting Beni means you agree to get replies and reminders. Message frequency varies. Message and data rates may apply. Reply STOP to stop or HELP for help.</p>
        <p className="beni-setup-legal">Signed in as {phone}. <button type="button" onClick={onExit}>Not you?</button></p>
      </div>}

      {step === 'complete' && <div className="beni-setup-form">
        <div className="beni-setup-cue" aria-hidden="true">🌱</div><h1 ref={heading} tabIndex={-1}>All set, {name}.</h1>
        <p>To keep Beni handy, touch and hold the thread in Messages, then tap <strong>Pin</strong>.</p>
        <dl className="beni-setup-summary"><div><dt>Name</dt><dd>{name} {lastName}</dd></div><div><dt>Email</dt><dd className="beni-setup-truncate">{email}</dd></div><div><dt>Insurance</dt><dd className="beni-setup-truncate">{thread.plan ?? 'Not added'}</dd></div><div><dt>Texting on</dt><dd>{channel === 'sms' ? 'SMS' : 'iMessage'}</dd></div><div><dt>Reply style</dt><dd>{thread.style}</dd></div><div><dt>Calendar hold</dt><dd>{thread.held ? thread.slot : 'None'}</dd></div></dl>
        <p className="beni-setup-note">This was a demo. No account was created, and no texts, files or calendar holds left this page.</p>
        <div className="beni-setup-buttons"><Button size="lg" onClick={onExit}>Restart demo</Button><Button variant="link" onClick={() => go('thread')}>Back to Messages</Button></div>
      </div>}
    </div>
    <Sheet open={sheet !== null} onOpenChange={open => { if (!open) setSheet(null); }}><SheetContent side="bottom" className="beni-setup-sheet">
      <SheetHeader><SheetTitle>{`${sheet ?? ''} preview`}</SheetTitle><SheetDescription>Demo information, not a legal agreement.</SheetDescription></SheetHeader>
      <div className="beni-setup-sheet-body"><p>{sheet === 'Terms' ? 'This walkthrough lets you try setup with temporary entries. Restarting or reloading clears your choices. It does not create an account or connect a service.' : sheet === 'SMS Terms' ? 'In a real text service, sending the first text is how you agree to get replies. Frequency varies, message and data rates may apply, STOP ends texts and HELP requests help. This demo sends no messages.' : 'Names, email, numbers, preferences and the name of any file you choose stay in temporary page state. Files are never opened or uploaded. Your entries are not submitted to Beni or saved by this walkthrough.'}</p><Button onClick={() => setSheet(null)}>Got it</Button></div>
    </SheetContent></Sheet>
  </main>;
}
