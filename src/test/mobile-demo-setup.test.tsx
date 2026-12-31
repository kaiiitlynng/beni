import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MobileDemoSetup } from '@/components/beni/mobile-demo/setup-screens';
import { demoCodeResult, formatDemoPhone, phoneDigits, validDemoEmail, validDemoPhone } from '@/components/beni/mobile-demo/setup-rules';

const fetchSpy = vi.fn();
beforeEach(() => {
  fetchSpy.mockClear();
  vi.stubGlobal('fetch', fetchSpy);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(document.querySelector('a[href^="sms:"],a[download],input[type="password"]')).toBeNull();
  expect(document.body).not.toHaveTextContent(/demo|sample/i);
  cleanup(); vi.useRealTimers(); vi.unstubAllGlobals();
});

const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
function reachCode() { fill('Mobile number', '4155550123'); tap('Send code'); }
function reachThread() {
  reachCode(); fill('Verification code', '123456');
  fill('First name', '  Kaitlyn '); fill('Last name', 'Test'); fill('Email', 'k@example.com'); tap('Continue');
  tap('Choose plan'); tap('Text Beni');
}
const setup = (onExit = vi.fn()) => { render(<MobileDemoSetup onExit={onExit} />); return onExit; };

it('formats numbers for each country and checks email', () => {
  expect(phoneDigits('+1 (415) 555-0123', 'US')).toBe('4155550123');
  expect(formatDemoPhone('4155550123', 'US')).toBe('(415) 555-0123');
  expect(phoneDigits('+44 07700 900123', 'GB')).toBe('7700900123');
  expect(formatDemoPhone('7700900123', 'GB')).toBe('7700 900 123');
  expect(phoneDigits('9100000001', 'IN')).toBe('9100000001');
  expect(formatDemoPhone('412', 'AU')).toBe('412');
  expect(validDemoPhone('41555', 'US')).toBe(false);
  expect(validDemoPhone('4155550123', 'US')).toBe(true);
  expect(validDemoPhone('412345678', 'AU')).toBe(true);
  expect(validDemoEmail('you@example.com')).toBe(true);
  expect(validDemoEmail('you@example')).toBe(false);
  expect(['123456', '999999', '654321'].map(demoCodeResult)).toEqual(['verified', 'expired', 'invalid']);
});
it('requires a complete number for the chosen country', () => {
  setup();
  fill('Mobile number', '41555'); tap('Send code');
  expect(screen.getByRole('alert')).toHaveTextContent('United States numbers have 10 digits');
  fill('Country code', 'AU'); fill('Mobile number', '0412345678'); tap('Send code');
  expect(screen.getByRole('button', { name: 'Change number +61 412 345 678' })).toBeVisible();
});
it('opens the number pad when the code boxes are tapped, and fills from Messages', () => {
  setup(); reachCode();
  expect(screen.queryByRole('group', { name: 'Number pad' })).toBeNull();
  const boxes = screen.getByLabelText('Verification code');
  fireEvent.focus(boxes);
  const pad = within(screen.getByRole('group', { name: 'Number pad' }));
  for (const key of ['Digit 1', 'Digit 2', 'Delete']) fireEvent.click(pad.getByRole('button', { name: key }));
  expect(boxes).toHaveValue('1');
  fireEvent.blur(boxes);
  expect(screen.queryByRole('group', { name: 'Number pad' })).toBeNull();
  fireEvent.focus(boxes); tap('From Messages 123456');
  expect(screen.getByRole('heading', { name: 'Nice to meet you' })).toBeVisible();
});
it('checks the code on the sixth digit and clears a wrong or expired one', () => {
  setup(); reachCode();
  fill('Verification code', '000000');
  expect(screen.getByRole('alert')).toHaveTextContent('doesn’t match');
  expect(screen.getByLabelText('Verification code')).toHaveValue('');
  fill('Verification code', '999999');
  expect(screen.getByRole('alert')).toHaveTextContent('code expired');
  fill('Verification code', '123456');
  expect(screen.getByRole('heading', { name: 'Nice to meet you' })).toBeVisible();
});
it('locks resend for 30 seconds', () => {
  vi.useFakeTimers();
  setup(); reachCode(); tap('Didn’t get a code?');
  expect(screen.getByRole('button', { name: 'Resend code in 30s' })).toBeDisabled();
  for (let second = 0; second < 30; second++) act(() => { vi.advanceTimersByTime(1000); });
  tap('Resend code');
  expect(screen.getByRole('status')).toHaveTextContent('We sent a new code.');
});
it('requires both names and a valid email, and can sign out', () => {
  const onExit = setup(); reachCode(); fill('Verification code', '123456');
  tap('Continue');
  expect(screen.getByRole('alert')).toHaveTextContent('first and last name');
  fill('First name', 'Kaitlyn'); fill('Last name', 'Test'); fill('Email', 'nope'); tap('Continue');
  expect(screen.getByRole('alert')).toHaveTextContent('email doesn’t look right');
  tap('Sign out');
  expect(onExit).toHaveBeenCalledOnce();
});
it('goes from Choose plan to the plan, straight into Messages, and on to the end', () => {
  const onExit = setup(); reachCode(); fill('Verification code', '123456');
  fill('First name', '  Kaitlyn '); fill('Last name', 'Test'); fill('Email', 'k@example.com'); tap('Continue');
  expect(screen.queryByText(/skip for now|sample plan/i)).toBeNull();
  expect(document.querySelector('input[type="file"]')).toBeNull();
  tap('Attach your plan PDF from your HR portal or insurer’s app'); tap('Not my plan');
  tap('Choose plan');
  expect(screen.getByRole('heading', { name: 'Does this look right?' })).toBeVisible();
  expect(screen.getByRole('img', { name: 'Blue Cross Blue Shield of Massachusetts logo' })).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Blue Care Elect Preferred PPO' })).toBeVisible();
  for (const value of ['Kaitlyn Test', 'HubSpot']) expect(screen.getByText(value)).toBeVisible();
  tap('Not my plan'); tap('Choose plan'); tap('Text Beni');
  expect(screen.getByRole('heading', { name: 'New iMessage' })).toBeVisible();
  expect(screen.getByLabelText('Message')).toHaveValue('Hey Beni!');
  tap('Send');
  const log = screen.getByRole('log');
  expect(log).toHaveTextContent('Encrypted');
  expect(log).toHaveTextContent('Hey Kaitlyn! I’m Beni, your AI assistant');
  expect(log).toHaveTextContent('I’ve got your Blue Care Elect Preferred PPO plan.');
  expect(log).toHaveTextContent(/Read \d/);
  expect(screen.getByRole('heading', { name: 'Maybe: Beni' })).toBeVisible();
  tap('Save contact');
  expect(screen.getByRole('heading', { name: 'Beni' })).toBeVisible();
  for (const reply of ['Dental coverage', 'Find a time', 'Before work', 'Yes, hold it', 'Keep it short', 'Finish']) tap(reply);
  expect(screen.getByRole('heading', { name: 'You’re all set, Kaitlyn' })).toBeVisible();
  for (const value of ['Kaitlyn Test', 'k@example.com', 'Blue Care Elect Preferred PPO', 'Keep it short', 'Tuesday at 8:00 AM']) expect(screen.getByText(value)).toBeVisible();
  tap('Done');
  expect(onExit).toHaveBeenCalledOnce();
});
it('has no back button on the setup screens', () => {
  setup();
  const none = () => expect(screen.queryByRole('button', { name: /back/i })).toBeNull();
  none(); reachCode(); none(); fill('Verification code', '123456'); none();
});
it('types with the on-screen keyboard, which hides when the thread is tapped', () => {
  setup(); reachThread();
  const keys = within(screen.getByRole('group', { name: 'On-screen keyboard' }));
  const press = (name: string) => fireEvent.click(keys.getByRole('button', { name }));
  fill('Message', '');
  press('Shift'); press('Key H'); press('Key i'); press('Space'); press('Numbers'); press('Key 2'); press('Key 3'); press('Delete');
  expect(screen.getByLabelText('Message')).toHaveValue('Hi 2');
  press('Return');
  expect(screen.getByRole('log')).toHaveTextContent('Hi 2');
  fireEvent.click(screen.getByRole('log'));
  expect(screen.queryByRole('group', { name: 'On-screen keyboard' })).toBeNull();
  fireEvent.click(screen.getByLabelText('Message'));
  expect(screen.getByRole('group', { name: 'On-screen keyboard' })).toBeVisible();
});
it('keeps the thread when stepping back and returning', () => {
  setup(); reachThread(); tap('Send');
  tap('Back'); tap('Text Beni');
  expect(screen.getByRole('log')).toHaveTextContent('Hey Beni!');
  expect(screen.getByLabelText('Message')).toHaveValue('');
});
it('shows the filled code and Beni typing unless motion is reduced', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.useFakeTimers();
  setup(); reachCode(); fill('Verification code', '123456');
  expect(screen.getByLabelText('Verification code')).toHaveValue('123456');
  act(() => { vi.advanceTimersByTime(450); });
  fill('First name', 'Kaitlyn'); fill('Last name', 'Test'); fill('Email', 'k@example.com'); tap('Continue');
  tap('Choose plan'); tap('Text Beni'); tap('Send');
  expect(screen.getByLabelText('Beni is typing')).toBeVisible();
  expect(screen.getByRole('log')).not.toHaveTextContent('I’m Beni');
  act(() => { vi.advanceTimersByTime(900); });
  expect(screen.queryByLabelText('Beni is typing')).toBeNull();
  expect(screen.getByRole('log')).toHaveTextContent('I’m Beni');
});
it('opens each legal summary without calling itself a demo', () => {
  setup();
  for (const [link, title] of [['Terms', 'Terms of Service'], ['SMS Terms', 'SMS Terms'], ['Privacy Policy', 'Privacy Policy']] as const) {
    tap(link);
    expect(screen.getByRole('dialog', { name: title })).not.toHaveTextContent(/demo|sample/i);
    tap('Got it');
  }
});
