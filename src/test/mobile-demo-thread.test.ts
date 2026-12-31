import { expect, it } from 'vitest';
import { newThread, sendText, suggestedReplies, type DemoThread } from '@/components/beni/mobile-demo/thread-script';

const run = (...texts: string[]) => texts.reduce<DemoThread>((thread, text) => sendText(thread, text, 'Sam'), newThread);
const last = (thread: DemoThread) => thread.messages[thread.messages.length - 1]!;

it('never holds time without a yes', () => {
  const proposed = run('Hey Beni!', 'Find a time', 'After work');
  expect(proposed).toMatchObject({ ask: 'approve', held: false, slot: 'Thursday at 5:30 PM' });
  expect(sendText(proposed, 'Not now', 'Sam')).toMatchObject({ ask: 'style', held: false, slot: null });
  expect(sendText(proposed, 'hmm', 'Sam')).toMatchObject({ ask: 'approve', held: false });
  expect(sendText(proposed, 'Different time', 'Sam')).toMatchObject({ ask: 'when', held: false, slot: null });
  expect(sendText(proposed, 'yes', 'Sam')).toMatchObject({ ask: 'style', held: true });
});
it('stays silent after STOP until START, then resumes the same question', () => {
  const stopped = run('Hey Beni!', 'stop');
  expect(suggestedReplies(stopped)).toEqual(['START']);
  const ignored = sendText(stopped, 'Find a time', 'Sam');
  expect(last(ignored).from).toBe('you');
  expect(sendText(ignored, 'START', 'Sam')).toMatchObject({ paused: false, ask: 'topic' });
});
it('answers HELP and unscripted text without losing the current question', () => {
  expect(last(run('Hey Beni!', 'help')).text).toContain('Reply STOP');
  expect(run('Hey Beni!', 'what is the weather').ask).toBe('topic');
});
it('offers a way forward at every question', () => {
  const seen: DemoThread[] = [run('Hey Beni!')];
  for (let thread = seen.pop(); thread; thread = seen.pop()) {
    if (thread.ask === 'done') continue;
    expect(suggestedReplies(thread).length).toBeGreaterThan(0);
    for (const reply of suggestedReplies(thread)) {
      const next = sendText(thread, reply, 'Sam');
      expect(next.ask).not.toBe(thread.ask);
      if (reply !== 'Different time') seen.push(next);
    }
  }
});
it('understands typed times around the workday', () => {
  const asked = run('Hey Beni!', 'Find a time');
  const slot = (text: string) => sendText(asked, text, 'Sam').slot;
  expect(['before work', 'at lunch', 'after work', 'mornings', 'afternoon'].map(slot)).toEqual(['Tuesday at 8:00 AM', 'Wednesday at 12:00 PM', 'Thursday at 5:30 PM', 'Tuesday at 8:00 AM', 'Thursday at 5:30 PM']);
  expect(slot('whenever')).toBeNull();
});
it('never calls itself a demo in a reply', () => {
  const end = run('Hey Beni!', 'what is the weather', 'Find a time', 'After work', 'Not now', 'Make it fun', 'thanks');
  expect(end.ask).toBe('done');
  expect(end.messages.map(message => message.text).join(' ')).not.toMatch(/demo|script/i);
});
