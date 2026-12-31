import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp, AudioLines, ChevronLeft, ChevronRight, Lock, Plus, Video, X } from 'lucide-react';
import { demoBeniNumber } from './content';
import { IosKeyboard } from './ios-keyboard';
import { prefersReducedMotion } from './setup-rules';
import { firstText, sendText, suggestedReplies, type DemoThread } from './thread-script';

const typingDelay = 900;
export type ThreadTimes = { first: string; last: string };

/** Simulated Apple Messages: a compose sheet, then the thread. Sending only updates page state. */
export function MobileDemoThread({ name, thread, times, contactSaved, onChange, onSaveContact, onBack, onFinish }: {
  name: string; thread: DemoThread; times: ThreadTimes | null; contactSaved: boolean;
  onChange: (thread: DemoThread) => void; onSaveContact: () => void; onBack: () => void; onFinish: () => void;
}) {
  const started = thread.messages.length > 0;
  const [draft, setDraft] = useState(started ? '' : firstText);
  const [keyboard, setKeyboard] = useState(true);
  /** Message count when Beni started typing; null when Beni is idle. */
  const [typing, setTyping] = useState<number | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { input.current?.focus({ preventScroll: true }); }, [started]);
  useEffect(() => {
    if (typing === null) return;
    const timer = window.setTimeout(() => setTyping(null), typingDelay);
    return () => window.clearTimeout(timer);
  }, [typing]);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [thread.messages.length, typing, keyboard]);

  function update(next: DemoThread) {
    const replied = next.messages[next.messages.length - 1]?.from === 'beni';
    setTyping(replied && !prefersReducedMotion() ? next.messages.length : null);
    onChange(next);
  }
  function send(text: string) {
    if (!text.trim()) return;
    update(sendText(thread, text, name));
    setDraft('');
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
  const slots: { label: string; press: () => void }[] = typing !== null ? [] : suggestedReplies(thread).map(label => ({ label, press: () => send(label) }));
  if (typing === null && !thread.paused && thread.ask === 'done') slots.push({ label: 'Finish', press: onFinish });
  if (!started) slots.push(...['i', 'you', 'i’m'].map(word => ({ label: word, press: () => insert(`${draft && !draft.endsWith(' ') ? ' ' : ''}${word} `) })));
  const strip = <div className={`ios-strip${started ? ' ios-strip-replies' : ''}`} role="group" aria-label={started ? 'Suggested replies' : 'Word suggestions'}>{slots.map(slot => <button key={slot.label} type="button" onClick={slot.press}>{slot.label}</button>)}{!started && <span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h7M2 13h6M3 18h4M10 20l6-16 6 16M12.5 14.5h7" /></svg></span>}</div>;
  const service = <p className="ios-service">iMessage<span><Lock aria-hidden="true" />Encrypted</span></p>;

  return <main className={`ios-messages${started ? '' : ' ios-compose'}`}>
    <StatusBar />
    {!started ? <>
      <button type="button" className="ios-return" onClick={onBack}>◀ Beni</button>
      <header className="ios-compose-head"><h1>New iMessage</h1><button type="button" className="ios-glass ios-round" aria-label="Close" onClick={onBack}><X /></button></header>
      <p className="ios-glass ios-to">To:<span>{demoBeniNumber}</span></p>
      {service}
      <div className="ios-spacer" />
    </> : <>
      <header className="ios-thread-head">
        <button type="button" className="ios-glass ios-round" aria-label="Back" onClick={onBack}><ChevronLeft /></button>
        <div className="ios-contact">
          <span className="ios-avatar" aria-hidden="true">{contactSaved ? 'B' : <svg viewBox="0 0 60 60"><circle cx="30" cy="22.7" r="11" /><path d="M11 47.5C14 42 21 39 30 39s16 3 19 8.5C45 53 38 56 30 56s-15-3-19-8.5Z" /></svg>}</span>
          <h1 className="ios-glass">{contactSaved ? 'Beni' : 'Maybe: Beni'}<ChevronRight aria-hidden="true" /></h1>
        </div>
        <span className="ios-glass ios-round" aria-hidden="true"><Video /></span>
      </header>
      <div ref={log} className="ios-log" role="log" aria-label="Messages thread" tabIndex={0} onClick={event => { if (!(event.target as HTMLElement).closest('button')) setKeyboard(false); }}>
        {service}
        {times && <p className="ios-stamp"><strong>Today</strong> {times.first}</p>}
        {messages.map((message, index) => {
          const last = messages[index + 1]?.from !== message.from;
          const who = <span className="sr-only">{message.from === 'you' ? 'You: ' : 'Beni: '}</span>;
          return <div key={index} className={`ios-message ios-${message.from}${last ? ' ios-last' : ''}`}>
            <div className={`ios-bubble${last ? ' ios-tail' : ''}`}>{who}{message.text}</div>
            {message.card === 'contact' && <button type="button" className="ios-attachment" aria-label={contactSaved ? 'Contact saved' : 'Save contact'} disabled={contactSaved} onClick={onSaveContact}>
              <span className="ios-avatar" aria-hidden="true">B</span><span>Beni<small>{contactSaved ? 'Saved' : 'Tap to save'}</small></span><ChevronRight aria-hidden="true" />
            </button>}
            {times && index === lastSent && thread.messages.length > lastSent + 1 && <p className="ios-receipt"><strong>Read</strong> {times.last}</p>}
          </div>;
        })}
        {typing !== null && <div className="ios-message ios-beni"><div className="ios-bubble ios-typing" role="img" aria-label="Beni is typing"><i /><i /><i /></div></div>}
      </div>
    </>}
    <div className={`ios-bottom${keyboard ? '' : ' ios-resting'}`}>
      <form onSubmit={submit} className="ios-composer">
        <span className="ios-glass ios-plus" aria-hidden="true"><Plus /></span>
        <div className="ios-glass ios-field">
          <input ref={input} aria-label="Message" placeholder="iMessage" inputMode="none" autoComplete="off" maxLength={300} value={draft} onFocus={() => setKeyboard(true)} onClick={() => setKeyboard(true)} onChange={event => setDraft(event.target.value)} />
          {draft.trim() ? <button type="submit" aria-label="Send"><ArrowUp /></button> : <AudioLines aria-hidden="true" />}
        </div>
      </form>
    </div>
    {keyboard && <IosKeyboard strip={strip} onType={insert} onDelete={() => edit((before, after, selected) => [selected ? before : [...before].slice(0, -1).join(''), after])} onReturn={() => send(draft)} />}
    <i className="ios-home" aria-hidden="true" />
  </main>;
}

/** Shown only in the desktop preview, because a real phone already has its own status bar. */
function StatusBar() {
  const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M$/, '');
  return <div className="ios-status" aria-hidden="true">
    <span>{time}</span>
    <svg viewBox="0 0 80 14" fill="currentColor">
      <rect x="0" y="9" width="3.5" height="4.5" rx="1" /><rect x="5.3" y="6.5" width="3.5" height="7" rx="1" /><rect x="10.6" y="3.5" width="3.5" height="10" rx="1" /><rect x="15.9" y=".5" width="3.5" height="13" rx="1" />
      <path d="M27 5.2a12 12 0 0 1 17 0M30 8.2a7.7 7.7 0 0 1 11 0" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="m35.5 13.5-3-3a4.3 4.3 0 0 1 6 0Z" />
      <rect x="51.5" y=".5" width="24" height="13" rx="4" fill="none" stroke="currentColor" opacity=".4" /><rect x="53.5" y="2.5" width="20" height="9" rx="2.3" /><path d="M77 5v4c1-.3 1.7-1 1.7-2S78 5.3 77 5Z" opacity=".5" />
    </svg>
  </div>;
}
