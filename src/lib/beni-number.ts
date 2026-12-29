/**
 * Builds an `sms:` link for beni's configured number, or null when none is configured.
 * With a body, `?&body=` is the form both iOS and Android Messages accept.
 */
export function smsHref(number: string | null | undefined, body?: string): string | null {
  const digits = (number ?? "").replace(/[^\d+]/g, "");
  if (!/^\+?\d{8,15}$/.test(digits)) return null;
  const to = `sms:${digits.startsWith("+") ? digits : `+${digits}`}`;
  return body ? `${to}?&body=${encodeURIComponent(body)}` : to;
}
