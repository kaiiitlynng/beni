import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { MobileDemoOpening } from '@/components/beni/mobile-demo/open-screen';
afterEach(cleanup);
function Harness() {
  const [started, setStarted] = useState(false);
  return <MobileDemoOpening started={started} onStart={() => setStarted(true)} onReturning={() => setStarted(true)}><p>Next step</p></MobileDemoOpening>;
}
it('starts setup directly without selecting or carrying a first message', () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole('button', { name: 'Get started' }));
  expect(screen.getByText('Next step')).toBeVisible();
  expect(screen.queryByText(/Your first text:/)).toBeNull();
  expect(document.querySelector('a[href^="sms:"],a[download],input[type="password"]')).toBeNull();
});
it('does not trigger either entry action when a visual bubble is clicked', () => {
  const onStart = vi.fn(); const onReturning = vi.fn();
  render(<MobileDemoOpening started={false} onStart={onStart} onReturning={onReturning}><p>Next step</p></MobileDemoOpening>);
  expect(screen.getByRole('heading', { name: 'Your health insurance partner' })).toBeVisible();
  expect(document.querySelectorAll('.ios-bubble')).toHaveLength(3);
  fireEvent.click(screen.getByText('Can I see a dentist after work?'));
  expect(onStart).not.toHaveBeenCalled();
  expect(onReturning).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'I already have an account' }));
  expect(onReturning).toHaveBeenCalledOnce();
});
