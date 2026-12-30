import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MobileDemoSetup } from '@/components/beni/mobile-demo/setup-screens';
import { demoCodeResult, formatDemoPhone, phoneDigits, validDemoPhone } from '@/components/beni/mobile-demo/setup-rules';

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
it('formats real number entry and requires a complete number', () => {
  expect(phoneDigits('+1 (415) 555-0123', 'US')).toBe('4155550123');
  expect(formatDemoPhone('4155550123', 'US')).toBe('(415) 555-0123');
  expect(phoneDigits('07700 900123', 'GB')).toBe('7700900123');
  expect(validDemoPhone('41555', 'US')).toBe(false);
  expect(validDemoPhone('4155550123', 'US')).toBe(true);
  render(<MobileDemoSetup onExit={vi.fn()} />);
  fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: '41555' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Enter a complete 10-digit US mobile number');
  expect(screen.queryByRole('combobox')).toBeNull();
});
it('uses only fixed simulated verification codes, with failure and expiry states', () => {
  expect(demoCodeResult('123456')).toBe('verified');
  expect(demoCodeResult('000000')).toBe('invalid');
  expect(demoCodeResult('999999')).toBe('expired');
  expect(demoCodeResult('654321')).toBe('invalid');
});
it('locks resend for 30 seconds and verifies only the demo success code', () => {
  vi.useFakeTimers();
  render(<MobileDemoSetup onExit={vi.fn()} />);
  fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: '4155550123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.getByRole('button', { name: 'Resend code in 30s' })).toBeDisabled();
  for (let second = 0; second < 30; second++) act(() => { vi.advanceTimersByTime(1000); });
  fireEvent.click(screen.getByRole('button', { name: 'Resend code' }));
  expect(screen.getByRole('status')).toHaveTextContent('A fresh code is ready in the walkthrough.');
  expect(screen.getByRole('button', { name: 'Resend code in 30s' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '000000' } });
  fireEvent.click(screen.getByRole('button', { name: 'Verify code' }));
  expect(screen.getByRole('alert')).toHaveTextContent('doesn’t match');
  fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '999999' } });
  fireEvent.click(screen.getByRole('button', { name: 'Verify code' }));
  expect(screen.getByRole('alert')).toHaveTextContent('has expired');
  fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '123456' } });
  fireEvent.click(screen.getByRole('button', { name: 'Verify code' }));
  expect(screen.getByRole('heading', { name: 'Hey, Sam.' })).toBeVisible();
});
function enterNameStep() {
  fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: '4155550123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '123456' } });
  fireEvent.click(screen.getByRole('button', { name: 'Verify code' }));
}
function reachThread() {
  enterNameStep();
  fireEvent.change(screen.getByLabelText('First name'), { target: { value: '  Kaitlyn  ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  fireEvent.click(screen.getByRole('button', { name: 'Text Beni' }));
}
const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
it('requires a name and shows text terms before the first text', () => {
  render(<MobileDemoSetup onExit={vi.fn()} />);
  enterNameStep();
  tap('Continue');
  expect(screen.getByRole('alert')).toHaveTextContent('Enter the name');
  fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Kaitlyn' } });
  tap('Continue');
  expect(screen.getByText(/Reply STOP to stop or HELP for help/)).toBeVisible();
});
it('lets the user send the first text, then finishes setup inside the thread', () => {
  const onExit = vi.fn();
  render(<MobileDemoSetup onExit={onExit} />);
  reachThread();
  const log = screen.getByRole('log');
  expect(log.querySelector('.bubble')).toBeNull();
  expect(screen.getByLabelText('Text message')).toHaveValue('hi beni');
  tap('Send');
  expect(log.querySelector('.bubble')).toHaveTextContent('You: hi beni');
  expect(log).toHaveTextContent('Hey, Kaitlyn! I’m Beni, an AI assistant');
  tap('Save contact');
  expect(screen.getByRole('heading', { name: 'beni 🌱' })).toBeVisible();
  const picker = screen.getByLabelText('Care plan PDF');
  fireEvent.change(picker, { target: { files: [new File(['x'], 'photo.png', { type: 'image/png' })] } });
  expect(screen.getByRole('alert')).toBeVisible();
  expect(log).not.toHaveTextContent('photo.png');
  const fetchSpy = vi.fn(); vi.stubGlobal('fetch', fetchSpy);
  fireEvent.change(picker, { target: { files: [new File(['x'], 'my-plan.pdf', { type: 'application/pdf' })] } });
  expect(screen.queryByRole('alert')).toBeNull();
  expect(log).toHaveTextContent('my-plan.pdf');
  expect(log).toHaveTextContent('This demo doesn’t open your file');
  expect(fetchSpy).not.toHaveBeenCalled();
  for (const reply of ['Check my dental benefits', 'Find a time', 'Mornings', 'Yes, hold it', 'Keep it short']) tap(reply);
  tap('Finish');
  expect(screen.getByRole('heading', { name: 'All set, Kaitlyn.' })).toBeVisible();
  expect(screen.getByText('my-plan.pdf')).toBeVisible();
  expect(screen.getByText('Tuesday at 9:00 AM')).toBeVisible();
  expect(screen.getByText('Keep it short')).toBeVisible();
  expect(document.querySelector('a[href^="sms:"],a[download],input[type="password"],input[type="file"]')).toBeNull();
  tap('Restart demo');
  expect(onExit).toHaveBeenCalledOnce();
});
it('keeps the thread when stepping back and returning', () => {
  render(<MobileDemoSetup onExit={vi.fn()} />);
  reachThread();
  tap('Send');
  tap('← Back');
  tap('Back to Messages');
  expect(screen.getByRole('log')).toHaveTextContent('hi beni');
  expect(screen.getByLabelText('Text message')).toHaveValue('');
});
