import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SetupFlow, displayPhone, type SetupPatch } from '@/components/beni/setup-flow';
import { smsHref } from '@/lib/beni-number';

afterEach(cleanup);

const blank = { first_name: '', phone: '', current_city: '', interests: [], sms_consent: false };
function setup(over: Partial<Parameters<typeof SetupFlow>[0]> = {}) {
  const onSave = vi.fn(async (_patch: SetupPatch): Promise<string | null> => null);
  const onDone = vi.fn();
  render(<SetupFlow initial={blank} complete={false} beniNumber="+14155550100" hasPlan={false} textReceived={false} upload={<div>upload</div>} onSave={onSave} onDone={onDone} onClose={vi.fn()} {...over} />);
  return { onSave, onDone };
}
async function toMessages(phone = '(408) 555-1234') {
  fireEvent.click(screen.getByRole('button', { name: 'Start' }));
  fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Kai' } });
  fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: phone } });
  fireEvent.submit(screen.getByLabelText('First name').closest('form')!);
  fireEvent.click(await screen.findByRole('button', { name: 'Skip for now' }));
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  await screen.findByRole('checkbox');
}

describe('account setup', () => {
  it('rejects a phone number it cannot text and saves nothing', () => {
    const { onSave } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Kai' } });
    fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: '555-1234' } });
    fireEvent.submit(screen.getByLabelText('First name').closest('form')!);
    expect(screen.getByRole('alert')).toHaveTextContent('10-digit US number');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves the real number in international form without turning texts on', async () => {
    const { onSave } = setup();
    await toMessages();
    expect(onSave).toHaveBeenCalledWith({ first_name: 'Kai', phone: '+14085551234', current_city: '' });
    expect(onSave.mock.calls.some(([patch]) => patch.sms_consent)).toBe(false);
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('offers the Messages link only after the user allows texts', async () => {
    const { onSave } = setup();
    await toMessages();
    expect(document.querySelector('a[href^="sms:"]')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox'));
    await waitFor(() => expect(screen.getByRole('checkbox')).toBeChecked());
    expect(onSave).toHaveBeenCalledWith({ sms_consent: true });
    expect(screen.getByRole('link', { name: /Open Messages/ })).toHaveAttribute('href', 'sms:+14155550100?&body=hi%20beni');
  });

  it('keeps texts off when saving consent fails', async () => {
    const { onSave } = setup();
    await toMessages();
    onSave.mockResolvedValueOnce('Your answers could not be saved.');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be saved');
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(document.querySelector('a[href^="sms:"]')).toBeNull();
  });

  it('marks setup complete only when the user finishes', async () => {
    const { onSave, onDone } = setup();
    await toMessages();
    expect(onSave.mock.calls.some(([patch]) => patch.onboarding_complete)).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Finish setup' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Go to my benefits' }));
    expect(onSave).toHaveBeenLastCalledWith({ onboarding_complete: true });
    expect(onDone).toHaveBeenCalledOnce();
  });
});

describe('phone and Messages formatting', () => {
  it('shows US numbers in the familiar form', () => expect(displayPhone('+14155550100')).toBe('(415) 555-0100'));
  it('prefills the first text in a link iPhone accepts', () => expect(smsHref('+1 (415) 555-0100', 'hi beni')).toBe('sms:+14155550100?&body=hi%20beni'));
});

describe('demo isolation', () => {
  it('accepts realistic details and previews Messages without saving or external links', async () => {
    const { onSave, onDone } = setup({ demo: true });
    await toMessages();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(screen.getByRole('button', { name: /Preview Messages/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox'));
    await waitFor(() => expect(screen.getByRole('checkbox')).toBeChecked());
    fireEvent.click(screen.getByRole('button', { name: /Preview Messages/ }));
    expect(screen.getByText('hi beni')).toBeVisible();
    expect(document.querySelector('a[href^="sms:"], a[download]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Finish walkthrough' }));
    expect(await screen.findByText('(408) 555-1234')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Restart demo' }));
    expect(onDone).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });
});
