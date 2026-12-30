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
  cleanup(); vi.useRealTimers(); vi.unstubAllGlobals();
});

const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const pickFile = (name: string) => fireEvent.change(screen.getByLabelText('Health insurance PDF'), { target: { files: [new File(['x'], name)] } });
function reachCode() { fill('Mobile number', '4155550123'); tap('Send code'); }
function reachInsurance() {
  reachCode(); tap('From Messages 123456');
  fill('First name', '  Kaitlyn '); fill('Last name', 'Test'); fill('Email', 'k@example.com'); tap('Continue');
}
const setup = (onExit = vi.fn()) => { render(<MobileDemoSetup onExit={onExit} />); return onExit; };

it('formats US numbers and checks email', () => {
  expect(phoneDigits('+1 (415) 555-0123')).toBe('4155550123');
  expect(formatDemoPhone('4155550123')).toBe('(415) 555-0123');
  expect(validDemoPhone('41555')).toBe(false);
  expect(validDemoPhone('4155550123')).toBe(true);
  expect(validDemoEmail('you@example.com')).toBe(true);
  expect(validDemoEmail('you@example')).toBe(false);
  expect(['123456', '999999', '654321'].map(demoCodeResult)).toEqual(['verified', 'expired', 'invalid']);
});
it('requires a complete number', () => {
  setup();
  fill('Mobile number', '41555'); tap('Send code');
  expect(screen.getByRole('alert')).toHaveTextContent('complete 10-digit US mobile number');
});
it('checks the code on the sixth digit and clears a wrong or expired one', () => {
  setup(); reachCode();
  fill('Verification code', '000000');
  expect(screen.getByRole('alert')).toHaveTextContent('doesn’t match');
  expect(screen.getByLabelText('Verification code')).toHaveValue('');
  fill('Verification code', '999999');
  expect(screen.getByRole('alert')).toHaveTextContent('has expired');
  fill('Verification code', '123456');
  expect(screen.getByRole('heading', { name: 'Nice to meet you' })).toBeVisible();
});
it('locks resend for 30 seconds', () => {
  vi.useFakeTimers();
  setup(); reachCode(); tap('Didn’t get a code?');
  expect(screen.getByRole('button', { name: 'Resend code in 30s' })).toBeDisabled();
  for (let second = 0; second < 30; second++) act(() => { vi.advanceTimersByTime(1000); });
  tap('Resend code');
  expect(screen.getByRole('status')).toHaveTextContent('A new demo code is ready.');
});
it('requires both names and a valid email, and can sign out', () => {
  const onExit = setup(); reachCode(); fill('Verification code', '123456');
  tap('Continue');
  expect(screen.getByRole('alert')).toHaveTextContent('first and last name');
  fill('First name', 'Kaitlyn'); fill('Last name', 'Test'); fill('Email', 'nope'); tap('Continue');
  expect(screen.getByRole('alert')).toHaveTextContent('email address');
  tap('Sign out');
  expect(onExit).toHaveBeenCalledOnce();
});
it('connects an insurance PDF only after review, then texts over iMessage', () => {
  const onExit = setup(); reachInsurance();
  pickFile('photo.png');
  expect(screen.getByRole('alert')).toHaveTextContent('PDF');
  pickFile('my-plan.pdf');
  expect(screen.getByRole('heading', { name: 'Review your plan' })).toBeVisible();
  expect(screen.getByText(/doesn’t open your file/)).toBeVisible();
  expect(screen.getByText('Preventive dental')).toBeVisible();
  tap('Connect to Beni');
  expect(screen.getByRole('radio', { name: 'iMessage' })).toBeChecked();
  expect(screen.getByText(/Reply STOP to stop or HELP for help/)).toBeVisible();
  tap('Send a text');
  expect(screen.getByRole('heading', { name: 'New iMessage' })).toBeVisible();
  expect(screen.getByLabelText('Message')).toHaveValue('Hey Beni!');
  tap('Send');
  const log = screen.getByRole('log');
  expect(log).toHaveTextContent('Encrypted');
  expect(log).toHaveTextContent('Hey, Kaitlyn! I’m Beni, an AI assistant');
  expect(log).toHaveTextContent('I’ve got your plan.');
  expect(log).toHaveTextContent(/Read \d/);
  expect(screen.getByRole('heading', { name: 'Maybe: Beni' })).toBeVisible();
  tap('Save contact');
  expect(screen.getByRole('heading', { name: 'beni 🌱' })).toBeVisible();
  for (const reply of ['Check my dental benefits', 'Find a time', 'Mornings', 'Yes, hold it', 'Keep it short', 'Finish']) tap(reply);
  expect(screen.getByRole('heading', { name: 'All set, Kaitlyn.' })).toBeVisible();
  for (const value of ['Kaitlyn Test', 'k@example.com', 'my-plan.pdf', 'iMessage', 'Keep it short', 'Tuesday at 9:00 AM']) expect(screen.getByText(value)).toBeVisible();
  tap('Restart demo');
  expect(onExit).toHaveBeenCalledOnce();
});
it('does not connect a plan that was reviewed but skipped, and asks for it in an SMS thread', () => {
  setup(); reachInsurance();
  tap('Use a sample plan'); tap('Skip for now');
  fireEvent.click(screen.getByRole('radio', { name: 'SMS' })); tap('Send a text');
  expect(screen.getByRole('heading', { name: 'New Message' })).toBeVisible();
  tap('Send');
  const log = screen.getByRole('log');
  expect(log).toHaveTextContent('Text Message · SMS');
  expect(log).not.toHaveTextContent('Encrypted');
  expect(log).not.toHaveTextContent(/Read \d/);
  expect(log).toHaveTextContent('send me your health insurance PDF');
  expect(screen.getByRole('button', { name: 'Upload insurance PDF' })).toBeVisible();
  pickFile('late.pdf');
  expect(log).toHaveTextContent('late.pdf');
  expect(log).toHaveTextContent('This demo doesn’t open your file');
});
it('types with the on-screen keyboard', () => {
  setup(); reachInsurance(); tap('Skip for now'); tap('Send a text');
  const keys = within(screen.getByRole('group', { name: 'On-screen keyboard' }));
  const press = (name: string) => fireEvent.click(keys.getByRole('button', { name }));
  fill('Message', '');
  press('Shift'); press('Key H'); press('Key i'); press('Space'); press('Numbers'); press('Key 2'); press('Key 3'); press('Delete');
  expect(screen.getByLabelText('Message')).toHaveValue('Hi 2');
  press('Return');
  expect(screen.getByRole('log')).toHaveTextContent('Hi 2');
  expect(screen.queryByRole('group', { name: 'On-screen keyboard' })).toBeNull();
});
it('keeps the thread when stepping back and returning', () => {
  setup(); reachInsurance(); tap('Skip for now'); tap('Send a text'); tap('Send');
  tap('Back'); tap('Back to Messages');
  expect(screen.getByRole('log')).toHaveTextContent('Hey Beni!');
  expect(screen.getByLabelText('Message')).toHaveValue('');
});
it('shows Beni typing before the reply unless motion is reduced', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.useFakeTimers();
  setup(); reachInsurance(); tap('Use a sample plan');
  expect(screen.getByRole('heading', { name: 'Reading your plan' })).toBeVisible();
  act(() => { vi.advanceTimersByTime(1200); });
  tap('Connect to Beni'); tap('Send a text'); tap('Send');
  expect(screen.getByLabelText('Beni is typing')).toBeVisible();
  expect(screen.getByRole('log')).not.toHaveTextContent('I’m Beni');
  act(() => { vi.advanceTimersByTime(900); });
  expect(screen.queryByLabelText('Beni is typing')).toBeNull();
  expect(screen.getByRole('log')).toHaveTextContent('I’ve got the sample plan ready.');
});
