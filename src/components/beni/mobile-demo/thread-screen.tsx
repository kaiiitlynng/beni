import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { demoBeniNumber } from './content';
import { firstText, sendText, suggestedReplies, type DemoThread } from './thread-script';

/** Simulated Messages thread. Sending only updates page state. */
export function MobileDemoThread({ name, thread, contactSaved, onChange, onSaveContact, onFinish }: {
  name: string; thread: DemoThread; contactSaved: boolean;
  onChange: (thread: DemoThread) => void; onSaveContact: () => void; onFinish: () => void;
}) {
  const [draft, setDraft] = useState(thread.messages.length ? '' : firstText);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const started = thread.messages.length > 0;
  const replies = suggestedReplies(thread);

  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [thread.messages.length]);

  function send(text: string) {
    if (!text.trim()) return;
    onChange(sendText(thread, text, name));
    setDraft('');
  }
  function submit(event: FormEvent) { event.preventDefault(); send(draft); }

  return <div className="beni-thread">
    <h1 className="beni-thread-title">{contactSaved ? 'beni 🌱' : demoBeniNumber}</h1>
    <div ref={log} className="beni-thread-log" role="log" aria-label="Messages thread" tabIndex={0}>
      {!started && <p className="beni-setup-note beni-thread-empty">Your first text is ready to send.</p>}
      {thread.messages.map((message, index) => <div key={index} className={`bubble${message.from === 'you' ? ' bubble-sent' : ''}`}>
        <span className="sr-only">{message.from === 'you' ? 'You: ' : 'Beni: '}</span>{message.text}
        {message.card === 'contact' && <div className="beni-thread-card">
          <strong>beni 🌱</strong><span>{demoBeniNumber}</span>
          <Button type="button" onClick={onSaveContact} disabled={contactSaved}>{contactSaved ? 'Saved in demo ✓' : 'Save contact'}</Button>
        </div>}
      </div>)}
    </div>
    <div className="beni-thread-bottom">
      {replies.length > 0 && <div className="beni-thread-replies" role="group" aria-label="Suggested replies">
        {replies.map(reply => <Button type="button" variant="outline" key={reply} onClick={() => send(reply)}>{reply}</Button>)}
      </div>}
      {thread.ask === 'done' && !thread.paused && <Button size="lg" onClick={onFinish}>Finish</Button>}
      <form onSubmit={submit} className="beni-thread-composer">
        <Input ref={input} aria-label="Text message" placeholder="Text message" autoComplete="off" maxLength={300} value={draft} onChange={event => setDraft(event.target.value)} />
        <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}><ArrowUp /></Button>
      </form>
    </div>
  </div>;
}
