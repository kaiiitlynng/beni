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
it('guides SMS setup without choosing a channel and keeps messaging simulated', () => {
  render(<MobileDemoSetup onExit={vi.fn()} />);
  enterNameStep();
  fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Kaitlyn' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.getByText(/should have received a text from Beni/i)).toHaveTextContent('+1 (415) 555-0100');
  const steps = screen.getAllByRole('listitem');
  expect(steps[0]).toHaveTextContent('Tap the number at the top of the thread, tap Info, then Create New Contact and save as Beni.');
  expect(steps[1]).toHaveTextContent('Send hi beni in that same Messages thread to start chatting.');
  expect(steps[2]).toHaveTextContent('In your Messages list, swipe right or touch and hold Beni’s thread, then tap Pin.');
  fireEvent.click(screen.getByRole('button', { name: 'Preview Messages' }));
  expect(screen.getByLabelText('Messages preview')).toHaveTextContent('+1 (415) 555-0100');
  expect(screen.getByLabelText('Messages preview')).toHaveTextContent('Hey, Kaitlyn! It’s Beni.');
  expect(screen.getByLabelText('Messages preview').querySelector('.bubble-user')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Preview adding Beni to Contacts' }));
  fireEvent.click(screen.getByRole('button', { name: 'Preview sending “hi beni”' }));
  expect(screen.getByLabelText('Messages preview')).toHaveTextContent('hi beni');
  expect(screen.getByLabelText('Messages preview')).toHaveTextContent('Hey, Kaitlyn!');
  expect(screen.getByLabelText('Messages preview').querySelector('.bubble')).toHaveTextContent('It’s Beni.');
  fireEvent.click(screen.getByRole('button', { name: 'Finish setup preview' }));
  expect(screen.getByRole('heading', { name: 'All set, Kaitlyn.' })).toBeVisible();
  expect(document.querySelector('a[href^="sms:"],a[download],input[type="password"],input[type="file"]')).toBeNull();
});
it('requires a name, previews style, and completes without accounts or external actions', () => {
  const onExit = vi.fn();
  render(<MobileDemoSetup onExit={onExit} />);
  enterNameStep();
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Enter the name');
  fireEvent.change(screen.getByLabelText('First name'), { target: { value: '  Kaitlyn  ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Keep it short' }));
  expect(screen.getByLabelText('Reply preview')).toHaveTextContent('Hey, Kaitlyn. Let’s check your benefits.');
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  fireEvent.click(screen.getByRole('button', { name: 'Preview Messages' }));
  fireEvent.click(screen.getByRole('button', { name: 'Preview sending “hi beni”' }));
  fireEvent.click(screen.getByRole('button', { name: 'Finish setup preview' }));
  expect(screen.getByRole('heading', { name: 'All set, Kaitlyn.' })).toBeVisible();
  expect(screen.getByText('No account was created. The conversational demo is the next stage.')).toBeVisible();
  expect(document.querySelector('a[href^="sms:"],a[download],input[type="password"],input[type="file"]')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Restart demo' }));
  expect(onExit).toHaveBeenCalledOnce();
});