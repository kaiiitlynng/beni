import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OnboardingDemo } from '@/components/beni/onboarding-demo';

afterEach(cleanup);

describe('no-save onboarding walkthrough', () => {
  it('keeps opt-in optional and never treats the demo as a connected account', () => {
    const create = vi.fn();
    render(<OnboardingDemo onCreateAccount={create} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'let’s meet beni' }));
    expect(screen.getByRole('button', { name: 'continue' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('what should we call you?'), { target: { value: 'Kai' } });
    fireEvent.submit(screen.getByLabelText('what should we call you?').closest('form')!);
    fireEvent.click(screen.getByRole('button', { name: 'I’ll add my plan later' }));
    fireEvent.click(screen.getByRole('button', { name: 'continue' }));
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'preview opening Messages' }));
    expect(screen.getByRole('status')).toHaveTextContent('no text was sent');
    expect(document.querySelector('a[href^="sms:"]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'finish the walkthrough' }));
    expect(screen.getByText('demo complete. no account created, files uploaded, or texts sent.')).toBeVisible();
    expect(create).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'create my real account' }));
    expect(create).toHaveBeenCalledOnce();
  });

  it('clears demo selections and details when restarted', () => {
    render(<OnboardingDemo onCreateAccount={vi.fn()} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'let’s meet beni' }));
    fireEvent.change(screen.getByLabelText('what should we call you?'), { target: { value: 'Kai' } });
    fireEvent.submit(screen.getByLabelText('what should we call you?').closest('form')!);
    fireEvent.click(screen.getByRole('button', { name: 'try a sample plan no file needed for the demo' }));
    fireEvent.click(screen.getByRole('button', { name: 'continue' }));
    fireEvent.click(screen.getByRole('button', { name: 'dental' }));
    fireEvent.click(screen.getByRole('button', { name: 'continue' }));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'finish the walkthrough' }));
    expect(screen.getByText('text opt-in explored — not activated')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'take another little tour' }));
    fireEvent.click(screen.getByRole('button', { name: 'let’s meet beni' }));
    expect(screen.getByLabelText('what should we call you?')).toHaveValue('');
  });
});