/** Written for a new grad with a first job. Editable, fictional demo prompts; never loaded from a user's insurance or calendar. */
export const openingPrompts = [
  'What does my new job’s plan cover?',
  'Can I see a dentist after work?',
  'Is therapy covered? 🌱',
] as const;

/** Fictional demo sender, never used for a real SMS link or provider call. */
export const demoBeniNumber = '+1 (415) 555-0100';

/** A real insurer and plan name with a placeholder employer and benefits. Everyone sees this one, because no file is ever opened. The member name comes from the name step. */
export const demoPlan = {
  insurer: 'Blue Cross Blue Shield of Massachusetts',
  name: 'Blue Care Elect Preferred PPO',
  details: [
    { label: 'Coverage', value: 'Medical, dental, vision' },
    { label: 'Through', value: 'HubSpot' },
    { label: 'Plan year', value: 'Jan 1 – Dec 31, 2027' },
  ],
} as const;
