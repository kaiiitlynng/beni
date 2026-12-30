import { useEffect, useRef, useState } from 'react';
import { Check, FileText, LoaderCircle, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { validatePdf } from '@/lib/beni';
import { sampleBenefits } from './content';
import { prefersReducedMotion } from './setup-rules';
import { samplePlan } from './thread-script';

/** Add, read and review an insurance PDF. Only the file name is used, and nothing connects until the user confirms. */
export function MobileDemoInsurance({ plan, onConnect, onSkip }: {
  plan: string | null; onConnect: (plan: string) => void; onSkip: () => void;
}) {
  const [chosen, setChosen] = useState(plan);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const phase = !chosen ? 'add' : reading ? 'reading' : 'review';

  useEffect(() => { heading.current?.focus(); }, [phase]);
  useEffect(() => {
    if (!reading) return;
    const timer = window.setTimeout(() => setReading(false), 1200);
    return () => window.clearTimeout(timer);
  }, [reading, chosen]);

  function choose(name: string) { setError(''); setChosen(name); setReading(!prefersReducedMotion()); }
  function chooseFile(file?: File) {
    if (!file) return;
    const problem = validatePdf(file);
    if (problem) setError(problem); else choose(file.name);
  }
  const browse = () => picker.current?.click();

  return <div className="beni-setup-form">
    <h1 ref={heading} tabIndex={-1}>{phase === 'add' ? 'Add your health insurance' : phase === 'reading' ? 'Reading your plan' : 'Review your plan'}</h1>
    <p className="beni-setup-subtitle">{phase === 'add' ? 'So Beni can answer from your plan' : phase === 'reading' ? 'This takes a moment' : 'Check it, then connect it to Beni'}</p>
    <input ref={picker} type="file" aria-label="Health insurance PDF" accept="application/pdf,.pdf" className="hidden" onChange={event => { chooseFile(event.target.files?.[0]); event.target.value = ''; }} />

    {phase === 'add' && <div className="beni-setup-upload" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); chooseFile(event.dataTransfer.files[0]); }}>
      <UploadCloud aria-hidden="true" />
      <p>PDF from your insurer, up to 20 MB</p>
      <Button type="button" variant="outline" onClick={browse}><FileText />Choose PDF</Button>
    </div>}
    {phase !== 'add' && <div className="beni-setup-file" role="status">
      {phase === 'reading' ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <FileText aria-hidden="true" />}
      <span>{chosen}</span>{phase === 'review' && <Check aria-label="Ready" />}
    </div>}
    {phase === 'review' && <section aria-label="Sample plan benefits">
      <p className="beni-setup-note">Sample plan. This demo doesn’t open your file.</p>
      <dl className="beni-setup-summary">{sampleBenefits.map(benefit => <div key={benefit.name}><dt>{benefit.name}</dt><dd>{benefit.detail}<small>Page {benefit.page}</small></dd></div>)}</dl>
    </section>}
    {error && <p role="alert" className="beni-setup-error">{error}</p>}

    <div className="beni-setup-buttons">
      {phase === 'review' && chosen && <Button size="lg" onClick={() => onConnect(chosen)}>Connect to Beni</Button>}
      {phase === 'add' ? <Button size="lg" variant="outline" onClick={() => choose(samplePlan)}>Use a sample plan</Button> : <Button size="lg" variant="outline" onClick={browse}>Choose another PDF</Button>}
      <Button variant="link" onClick={onSkip}>Skip for now</Button>
    </div>
  </div>;
}
