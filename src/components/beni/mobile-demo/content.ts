/** Editable, fictional demo prompts; never loaded from a user's insurance or calendar. */
export const openingPrompts = [
  { text: 'What dental benefits do I have?', emoji: '🦷' },
  { text: 'Help me find time for care', emoji: '📅' },
] as const;

/** Fictional demo sender, never used for a real SMS link or provider call. */
export const demoBeniNumber = '+1 (415) 555-0100';

/** Fictional benefits shown for every plan in the demo, whichever file is chosen. */
export const sampleBenefits = [
  { name: 'Preventive dental', detail: '2 visits a year', page: 4 },
  { name: 'Eye exam', detail: '1 visit a year', page: 6 },
  { name: 'Annual checkup', detail: '1 visit a year', page: 9 },
] as const;
