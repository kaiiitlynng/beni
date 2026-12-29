import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { OnboardingDemo } from '@/components/beni/onboarding-demo';
import { pageHead } from '@/lib/beni';

export const Route = createFileRoute('/onboarding-demo')({
  head: () => pageHead('a little setup. a lot more care.', 'Try Beni’s playful mobile onboarding walkthrough, explore your care preferences, and learn how to reach Beni in iPhone Messages. No account needed.'),
  component: DemoPage,
});

function DemoPage() {
  const navigate = useNavigate();
  return <OnboardingDemo onCreateAccount={() => void navigate({ to: '/auth' })} onClose={() => void navigate({ to: '/' })} />;
}