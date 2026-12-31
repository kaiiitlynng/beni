/** Written for a new grad with a first job. Editable, fictional demo prompts; never loaded from a user's insurance or calendar. */
export const openingPrompts = [
  'What does my new job’s plan cover?',
  'Can I see a dentist after work?',
  'Is therapy covered? 🌱',
] as const;

/** Fictional demo sender, never used for a real SMS link or provider call. */
export const demoBeniNumber = '+1 (415) 555-0100';

/** Fictional insurer and plan. Every demo visitor sees this one, because the demo never opens a file. */
export const demoPlan = {
  insurer: 'Fernway Health',
  name: 'Gold PPO',
  details: [
    { label: 'Coverage', value: 'Medical, dental, vision' },
    { label: 'Who’s covered', value: 'Just you' },
    { label: 'Through', value: 'Your employer' },
    { label: 'Plan year', value: 'Jan 1 – Dec 31, 2027' },
  ],
} as const;
