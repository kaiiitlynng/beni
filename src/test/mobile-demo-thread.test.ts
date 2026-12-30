import { expect, it } from 'vitest';
import { newThread, sendText, suggestedReplies, type DemoThread } from '@/components/beni/mobile-demo/thread-script';

const run = (...texts: string[]) => texts.reduce<DemoThread>((thread, text) => sendText(thread, text, 'Sam'), newThread);
const last = (thread: DemoThread) => thread.messages[thread.messages.length - 1]!;

it('never holds time without a yes', () => {
  const proposed = run('hi beni', 'Find time for care', 'Afternoons');
  expect(proposed).toMatchObject({ ask: 'approve', held: false, slot: 'Thursday at 2:00 PM' });
  expect(sendText(proposed, 'Not now', 'Sam')).toMatchObject({ ask: 'style', held: false, slot: null });
  expect(sendText(proposed, 'hmm', 'Sam')).toMatchObject({ ask: 'approve', held: false });
  expect(sendText(proposed, 'Different time', 'Sam')).toMatchObject({ ask: 'when', held: false, slot: null });
  expect(sendText(proposed, 'yes', 'Sam')).toMatchObject({ ask: 'style', held: true });
});
it('makes no coverage claim when the plan is skipped', () => {
  const skipped = run('hi beni', 'Check my dental benefits', 'Not now');
  expect(skipped.ask).toBe('offer-time');
  expect(skipped.messages.map(message => message.text).join(' ')).not.toContain('2 preventive');
});
it('stays silent after STOP until START, then resumes the same question', () => {
  const stopped = run('hi beni', 'stop');
  expect(suggestedReplies(stopped)).toEqual(['START']);
  const ignored = sendText(stopped, 'Find time for care', 'Sam');
  expect(last(ignored).from).toBe('you');
  expect(sendText(ignored, 'START', 'Sam')).toMatchObject({ paused: false, ask: 'topic' });
});
it('answers HELP and unscripted text without losing the current question', () => {
  expect(last(run('hi beni', 'help')).text).toContain('Reply STOP');
  expect(run('hi beni', 'what is the weather').ask).toBe('topic');
});
it('offers a way forward at every question', () => {
  for (const topic of ['Check my dental benefits', 'Find time for care']) {
    const seen: DemoThread[] = [run('hi beni', topic)];
    for (let thread = seen.pop(); thread; thread = seen.pop()) {
      if (thread.ask === 'done' || thread.messages.length > 24) continue;
      expect(suggestedReplies(thread).length).toBeGreaterThan(0);
      for (const reply of suggestedReplies(thread)) {
        const next = sendText(thread, reply, 'Sam');
        expect(next.ask).not.toBe(thread.ask);
        if (reply !== 'Different time') seen.push(next);
      }
    }
  }
});
