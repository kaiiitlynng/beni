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
    <div className={`beni-demo-canvas${started ? ' beni-demo-started' : ''}`} data-testid="Mobile demo">
      {!started ? <>
        <header className="beni-demo-top"><span className="wordmark">beni.</span></header>
        <section className="beni-demo-intro" aria-label="Welcome to Beni">
          <h1>A little room<br />for your care.</h1>
          <div className="beni-demo-actions">
            <Button size="lg" disabled={!ready} onClick={onStart}>Get started</Button>
            <Button variant="link" onClick={onReturning}>I already have an account</Button>
          </div>
        </section>
        <div className="beni-bubble-playground" aria-hidden="true">
          {openingPrompts.map((prompt, index) => <div key={prompt.text} className={`bubble beni-play-bubble beni-play-bubble-${index}`}>
            <span>{prompt.emoji}</span>{prompt.text}
          </div>)}
        </div>
      </> : <div className="beni-demo-existing">{children}</div>}
      <div className="beni-traveling-avatar" aria-hidden="true"><div className="phone-avatar">b.</div></div>
    </div>
  </div>;
}
