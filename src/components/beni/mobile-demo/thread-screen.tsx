import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowUp, AudioLines, ChevronLeft, ChevronRight, FileText, Lock, Plus, Video, X } from 'lucide-react';
import { validatePdf } from '@/lib/beni';
import { demoBeniNumber } from './content';
import { IosKeyboard } from './ios-keyboard';
import { prefersReducedMotion, type DemoChannel } from './setup-rules';
import { firstText, sendPlan, sendText, suggestedReplies, type DemoThread } from './thread-script';

const typingDelay = 900;
export type ThreadTimes = { first: string; last: string };

/** Simulated Apple Messages: a compose sheet, then the thread. Sending only updates page state; files are used by name and never read. */
export function MobileDemoThread({ name, thread, channel, times, contactSaved, onChange, onSaveContact, onBack, onFinish }: {
  name: string; thread: DemoThread; channel: DemoChannel; times: ThreadTimes | null; contactSaved: boolean;
  onChange: (thread: DemoThread) => void; onSaveContact: () => void; onBack: () => void; onFinish: () => void;
}) {
  const started = thread.messages.length > 0;
  const [draft, setDraft] = useState(started ? '' : firstText);
  const [error, setError] = useState('');
  const [keyboard, setKeyboard] = useState(!started);
  /** Message count when Beni started typing; null when Beni is idle. */
  const [typing, setTyping] = useState<number | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const iMessage = channel === 'imessage';

  useEffect(() => { if (!started) input.current?.focus({ preventScroll: true }); }, [started]);
  useEffect(() => {
    if (typing === null) return;
    const timer = window.setTimeout(() => setTyping(null), typingDelay);
    return () => window.clearTimeout(timer);
  }, [typing]);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [thread.messages.length, typing, keyboard, error]);

  function update(next: DemoThread) {
    setError('');
    const replied = next.messages[next.messages.length - 1]?.from === 'beni';
    setTyping(replied && !prefersReducedMotion() ? next.messages.length : null);
    onChange(next);
  }
  function send(text: string) {
    if (!text.trim()) return;
    if (!started) { setKeyboard(false); input.current?.blur(); }
    update(sendText(thread, text, name));
    setDraft('');
  }
  function choosePlan(file?: File) {
    if (!file) return;
    const problem = validatePdf(file);
    if (problem) setError(problem); else update(sendPlan(thread, file.name));
  }
  function edit(change: (before: string, after: string, selected: boolean) => [string, string]) {
    const start = input.current?.selectionStart ?? draft.length;
    const end = input.current?.selectionEnd ?? draft.length;
    const [before, after] = change(draft.slice(0, start), draft.slice(end), end > start);
    setDraft((before + after).slice(0, 300));
    requestAnimationFrame(() => input.current?.setSelectionRange(before.length, before.length));
  }
  const insert = (text: string) => edit((before, after) => [before + text, after]);
  function submit(event: FormEvent) { event.preventDefault(); send(draft); }

  const lastSent = thread.messages.map(message => message.from).lastIndexOf('you');
  const messages = typing === null ? thread.messages : thread.messages.slice(0, lastSent + 1);
  const slots: { label: string; press: () => void }[] = typing !== null ? [] : suggestedReplies(thread).map(label => ({ label, press: () => { setKeyboard(false); send(label); } }));
  if (typing === null && !thread.paused) {
    if (thread.ask === 'plan') slots.unshift({ label: 'Upload insurance PDF', press: () => picker.current?.click() });
    if (thread.ask === 'done') slots.push({ label: 'Finish', press: onFinish });
  }
  if (!started) slots.push(...['I', 'you', 'I’m'].map(word => ({ label: word, press: () => insert(`${draft && !draft.endsWith(' ') ? ' ' : ''}${word} `) })));
  const strip: ReactNode = <div className="ios-strip" role="group" aria-label="Suggested replies">{slots.map(slot => <button key={slot.label} type="button" onClick={slot.press}>{slot.label}</button>)}</div>;

  const service = <p className="ios-service">{iMessage ? <>iMessage<span><Lock aria-hidden="true" />Encrypted</span></> : 'Text Message · SMS'}</p>;

  return <main className={`ios-messages${iMessage ? '' : ' ios-sms'}${started ? '' : ' ios-compose'}`}>
    {!started ? <>
      <button type="button" className="ios-return" onClick={onBack}>◀ Beni</button>
      <header className="ios-compose-head"><h1>{iMessage ? 'New iMessage' : 'New Message'}</h1><button type="button" className="ios-glass ios-round" aria-label="Close" onClick={onBack}><X /></button></header>
      <p className="ios-glass ios-to">To:<span>{demoBeniNumber}</span></p>
      {service}
      <div className="ios-spacer" />
    </> : <>
      <header className="ios-thread-head">
        <button type="button" className="ios-glass ios-round" aria-label="Back" onClick={onBack}><ChevronLeft /></button>
        <div className="ios-contact">
          {contactSaved ? <span className="ios-avatar ios-avatar-beni" aria-hidden="true">b.</span> : <span className="ios-avatar" aria-hidden="true"><svg viewBox="0 0 60 60"><circle cx="30" cy="23" r="11" /><ellipse cx="30" cy="48" rx="19" ry="11" /></svg></span>}
          <h1 className="ios-glass">{contactSaved ? 'beni 🌱' : 'Maybe: Beni'}<ChevronRight aria-hidden="true" /></h1>
        </div>
        <span className="ios-glass ios-round" aria-hidden="true"><Video /></span>
      </header>
      <div ref={log} className="ios-log" role="log" aria-label="Messages thread" tabIndex={0} onClick={() => setKeyboard(false)}>
        {service}
        {times && <p className="ios-stamp"><strong>Today</strong> {times.first}</p>}
        {messages.map((message, index) => {
          const last = messages[index + 1]?.from !== message.from;
          const who = <span className="sr-only">{message.from === 'you' ? 'You: ' : 'Beni: '}</span>;
          return <div key={index} className={`ios-message ios-${message.from}${last ? ' ios-last' : ''}`}>
            {message.card === 'file'
              ? <div className="ios-attachment">{who}<FileText aria-hidden="true" /><span>{message.text}<small>PDF Document</small></span></div>
              : <div className={`ios-bubble${last ? ' ios-tail' : ''}`}>{who}{message.text}</div>}
            {message.card === 'contact' && <button type="button" className="ios-attachment" aria-label={contactSaved ? 'Contact saved' : 'Save contact'} disabled={contactSaved} onClick={onSaveContact}>
              <span className="ios-avatar ios-avatar-beni" aria-hidden="true">b.</span><span>beni 🌱<small>{contactSaved ? 'Saved in this demo ✓' : 'Tap to save contact'}</small></span><ChevronRight aria-hidden="true" />
            </button>}
            {iMessage && times && index === lastSent && thread.messages.length > lastSent + 1 && <p className="ios-receipt"><strong>Read</strong> {times.last}</p>}
          </div>;
        })}
        {typing !== null && <div className="ios-message ios-beni"><div className="ios-bubble ios-typing" role="img" aria-label="Beni is typing"><i /><i /><i /></div></div>}
      </div>
    </>}
    <div className="ios-bottom">
      {error && <p role="alert" className="ios-error">{error}</p>}
      {started && !keyboard && slots.length > 0 && strip}
      <form onSubmit={submit} className="ios-composer">
        <input ref={picker} type="file" aria-label="Health insurance PDF" accept="application/pdf,.pdf" className="hidden" onChange={event => { choosePlan(event.target.files?.[0]); event.target.value = ''; }} />
        <button type="button" className="ios-glass ios-round" aria-label="Attach insurance PDF" disabled={!started || thread.paused} onClick={() => picker.current?.click()}><Plus /></button>
        <div className="ios-glass ios-field">
          <input ref={input} aria-label="Message" placeholder={iMessage ? 'iMessage' : 'Text Message'} inputMode="none" autoComplete="off" maxLength={300} value={draft} onFocus={() => setKeyboard(true)} onClick={() => setKeyboard(true)} onChange={event => setDraft(event.target.value)} />
          {draft.trim() ? <button type="submit" aria-label="Send"><ArrowUp /></button> : <AudioLines aria-hidden="true" />}
        </div>
      </form>
    </div>
    {keyboard && <IosKeyboard strip={strip} onType={insert} onDelete={() => edit((before, after, selected) => [selected ? before : [...before].slice(0, -1).join(''), after])} onReturn={() => send(draft)} />}
  </main>;
}
