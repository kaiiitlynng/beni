import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { SetupFlow } from '@/components/beni/setup-flow';
import { Input } from '@/components/ui/input';
import { pageHead } from '@/lib/beni';
import { MobileDemoOpening } from '@/components/beni/mobile-demo/open-screen';

export const Route = createFileRoute('/onboarding-demo')({
  head: () => pageHead('Setup demo', 'Try Beni’s mobile setup and iPhone Messages walkthrough without creating an account.'),
  component: OnboardingDemo,
});

function OnboardingDemo() {
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);
  const [fileName, setFileName] = useState('');
  const [started, setStarted] = useState(false);
  const [selected, setSelected] = useState('');
  return <MobileDemoOpening started={started} selected={selected} onSelect={setSelected} onStart={() => setStarted(true)} onReturning={() => setStarted(true)}>
    <SetupFlow key={version} demo
    initial={{ first_name: '', phone: '', current_city: '', interests: [], sms_consent: false }}
    complete={false} beniNumber={null} hasPlan={Boolean(fileName)} textReceived={false}
    upload={<><label className="field">Browse files<Input type="file" accept="application/pdf,.pdf" onChange={e => setFileName(e.target.files?.[0]?.name ?? '')} /></label>{fileName && <p role="status" className="setup-tip">Selected: {fileName}</p>}</>}
    onSave={async () => null}
    onDone={() => { setFileName(''); setSelected(''); setStarted(false); setVersion(value => value + 1); }}
    onClose={() => void navigate({ to: '/' })}
  />
  </MobileDemoOpening>;
}
