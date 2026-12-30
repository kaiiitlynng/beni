import { parseConfirmation, smsKeyword } from '@/lib/agent-rules';
import type { DemoStyle } from './setup-rules';

/** Scripted, fictional text thread. Pure transitions: one ask at a time, and nothing is held without a yes. */
export type ThreadAsk = 'first-text' | 'topic' | 'plan' | 'offer-time' | 'when' | 'approve' | 'style' | 'done';
export type ThreadMessage = { from: 'beni' | 'you'; text: string; card?: 'contact' };
export type DemoThread = {
  ask: ThreadAsk;
  messages: ThreadMessage[];
  slot: string | null;
  held: boolean;
  style: DemoStyle | null;
  paused: boolean;
};

export const firstText = 'hi beni';
export const newThread: DemoThread = { ask: 'first-text', messages: [], slot: null, held: false, style: null, paused: false };

const replies: Record<ThreadAsk, readonly string[]> = {
  'first-text': [],
  topic: ['Check my dental benefits', 'Find time for care'],
  plan: ['Use a sample plan', 'Not now'],
  'offer-time': ['Find a time', 'Not now'],
  when: ['Mornings', 'Afternoons'],
  approve: ['Yes, hold it', 'Different time', 'Not now'],
  style: ['Keep it short', 'Give me details', 'Make it fun'],
  done: [],
};

export function suggestedReplies(thread: DemoThread): readonly string[] {
  return thread.paused ? ['START'] : replies[thread.ask];
}

const askWhen = 'When do visits usually suit you?';
const askStyle = 'Last question: how do you like your replies?';
const closing: Record<DemoStyle, string> = {
  'Keep it short': 'Got it. Text me anytime.',
  'Give me details': 'Got it. I’ll explain what your plan says, where it says it, and what to do next. Text me anytime.',
  'Make it fun': 'Deal! Your benefits plan is about to get some attention. Text me anytime 🌱',
};

function proposal(slot: string): string {
  return `How about a one-hour dental hold on ${slot}? It only blocks your calendar. It doesn’t book a dentist.`;
}

/** Adds the user's text and Beni's scripted reply. */
export function sendText(thread: DemoThread, raw: string, name: string): DemoThread {
  const text = raw.trim();
  if (!text) return thread;
  const said: DemoThread = { ...thread, messages: [...thread.messages, { from: 'you', text }] };
  const reply = (change: Partial<DemoThread>, ...lines: (string | ThreadMessage)[]): DemoThread => ({
    ...said,
    ...change,
    messages: [...said.messages, ...lines.map(line => typeof line === 'string' ? { from: 'beni' as const, text: line } : line)],
  });

  const keyword = smsKeyword(text);
  if (keyword === 'stop') return reply({ paused: true }, 'You’re unsubscribed from Beni texts. Reply START to turn them back on.');
  if (thread.paused) {
    if (keyword !== 'start') return said;
    return reply({ paused: false }, 'Welcome back! Beni texts are on again.');
  }
  if (/^help$/i.test(text)) return reply({}, 'Beni helps with health benefits and finding time for care. Reply STOP to stop texts.');

  const lower = text.toLowerCase();
  const answer = parseConfirmation(text);
  switch (thread.ask) {
    case 'first-text':
      return reply({ ask: 'topic' },
        `Hey, ${name}! I’m Beni, an AI assistant for your health benefits.`,
        { from: 'beni', text: 'Save my card so you know it’s me.', card: 'contact' },
        'What should we do first?');
    case 'topic':
      if (/dental|benefit|cover|plan|teeth/.test(lower)) return reply({ ask: 'plan' }, 'I’ll need your plan to answer that. Want to try it with a sample one?');
      if (/time|calendar|care|visit|appointment/.test(lower)) return reply({ ask: 'when' }, askWhen);
      break;
    case 'plan':
      if (answer === 'no' || lower === 'not now') return reply({ ask: 'offer-time' }, 'No problem. I won’t guess at your coverage without it. I can still help you find time for a visit.');
      if (answer === 'yes' || /sample|try/.test(lower)) return reply({ ask: 'offer-time' }, 'Found it. The sample plan covers 2 preventive dental visits a year (page 4).', 'Want to find time for one?');
      break;
    case 'offer-time':
      if (answer === 'no' || lower === 'not now') return reply({ ask: 'style' }, `Okay, we’ll leave it there. ${askStyle}`);
      if (answer === 'yes' || /time|find/.test(lower)) return reply({ ask: 'when' }, askWhen);
      break;
    case 'when': {
      const slot = /morning/.test(lower) ? 'Tuesday at 9:00 AM' : /afternoon/.test(lower) ? 'Thursday at 2:00 PM' : null;
      if (slot) return reply({ ask: 'approve', slot }, proposal(slot));
      break;
    }
    case 'approve':
      if (/different|another|change/.test(lower)) return reply({ ask: 'when', slot: null }, 'Sure. Mornings or afternoons?');
      if (answer === 'no' || lower === 'not now') return reply({ ask: 'style', slot: null }, `Okay, nothing was added. ${askStyle}`);
      if (answer === 'yes') return reply({ ask: 'style', held: true }, `Done. ${thread.slot} is held in this demo.`, askStyle);
      break;
    case 'style': {
      const style: DemoStyle | null = /short/.test(lower) ? 'Keep it short' : /detail/.test(lower) ? 'Give me details' : /fun/.test(lower) ? 'Make it fun' : null;
      if (style) return reply({ ask: 'done', style }, closing[style]);
      break;
    }
    case 'done':
      return reply({}, 'That’s the end of this demo thread.');
  }
  return reply({}, 'This demo follows a script. Try one of the replies below.');
}
