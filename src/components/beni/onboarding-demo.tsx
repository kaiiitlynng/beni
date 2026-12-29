import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const steps = ['details', 'insurance', 'care', 'Messages'];
const interests = ['dental', 'vision', 'mental health', 'preventive care', 'physical therapy'];
const interestEmoji = ['🦷', '👓', '🧠', '🌱', '🏃'];
const titles = ['Try setting up Beni', 'Enter your name and city', 'Try adding insurance', 'Choose care interests', 'Text Beni from your iPhone', 'Walkthrough complete'];
const descriptions = [
  'Practice the account setup, then see how to reach Beni in iPhone Messages. Nothing is saved or sent.',
  'Use a nickname or sample details. These fields are for this walkthrough only.',
  'In your real account, upload your insurer’s PDF. Beni extracts benefits for you to review before activating the plan.',
  'Select the topics you want help with. This step is optional.',
  'Beni uses the Messages app already on your iPhone. You don’t need to install another app.',
  'You haven’t created an account yet. Create one to save your details and upload your insurance PDF.',
];

/** Deliberately local to this mount: this walkthrough never saves, uploads, or sends. */
export function OnboardingDemo({ onCreateAccount, onClose }: { onCreateAccount: () => void; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [plan, setPlan] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [messages, setMessages] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) heading.current?.focus();
    mounted.current = true;
  }, [step]);
  const next = () => setStep(value => value + 1);
  function restart() {
    setStep(0); setName(''); setCity(''); setPlan(false); setSelected([]); setConsent(false); setMessages(false);
  }
  return <main className="setup-page">
    <header className="setup-header">
      <span className="wordmark">beni.</span>
      <span className="setup-demo-label">Account setup demo</span>
      <Button variant="ghost" className="min-h-11" aria-label="Close onboarding demo" onClick={onClose}>Close</Button>
    </header>
    <section className="setup-walkthrough" aria-label="Onboarding walkthrough">
      <p className="setup-kicker">{step === 0 ? '4 steps · about 2 minutes' : step === 5 ? 'Demo only · nothing saved' : `Step ${step} of 4`}</p>
      {step > 0 && step < 5 && <ol className="setup-progress" aria-label="Setup progress">{steps.map((label, i) => <li key={label} aria-current={step === i + 1 ? 'step' : undefined}><span>{step > i + 1 ? '✓' : i + 1}</span> {label}</li>)}</ol>}
      <div className="setup-content" key={step}>
        <span className="setup-emoji" aria-hidden="true">{['👋', '✍️', '📄', '🌱', '💬', '🙌'][step]}</span>
        <h1 ref={heading} tabIndex={-1} className="setup-title">{titles[step]}</h1>
        <p className="setup-description">{descriptions[step]}</p>
        {step === 0 && <ol className="setup-roadmap">
          {[['✍️', 'Enter your details', 'Try a name and city.'], ['📄', 'Add insurance', 'Select a sample plan without uploading a file.'], ['🌱', 'Choose care interests', 'Pick topics such as dental or vision.'], ['💬', 'Find Beni in Messages', 'Learn how to start a text conversation.']].map(([emoji, title, detail], i) => <li key={title}><span aria-hidden="true">{emoji}</span><div><strong>{i + 1}. {title}</strong><p>{detail}</p></div></li>)}
        </ol>}
        {step === 1 && <form id="setup-details" onSubmit={e => { e.preventDefault(); next(); }} className="space-y-5 mt-7">
          <label className="field">First name<Input placeholder="Name or nickname" autoComplete="off" required maxLength={60} value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="field">City (optional)<Input placeholder="e.g. Berkeley" autoComplete="off" maxLength={100} value={city} onChange={e => setCity(e.target.value)} /></label>
        </form>}
        {step === 2 && <>
          <button type="button" className="setup-plan" aria-pressed={plan} onClick={() => setPlan(true)}><span aria-hidden="true">📄</span><span><strong>{plan ? 'Sample plan selected' : 'Select a sample plan'}</strong><small>Example only · no file uploaded or coverage extracted</small></span><span aria-hidden="true">{plan ? '✓' : '+'}</span></button>
          <p className="setup-tip">On iPhone, save your insurer’s PDF to Files. During real setup, tap <strong>browse files</strong> and choose the PDF. You can also add insurance later.</p>
        </>}
        {step === 3 && <>
          <div className="setup-interests" aria-label="Care interests">{interests.map((interest, i) => <button type="button" key={interest} aria-pressed={selected.includes(interest)} onClick={() => setSelected(values => values.includes(interest) ? values.filter(value => value !== interest) : [...values, interest])}><span aria-hidden="true">{interestEmoji[i]}</span>{interest}<span aria-hidden="true">{selected.includes(interest) ? '✓' : '+'}</span></button>)}</div>
          <p className="setup-tip">{selected.length ? `${selected.length} ${selected.length === 1 ? 'interest' : 'interests'} selected.` : 'No interests selected. Continue to skip this step.'} You can change these during real setup.</p>
        </>}
        {step === 4 && <>
          <ol className="setup-ios"><li><span>1.</span><div><strong>Finish your real account setup</strong><p>Add your phone number and choose whether Beni can text you.</p></div></li><li><span>2.</span><div><strong>Tap “Text Beni” on your iPhone</strong><p>It opens Messages with Beni’s configured number. Nothing sends automatically.</p></div></li><li><span>3.</span><div><strong>Type a message and tap send</strong><p>Try “hi beni”. Save the number as “beni” in Contacts to find the conversation again.</p></div></li></ol>
          <label className="setup-consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /><span>Try text opt-in (optional)<small>This demo choice is not actual consent. In real setup, message and data rates may apply; reply STOP to opt out.</small></span></label>
          <Button type="button" variant="outline" className="w-full mt-5" onClick={() => setMessages(value => !value)}><span aria-hidden="true">💬</span>{messages ? 'Hide Messages preview' : 'Preview Messages'}</Button>
          {messages && <div className="setup-messages" role="status"><p className="font-medium">To: beni · example conversation</p><div className="setup-message">hi beni! where do I start?</div><p>Messages preview only. No text was sent. This demo is not connected to Beni.</p></div>}
        </>}
        {step === 5 && <>
          <dl className="setup-summary"><div><dt>Name</dt><dd>{name.trim() || 'Not entered'}</dd></div><div><dt>City</dt><dd>{city.trim() || 'Not entered'}</dd></div><div><dt>Insurance</dt><dd>{plan ? 'Sample plan selected' : 'Skipped'}</dd></div><div><dt>Care interests</dt><dd>{selected.length ? selected.join(', ') : 'Skipped'}</dd></div><div><dt>Texts</dt><dd>{consent ? 'Opt-in tried — not activated' : 'Not opted in'}</dd></div></dl>
          <p className="setup-small-note">No account created, files uploaded, or texts sent.</p>
        </>}
      </div>
      <div className="setup-actions">
        {step === 0 ? <Button size="lg" className="w-full" onClick={next}>Start demo</Button> : step === 5 ? <Button size="lg" className="w-full" onClick={onCreateAccount}>Create an account</Button> : <Button size="lg" className="w-full" {...(step === 1 ? { type: 'submit' as const, form: 'setup-details', disabled: !name.trim() } : { type: 'button' as const, onClick: next })}>{step === 4 ? 'Finish demo' : step === 2 && !plan ? 'Skip insurance' : 'Continue'}</Button>}
        {step === 0 ? <button type="button" className="setup-text-button" onClick={onCreateAccount}>Create an account instead</button> : step === 5 ? <button type="button" className="setup-text-button" onClick={restart}>Restart demo</button> : <button type="button" className="setup-text-button" onClick={() => { setMessages(false); setStep(value => value - 1); }}>Back</button>}
      </div>
    </section>
  </main>;
}
