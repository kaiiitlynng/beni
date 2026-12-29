import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, FileText, Heart, MessageCircle, Plus, Sparkles, Smartphone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const steps = ['you', 'your plan', 'your care', 'text beni'];
const interests = ['dental', 'vision', 'mental health', 'preventive care', 'physical therapy'];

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
  const title = step === 0 ? <>a little setup.<br /><em>a lot more care.</em></>
    : step === 1 ? <>first, let’s<br /><em>meet you.</em></>
    : step === 2 ? <>your plan.<br /><em>less mystery.</em></>
    : step === 3 ? <>what matters<br /><em>to you?</em></>
    : step === 4 ? <>meet beni.<br /><em>in your messages.</em></>
    : <>you + beni.<br /><em>a good beginning.</em></>;
  return <main className="setup-page">
    <header className="setup-header">
      <span className="wordmark">beni<span className="text-muted-foreground">.</span></span>
      <span className="setup-demo-label"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> interactive demo</span>
      <Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Close onboarding demo" onClick={onClose}><X /></Button>
    </header>
    <div className="setup-layout">
      <aside className="setup-aside">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">better care. already covered.</p>
        <h2 className="text-6xl mt-6 leading-tight">your care,<br /><em>with a little<br />company.</em></h2>
        <p className="text-sm text-muted-foreground leading-7 mt-6 max-w-64">less insurance overwhelm. more room for the life you’re living.</p>
        <div className="setup-aside-note"><Heart size={18} /><span>built around you.<br />one small step at a time.</span></div>
      </aside>
      <section className="setup-card" aria-label="Onboarding walkthrough">
        <div className="setup-card-top"><span className="text-xs uppercase tracking-[0.15em]">your little head start</span><span className="flex items-center gap-1.5 text-xs"><Sparkles size={13} /> about 2 minutes</span></div>
        {step > 0 && step < 5 && <ol className="setup-progress" aria-label="Setup progress">{steps.map((label, i) => <li key={label} aria-current={step === i + 1 ? 'step' : undefined}><span className={step >= i + 1 ? 'is-active' : ''}>{step > i + 1 ? <Check size={12} /> : i + 1}</span><span>{label}</span></li>)}</ol>}
        <div className="setup-content" key={step}>
          {step === 0 && <div className="setup-illustration" aria-hidden="true"><span className="setup-orbit orbit-one"><Heart size={20} /></span><span className="setup-orbit orbit-two"><MessageCircle size={20} /></span><div className="setup-friend"><span className="setup-eyes"><i /><i /></span><span className="setup-smile" /></div><span className="setup-spark"><Sparkles size={26} strokeWidth={1.4} /></span><span className="setup-note">hey, you.</span></div>}
          {step === 5 && <div className="setup-success" aria-hidden="true"><Check size={30} strokeWidth={1.5} /><Sparkles size={22} /></div>}
          <h1 ref={heading} tabIndex={-1} className="setup-title">{title}</h1>
          <p className="setup-description">{step === 0 ? 'your benefits deserve to be used. let’s make getting started feel easy.' : step === 1 ? 'a name and a place. that’s all we need to start this walkthrough.' : step === 2 ? 'in your real account, a PDF helps beni explain what your insurance actually covers.' : step === 3 ? 'pick a few things you’d like help with. there’s no wrong answer.' : step === 4 ? 'no new app to download. beni is a conversation in the Messages app on your iPhone.' : `${name.trim() || 'friend'}, you’ve tried the setup. create an account when you’re ready to make it yours.`}</p>
          {step === 0 && <>
            <div className="setup-roadmap">{[{ icon: FileText, text: 'make sense of your plan' }, { icon: Heart, text: 'make space for your care' }, { icon: MessageCircle, text: 'keep beni one text away' }].map(item => <div key={item.text}><span><item.icon size={18} strokeWidth={1.5} /></span>{item.text}<Check size={14} className="ml-auto" /></div>)}</div>
            <div className="setup-small-note">just exploring? nothing is saved or sent in this demo.</div>
          </>}
          {step === 1 && <form id="setup-details" onSubmit={e => { e.preventDefault(); next(); }} className="space-y-5 mt-7">
            <label className="field">what should we call you?<Input placeholder="your first name" autoComplete="off" required maxLength={60} value={name} onChange={e => setName(e.target.value)} /></label>
            <label className="field">where’s life happening right now? <span className="text-xs">city · optional</span><Input placeholder="e.g. Berkeley" autoComplete="off" maxLength={100} value={city} onChange={e => setCity(e.target.value)} /></label>
            <p className="setup-small-note">use a nickname if you like. these details stay in this demo only.</p>
          </form>}
          {step === 2 && <>
            <button type="button" className={`setup-upload ${plan ? 'is-selected' : ''}`} onClick={() => setPlan(true)}>
              <span className="setup-upload-icon">{plan ? <Check size={26} /> : <Plus size={26} />}</span>
              <strong>{plan ? 'sample plan selected' : 'try a sample plan'}</strong><span>{plan ? 'example only · no coverage extracted' : 'no file needed for the demo'}</span>
            </button>
            <div className="setup-tip"><FileText size={18} className="shrink-0" /><p>on iPhone, save your insurer’s PDF to Files. during real setup, tap <strong>browse files</strong> and choose it there.</p></div>
            <p className="setup-small-note">you’ll review the results before activating a real plan. no PDF handy? add it later.</p>
          </>}
          {step === 3 && <>
            <div className="setup-interests" aria-label="Care interests">{interests.map(interest => <button type="button" key={interest} aria-pressed={selected.includes(interest)} onClick={() => setSelected(values => values.includes(interest) ? values.filter(value => value !== interest) : [...values, interest])}>{selected.includes(interest) ? <Check size={16} /> : <Plus size={16} />}{interest}</button>)}</div>
            <div className="setup-tip"><Heart size={18} className="shrink-0" /><p>{selected.length ? `${selected.length} ${selected.length === 1 ? 'interest' : 'interests'} picked. a little direction goes a long way.` : 'not sure yet? skip this for now. you can change your preferences in real setup.'}</p></div>
          </>}
          {step === 4 && <>
            <ol className="setup-ios"><li><span>1</span><div><strong>finish your real account setup</strong><p>add your phone number and choose whether beni can text you.</p></div></li><li><span>2</span><div><strong>tap “Text Beni” on your iPhone</strong><p>it opens Messages with Beni’s configured number. nothing sends automatically.</p></div></li><li><span>3</span><div><strong>say hi, then tap send</strong><p>save the number as “beni” in Contacts so it’s easy to find again.</p></div></li></ol>
            <label className="setup-consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /><span>try opting in to texts <small>demo choice only, not actual consent. in real setup: message and data rates may apply; reply STOP to opt out. consent is optional.</small></span></label>
            <Button type="button" variant="outline" className="w-full mt-4" onClick={() => setMessages(value => !value)}><Smartphone size={16} />{messages ? 'hide Messages preview' : 'preview opening Messages'}</Button>
            {messages && <div className="setup-messages" role="status"><div className="flex items-center justify-between border-b border-border/30 pb-3 mb-4"><ArrowLeft size={16} /><span className="font-medium">beni</span><MessageCircle size={16} /></div><div className="setup-message">hi beni! where do I start?</div><p>Messages preview only. no text was sent, and this demo isn’t connected.</p></div>}
          </>}
          {step === 5 && <>
            <ul className="setup-summary"><li><Check size={16} />{name.trim() || 'your name'}{city.trim() && ` · ${city.trim()}`}</li><li><Check size={16} />{plan ? 'sample plan explored' : 'insurance can come later'}</li><li><Check size={16} />{selected.length ? `${selected.length} care interests picked` : 'care preferences kept open'}</li><li><Check size={16} />{consent ? 'text opt-in explored — not activated' : 'you’re in control of texts'}</li></ul>
            <div className="setup-small-note">demo complete. no account created, files uploaded, or texts sent.</div>
          </>}
        </div>
        <div className="setup-actions">
          {step === 0 ? <Button size="lg" className="w-full" onClick={next}>let’s meet beni <ArrowRight /></Button> : step === 5 ? <Button size="lg" className="w-full" onClick={onCreateAccount}>create my real account <ArrowRight /></Button> : <Button size="lg" className="w-full" {...(step === 1 ? { type: 'submit' as const, form: 'setup-details', disabled: !name.trim() } : { type: 'button' as const, onClick: next })}>{step === 4 ? 'finish the walkthrough' : step === 2 && !plan ? 'I’ll add my plan later' : 'continue'}<ArrowRight /></Button>}
          {step === 0 ? <button type="button" className="setup-text-button" onClick={onCreateAccount}>ready for the real thing? create an account</button> : step === 5 ? <button type="button" className="setup-text-button" onClick={restart}>take another little tour</button> : <div className="flex justify-between items-center gap-3"><button type="button" className="setup-text-button" onClick={() => { setMessages(false); setStep(value => value - 1); }}><ArrowLeft size={14} /> back</button><span className="text-xs text-muted-foreground">{step} of 4 · no rush</span></div>}
        </div>
      </section>
    </div>
    <footer className="setup-footer"><Heart size={13} /> a little less overwhelm. a little more you.</footer>
  </main>;
}