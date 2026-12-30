export type DemoStyle = 'Keep it short' | 'Give me details' | 'Make it fun';
export type DemoChannel = 'imessage' | 'sms';

/** US numbers only; a typed or pasted +1 is dropped because the field already shows it. */
export function phoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return (digits.length > 10 && digits.startsWith('1') ? digits.slice(1) : digits).slice(0, 10);
}

export function formatDemoPhone(digits: string): string {
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function validDemoPhone(digits: string): boolean {
  return /^\d{10}$/.test(digits) && !/^(\d)\1+$/.test(digits);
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
