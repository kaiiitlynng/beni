import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OnboardingDemo } from '@/components/beni/onboarding-demo';

afterEach(cleanup);

describe('no-save onboarding walkthrough', () => {
  it('keeps opt-in optional and never treats the demo as a connected account', () => {
    const create = vi.fn();
    render(<OnboardingDemo onCreateAccount={create} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Start demo' }));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Kai' } });
    fireEvent.submit(screen.getByLabelText('First name').closest('form')!);
    fireEvent.click(screen.getByRole('button', { name: 'Skip insurance' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Preview Messages' }));
    expect(screen.getByRole('status')).toHaveTextContent('No text was sent');
    expect(document.querySelector('a[href^="sms:"]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Finish demo' }));
    expect(screen.getByText('No account created, files uploaded, or texts sent.')).toBeVisible();
    expect(create).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    expect(create).toHaveBeenCalledOnce();
  });

  it('clears demo selections and details when restarted', () => {
    render(<OnboardingDemo onCreateAccount={vi.fn()} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Start demo' }));
    fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Kai' } });
    fireEvent.submit(screen.getByLabelText('First name').closest('form')!);
    fireEvent.click(screen.getByRole('button', { name: 'Select a sample plan Example only · no file uploaded or coverage extracted' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.click(screen.getByRole('button', { name: 'dental' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Finish demo' }));
    expect(screen.getByText('Opt-in tried — not activated')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Restart demo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start demo' }));
    expect(screen.getByLabelText('First name')).toHaveValue('');
  });
});