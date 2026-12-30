import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp, FileText, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { validatePdf } from '@/lib/beni';
import { demoBeniNumber } from './content';
import { firstText, sendPlan, sendText, suggestedReplies, type DemoThread } from './thread-script';

/** Simulated Messages thread. Sending only updates page state; a chosen plan is used by name and never read or uploaded. */
export function MobileDemoThread({ name, thread, contactSaved, onChange, onSaveContact, onFinish }: {
  name: string; thread: DemoThread; contactSaved: boolean;
  onChange: (thread: DemoThread) => void; onSaveContact: () => void; onFinish: () => void;
}) {
  const [draft, setDraft] = useState(thread.messages.length ? '' : firstText);
  const [error, setError] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const started = thread.messages.length > 0;
  const replies = suggestedReplies(thread);

  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [thread.messages.length, error]);

  function send(text: string) {
    if (!text.trim()) return;
    onChange(sendText(thread, text, name));
    setDraft(''); setError('');
  }
  function choosePlan(file?: File) {
    if (!file) return;
    const problem = validatePdf(file);
    setError(problem ?? '');
    if (!problem) onChange(sendPlan(thread, file.name));
  }
  function submit(event: FormEvent) { event.preventDefault(); send(draft); }

  return <div className="beni-thread">
    <h1 className="beni-thread-title">{contactSaved ? 'beni 🌱' : demoBeniNumber}</h1>
    <div ref={log} className="beni-thread-log" role="log" aria-label="Messages thread" tabIndex={0}>
      {!started && <p className="beni-setup-note beni-thread-empty">Your first text is ready to send.</p>}
      {thread.messages.map((message, index) => <div key={index} className={`bubble${message.from === 'you' ? ' bubble-sent' : ''}`}>
        <span className="sr-only">{message.from === 'you' ? 'You: ' : 'Beni: '}</span>{message.card === 'file' && <FileText className="beni-thread-file" aria-label="PDF" />}{message.text}
        {message.card === 'contact' && <div className="beni-thread-card">
          <strong>beni 🌱</strong><span>{demoBeniNumber}</span>
          <Button type="button" onClick={onSaveContact} disabled={contactSaved}>{contactSaved ? 'Saved in demo ✓' : 'Save contact'}</Button>
        </div>}
      </div>)}
    </div>
    <div className="beni-thread-bottom">
      {error && <p role="alert" className="beni-setup-error">{error}</p>}
      {thread.ask === 'plan' && !thread.paused && <Button type="button" onClick={() => picker.current?.click()}><FileText />Upload care plan</Button>}
      {replies.length > 0 && <div className="beni-thread-replies" role="group" aria-label="Suggested replies">
        {replies.map(reply => <Button type="button" variant="outline" key={reply} onClick={() => send(reply)}>{reply}</Button>)}
      </div>}
      {thread.ask === 'done' && !thread.paused && <Button size="lg" onClick={onFinish}>Finish</Button>}
      <form onSubmit={submit} className="beni-thread-composer">
        <input ref={picker} type="file" aria-label="Care plan PDF" accept="application/pdf,.pdf" className="hidden" onChange={event => { choosePlan(event.target.files?.[0]); event.target.value = ''; }} />
        {started && <Button type="button" variant="outline" size="icon" aria-label="Attach care plan" disabled={thread.paused} onClick={() => picker.current?.click()}><Plus /></Button>}
        <Input ref={input} aria-label="Text message" placeholder="Text message" autoComplete="off" maxLength={300} value={draft} onChange={event => setDraft(event.target.value)} />
        <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}><ArrowUp /></Button>
      </form>
    </div>
  </div>;
}
