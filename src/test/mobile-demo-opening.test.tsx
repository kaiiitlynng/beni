import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { useState } from 'react';
import { MobileDemoOpening } from '@/components/beni/mobile-demo/open-screen';
afterEach(cleanup);
function Harness() {
  const [started, setStarted] = useState(false);
  const [selected, setSelected] = useState('');
  return <MobileDemoOpening started={started} selected={selected} onSelect={setSelected} onStart={() => setStarted(true)} onReturning={() => setStarted(true)}><p>Next step</p></MobileDemoOpening>;
}
it('carries the selected first message into setup without external actions', () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole('button', { name: 'Help me find time for care' }));
  fireEvent.click(screen.getByRole('button', { name: 'Get started' }));
  expect(screen.getByRole('status')).toHaveTextContent('Your first text: Help me find time for care');
  expect(screen.getByText('Next step')).toBeVisible();
  expect(document.querySelector('a[href^="sms:"],a[download],input[type="password"]')).toBeNull();
});
it('lets the user start without choosing a prompt', () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole('button', { name: 'Get started' }));
  expect(screen.getByText('Next step')).toBeVisible();
  expect(screen.queryByText(/Your first text:/)).toBeNull();
});
