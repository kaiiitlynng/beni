export const demoCountries = {
  US: { label: '🇺🇸 United States (+1)', prefix: '+1', length: 10 },
  CA: { label: '🇨🇦 Canada (+1)', prefix: '+1', length: 10 },
  GB: { label: '🇬🇧 United Kingdom (+44)', prefix: '+44', length: 10 },
  AU: { label: '🇦🇺 Australia (+61)', prefix: '+61', length: 9 },
} as const;
export type DemoCountry = keyof typeof demoCountries;
export type DemoStyle = 'Keep it short' | 'Give me details' | 'Make it fun';
export type DemoDestination = 'messages' | 'in-app';

export function phoneDigits(raw: string, country: DemoCountry): string {
  let digits = raw.replace(/\D/g, '');
  const config = demoCountries[country];
  if (digits.length > config.length && digits.startsWith(config.prefix.slice(1))) {
    digits = digits.slice(config.prefix.length - 1);
  }
  if ((country === 'GB' || country === 'AU') && digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, config.length);
}

export function formatDemoPhone(digits: string, country: DemoCountry): string {
  if (country === 'US' || country === 'CA') {
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return digits.match(/.{1,3}/g)?.join(' ') ?? '';
}

export function validDemoPhone(digits: string, country: DemoCountry): boolean {
  return digits.length === demoCountries[country].length && /^\d+$/.test(digits) && !/^(\d)\1+$/.test(digits);
}

export function demoCodeResult(code: string): 'verified' | 'expired' | 'invalid' {
  if (code === '123456') return 'verified';
  return code === '999999' ? 'expired' : 'invalid';
}

export function canPreviewMessages(consent: boolean, verified: boolean): boolean {
  return consent && verified;
}