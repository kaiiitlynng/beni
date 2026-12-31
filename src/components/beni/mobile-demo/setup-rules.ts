export type DemoStyle = 'Keep it short' | 'Give me details' | 'Make it fun';

export const demoCountries = {
  US: { name: 'United States', flag: '🇺🇸', prefix: '+1', length: 10, example: '(555) 000-0000' },
  CA: { name: 'Canada', flag: '🇨🇦', prefix: '+1', length: 10, example: '(555) 000-0000' },
  GB: { name: 'United Kingdom', flag: '🇬🇧', prefix: '+44', length: 10, example: '7000 000 000' },
  AU: { name: 'Australia', flag: '🇦🇺', prefix: '+61', length: 9, example: '400 000 000' },
  IN: { name: 'India', flag: '🇮🇳', prefix: '+91', length: 10, example: '90000 00000' },
  MX: { name: 'Mexico', flag: '🇲🇽', prefix: '+52', length: 10, example: '55 0000 0000' },
} as const;
export type DemoCountry = keyof typeof demoCountries;
export const countryCodes = Object.keys(demoCountries) as DemoCountry[];

/** Drops a typed or pasted country code, because the field already shows it, and the leading 0 used inside the UK and Australia. */
export function phoneDigits(raw: string, country: DemoCountry): string {
  const { prefix, length } = demoCountries[country];
  const code = prefix.slice(1);
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith(code) && (digits.length > length || raw.trim().startsWith('+'))) digits = digits.slice(code.length);
  if (country === 'GB' || country === 'AU') digits = digits.replace(/^0/, '');
  return digits.slice(0, length);
}

export function formatDemoPhone(digits: string, country: DemoCountry): string {
  if (demoCountries[country].prefix === '+1') {
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  const groups = demoCountries[country].example.split(' ').map(group => group.length);
  let rest = digits;
  return groups.map(size => { const part = rest.slice(0, size); rest = rest.slice(size); return part; }).filter(Boolean).join(' ');
}

export function validDemoPhone(digits: string, country: DemoCountry): boolean {
  return digits.length === demoCountries[country].length && /^\d+$/.test(digits) && !/^(\d)\1+$/.test(digits);
}

export function validDemoEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export const demoCode = '123456';
export function demoCodeResult(code: string): 'verified' | 'expired' | 'invalid' {
  if (code === demoCode) return 'verified';
  return code === '999999' ? 'expired' : 'invalid';
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
