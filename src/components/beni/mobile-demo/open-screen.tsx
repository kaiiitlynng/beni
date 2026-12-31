import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { openingPrompts } from './content';

/** Visual welcome screen; only the two entry actions are interactive. */
export function MobileDemoOpening({ children, started, onStart, onReturning }: {
  children: ReactNode; started: boolean; onStart: () => void; onReturning: () => void;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);

  return <div className="beni-demo-browser">
    <div className="beni-demo-canvas" data-testid="Mobile demo">
      {started ? children : <main className="beni-demo-opening">
        <span className="wordmark">beni.</span>
        <h1>Your health insurance partner</h1>
        <div className="beni-demo-texts" aria-hidden="true">
          {openingPrompts.map((text, index) => <p key={text} className={`ios-bubble${index === openingPrompts.length - 1 ? ' ios-tail' : ''}`}>{text}</p>)}
        </div>
        <div className="beni-setup-buttons">
          <Button size="lg" disabled={!ready} onClick={onStart}>Get started</Button>
          <Button variant="link" disabled={!ready} onClick={onReturning}>I already have an account</Button>
        </div>
      </main>}
    </div>
  </div>;
}
