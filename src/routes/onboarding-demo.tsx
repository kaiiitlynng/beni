import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { pageHead } from '@/lib/beni';
import { MobileDemoOpening } from '@/components/beni/mobile-demo/open-screen';
import { MobileDemoSetup } from '@/components/beni/mobile-demo/setup-screens';

export const Route = createFileRoute('/onboarding-demo')({
  head: () => pageHead('Get started', 'Set up Beni, your health insurance partner, and start texting.'),
  component: OnboardingDemo,
});

function OnboardingDemo() {
  const [started, setStarted] = useState(false);
  const [returning, setReturning] = useState(false);
  return <MobileDemoOpening started={started} onStart={() => { setReturning(false); setStarted(true); }} onReturning={() => { setReturning(true); setStarted(true); }}>
    {started && <MobileDemoSetup returning={returning} onExit={() => setStarted(false)} />}
  </MobileDemoOpening>;
}
