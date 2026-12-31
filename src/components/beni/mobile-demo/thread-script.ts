import { parseConfirmation, smsKeyword } from '@/lib/agent-rules';
import { demoPlan } from './content';
import type { DemoStyle } from './setup-rules';

/** Scripted, fictional text thread. Pure transitions: one ask at a time, and nothing is held without a yes. */
export type ThreadAsk = 'first-text' | 'topic' | 'offer-time' | 'when' | 'approve' | 'style' | 'done';
export type ThreadMessage = { from: 'beni' | 'you'; text: string; card?: 'contact' };
export type DemoThread = {
  ask: ThreadAsk;
  messages: ThreadMessage[];
  slot: string | null;
  held: boolean;
  style: DemoStyle | null;
  paused: boolean;
};

export const firstText = 'Hey Beni!';
export const newThread: DemoThread = { ask: 'first-text', messages: [], slot: null, held: false, style: null, paused: false };

const replies: Record<ThreadAsk, readonly string[]> = {
  'first-text': [],
  topic: ['Dental coverage', 'Find a time'],
  'offer-time': ['Find a time', 'Not now'],
  when: ['Before work', 'Lunch break', 'After work'],
  approve: ['Yes, hold it', 'Different time', 'Not now'],
  style: ['Keep it short', 'Give me details', 'Make it fun'],
  done: [],
};

export function suggestedReplies(thread: DemoThread): readonly string[] {
  return thread.paused ? ['START'] : replies[thread.ask];
}

const askTopic = 'Where should we start?';
const finding = 'Good news: your plan covers 2 preventive dental visits a year (page 4).';
const askTimeForOne = 'Want to find time for one?';
const askWhen = 'What works best around your job?';
const askStyle = 'Last thing: how should I text you?';
const closing: Record<DemoStyle, string> = {
  'Keep it short': 'Say less. Text me anytime.',
  'Give me details': 'You got it. I’ll share what your plan says, where it says it and what to do next. Text me anytime.',
  'Make it fun': 'Deal! Insurance is about to get way less boring. Text me anytime 🌱',
};

function proposal(slot: string): string {
  return `How about ${slot}? I’ll hold an hour on your calendar. You’d still need to book the dentist.`;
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
        `Hey ${name}! I’m Beni, your AI assistant for health insurance.`,
        { from: 'beni', text: 'First, save my contact 👇', card: 'contact' },
        `I’ve got your ${demoPlan.insurer} ${demoPlan.name} plan. ${askTopic}`);
    case 'topic':
      if (/dental|benefit|cover|plan|teeth/.test(lower)) return reply({ ask: 'offer-time' }, finding, askTimeForOne);
      if (/time|calendar|care|visit|appointment/.test(lower)) return reply({ ask: 'when' }, askWhen);
      break;
    case 'offer-time':
      if (answer === 'no' || lower === 'not now') return reply({ ask: 'style' }, `No worries. ${askStyle}`);
      if (answer === 'yes' || /time|find/.test(lower)) return reply({ ask: 'when' }, askWhen);
      break;
    case 'when': {
      const slot = /lunch|midday/.test(lower) ? 'Wednesday at 12:00 PM' : /before|morning/.test(lower) ? 'Tuesday at 8:00 AM' : /after|evening/.test(lower) ? 'Thursday at 5:30 PM' : null;
      if (slot) return reply({ ask: 'approve', slot }, proposal(slot));
      break;
    }
    case 'approve':
      if (/different|another|change/.test(lower)) return reply({ ask: 'when', slot: null }, 'Sure. Before work, on your lunch break or after work?');
      if (answer === 'no' || lower === 'not now') return reply({ ask: 'style', slot: null }, `No worries, nothing was added. ${askStyle}`);
      if (answer === 'yes') return reply({ ask: 'style', held: true }, `Done! ${thread.slot} is on hold.`, askStyle);
      break;
    case 'style': {
      const style: DemoStyle | null = /short/.test(lower) ? 'Keep it short' : /detail/.test(lower) ? 'Give me details' : /fun/.test(lower) ? 'Make it fun' : null;
      if (style) return reply({ ask: 'done', style }, closing[style]);
      break;
    }
    case 'done':
      return reply({}, 'You’re all set! Tap Finish to wrap up.');
  }
  return reply({}, 'Sorry, I didn’t get that. Try one of the suggestions above the keyboard.');
}
