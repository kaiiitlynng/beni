import { expect, it } from 'vitest';
import { newThread, sendPlan, sendText, suggestedReplies, type DemoThread } from '@/components/beni/mobile-demo/thread-script';

const run = (...texts: string[]) => texts.reduce<DemoThread>((thread, text) => sendText(thread, text, 'Sam'), newThread);
const last = (thread: DemoThread) => thread.messages[thread.messages.length - 1]!;

it('never holds time without a yes', () => {
  const proposed = run('hi beni', 'Not now', 'Find time for care', 'Afternoons');
  expect(proposed).toMatchObject({ ask: 'approve', held: false, slot: 'Thursday at 2:00 PM' });
  expect(sendText(proposed, 'Not now', 'Sam')).toMatchObject({ ask: 'style', held: false, slot: null });
  expect(sendText(proposed, 'hmm', 'Sam')).toMatchObject({ ask: 'approve', held: false });
  expect(sendText(proposed, 'Different time', 'Sam')).toMatchObject({ ask: 'when', held: false, slot: null });
  expect(sendText(proposed, 'yes', 'Sam')).toMatchObject({ ask: 'style', held: true });
});
it('makes no coverage claim when the plan is skipped', () => {
  const skipped = run('hi beni', 'Not now', 'Check my dental benefits');
  expect(skipped.ask).toBe('offer-time');
  expect(skipped.messages.map(message => message.text).join(' ')).not.toContain('2 preventive');
  const added = sendPlan(skipped, 'plan.pdf');
  expect(added).toMatchObject({ ask: 'offer-time', plan: 'plan.pdf' });
  expect(added.messages.map(message => message.text).join(' ')).toContain('sample plan covers 2 preventive');
});
it('asks for the care plan first, and a later upload keeps the open question', () => {
  const asked = run('hi beni');
  expect(asked.ask).toBe('plan');
  expect(sendPlan(asked, 'plan.pdf')).toMatchObject({ ask: 'topic', plan: 'plan.pdf' });
  expect(sendPlan(run('hi beni', 'Not now', 'Find time for care', 'Mornings'), 'plan.pdf')).toMatchObject({ ask: 'approve', held: false });
  expect(sendPlan(run('hi beni', 'stop'), 'plan.pdf').plan).toBeNull();
});
it('stays silent after STOP until START, then resumes the same question', () => {
  const stopped = run('hi beni', 'stop');
  expect(suggestedReplies(stopped)).toEqual(['START']);
  const ignored = sendText(stopped, 'Find time for care', 'Sam');
  expect(last(ignored).from).toBe('you');
  expect(sendText(ignored, 'START', 'Sam')).toMatchObject({ paused: false, ask: 'plan' });
});
it('answers HELP and unscripted text without losing the current question', () => {
  expect(last(run('hi beni', 'help')).text).toContain('Reply STOP');
  expect(run('hi beni', 'what is the weather').ask).toBe('plan');
});
it('offers a way forward at every question', () => {
  for (const plan of ['Use a sample plan', 'Not now']) {
    const seen: DemoThread[] = [run('hi beni', plan)];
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
