import { createFileRoute, redirect } from '@tanstack/react-router';

// The walkthrough became the real account setup; old links land there (sign-in first when needed).
export const Route = createFileRoute('/onboarding-demo')({
  beforeLoad: () => { throw redirect({ to: '/onboarding' }); },
});
