import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { openingPrompts } from './content';

type Point = { x: number; y: number };
const initialOffsets: Point[] = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];

/** A persistent avatar and browser-only pointer play; no provider calls or saved state. */
export function MobileDemoOpening({ children, started, selected, onSelect, onStart, onReturning }: {
  children: ReactNode; started: boolean; selected: string; onSelect: (text: string) => void;
  onStart: () => void; onReturning: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [look, setLook] = useState<Point>({ x: 0, y: 0 });
  const [offsets, setOffsets] = useState<Point[]>(initialOffsets);
  const surface = useRef<HTMLDivElement>(null);
  const frames = useRef<number | null>(null);
  const drag = useRef<{ index: number; start: Point; origin: Point; last: Point; time: number; velocity: Point; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    setReady(true);
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync(); query.addEventListener('change', sync);
    return () => { query.removeEventListener('change', sync); if (frames.current !== null) cancelAnimationFrame(frames.current); };
  }, []);
  useEffect(() => {
    if (started && frames.current !== null) cancelAnimationFrame(frames.current);
  }, [started]);

  function bound(index: number, point: Point): Point {
    const parent = surface.current;
    const bubble = parent?.querySelectorAll<HTMLButtonElement>('.beni-play-bubble')[index];
    if (!parent || !bubble) return point;
    return { x: Math.max(-bubble.offsetLeft + 8, Math.min(parent.clientWidth - bubble.offsetLeft - bubble.offsetWidth - 8, point.x)), y: Math.max(-bubble.offsetTop + 8, Math.min(parent.clientHeight - bubble.offsetTop - bubble.offsetHeight - 8, point.y)) };
  }
  function move(index: number, point: Point) {
    const next = bound(index, point);
    setOffsets(values => {
      const copy = values.map(value => ({ ...value }));
      copy[index] = next;
      const buttons = surface.current?.querySelectorAll<HTMLButtonElement>('.beni-play-bubble');
      const active = buttons?.[index];
      if (active && buttons) {
        buttons.forEach((other, i) => {
          if (i === index) return;
          const offset = copy[i] ?? { x: 0, y: 0 };
          const ax = active.offsetLeft + next.x + active.offsetWidth / 2;
          const ay = active.offsetTop + next.y + active.offsetHeight / 2;
          const bx = other.offsetLeft + offset.x + other.offsetWidth / 2;
          const by = other.offsetTop + offset.y + other.offsetHeight / 2;
          const overlapX = (active.offsetWidth + other.offsetWidth) / 2 + 8 - Math.abs(ax - bx);
          const overlapY = (active.offsetHeight + other.offsetHeight) / 2 + 8 - Math.abs(ay - by);
          if (overlapX > 0 && overlapY > 0) copy[i] = bound(i, { x: offset.x, y: offset.y + (by >= ay ? 1 : -1) * Math.min(overlapY, 16) });
        });
      }
      return copy;
    });
  }
  function flick(index: number, origin: Point, velocity: Point) {
    let point = origin;
    let speed = { x: Math.max(-14, Math.min(14, velocity.x * 16)), y: Math.max(-14, Math.min(14, velocity.y * 16)) };
    let remaining = 24;
    const tick = () => {
      point = bound(index, { x: point.x + speed.x, y: point.y + speed.y });
      move(index, point); speed = { x: speed.x * .86, y: speed.y * .86 };
      if (--remaining > 0 && Math.abs(speed.x) + Math.abs(speed.y) > .4) frames.current = requestAnimationFrame(tick);
      else frames.current = null;
    };
    frames.current = requestAnimationFrame(tick);
  }

  return <div className="beni-demo-browser">
    <div className={`beni-demo-canvas${started ? ' beni-demo-started' : ''}`} data-testid="Mobile demo" onPointerMove={e => {
      if (reduced || started || drag.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      setLook({ x: Math.max(-12, Math.min(12, (e.clientX - rect.left - rect.width / 2) / 16)), y: Math.max(-8, Math.min(8, (e.clientY - rect.top - rect.height / 2) / 30)) });
    }} onPointerLeave={() => setLook({ x: 0, y: 0 })}>
      {!started ? <>
        <header className="beni-demo-top"><span className="wordmark">beni.</span><span className="beni-demo-label">Demo</span></header>
        <section className="beni-demo-intro" aria-label="Welcome to Beni">
          <h1>A little room<br />for your care.</h1>
          <p>What’s on your mind? Pick a text to start.</p>
          <div className="beni-demo-actions"><Button size="lg" disabled={!ready} onClick={onStart}>Get started</Button><Button variant="link" onClick={onReturning}>I already have an account</Button></div>
        </section>
        <div ref={surface} className="beni-bubble-playground" aria-label="Choose your first message">
          {openingPrompts.map((prompt, index) => {
            const offset = reduced ? { x: 0, y: 0 } : offsets[index] ?? { x: 0, y: 0 };
            return <button key={prompt.text} type="button" className={`bubble beni-play-bubble beni-play-bubble-${index}`} aria-label={prompt.text} aria-pressed={selected === prompt.text}
              style={{ transform: `translate(${offset.x}px, ${offset.y}px) rotate(${reduced ? 0 : index === 1 ? 4 : -3}deg)` }}
              onPointerDown={e => {
                if (reduced || e.button !== 0) return;
                if (frames.current !== null) cancelAnimationFrame(frames.current);
                suppressClick.current = false;
                drag.current = { index, start: { x: e.clientX, y: e.clientY }, origin: offset, last: { x: e.clientX, y: e.clientY }, time: e.timeStamp, velocity: { x: 0, y: 0 }, moved: false };
                e.currentTarget.setPointerCapture(e.pointerId);
              }} onPointerMove={e => {
                const current = drag.current; if (!current || current.index !== index) return;
                const dx = e.clientX - current.start.x; const dy = e.clientY - current.start.y;
                current.moved ||= Math.abs(dx) + Math.abs(dy) > 8;
                const elapsed = Math.max(1, e.timeStamp - current.time);
                current.velocity = { x: (e.clientX - current.last.x) / elapsed, y: (e.clientY - current.last.y) / elapsed };
                current.last = { x: e.clientX, y: e.clientY }; current.time = e.timeStamp;
                if (current.moved) move(index, { x: current.origin.x + dx, y: current.origin.y + dy });
              }} onPointerUp={e => {
                const current = drag.current; drag.current = null;
                if (current?.moved) { suppressClick.current = true; flick(index, bound(index, { x: current.origin.x + e.clientX - current.start.x, y: current.origin.y + e.clientY - current.start.y }), current.velocity); }
              }} onPointerCancel={() => { drag.current = null; suppressClick.current = true; }}
              onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } onSelect(prompt.text); }}>
              <span aria-hidden="true">{prompt.emoji}</span>{prompt.text}<span className="beni-bubble-check" aria-hidden="true">{selected === prompt.text ? '✓' : ''}</span>
            </button>;
          })}
          <p className="beni-play-help">Tap to pick. Drag to play.</p>
        </div>
        <p className="beni-demo-selected" role="status">{selected ? 'First text picked. Beni’s ready when you are.' : 'Or start with a fresh conversation.'}</p>
      </> : <div className="beni-demo-existing">{selected && <p className="beni-first-text" role="status">Your first text: {selected}</p>}{children}</div>}
      <div className="beni-traveling-avatar" aria-hidden="true" style={{ '--beni-look-x': `${look.x}px`, '--beni-look-y': `${look.y}px` } as CSSProperties}><div className="phone-avatar">b.</div></div>
    </div>
  </div>;
}
