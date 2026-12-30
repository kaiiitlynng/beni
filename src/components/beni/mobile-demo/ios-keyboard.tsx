import { useState, type ReactNode } from 'react';
import { ArrowBigUp, CornerDownLeft, Delete, Globe, Mic, Smile } from 'lucide-react';

const letters = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const symbols = ['1234567890', '-/:;()$&@"', '.,?!’'];

/** On-screen keyboard for the simulated Messages app. Keys stay out of the tab order because a physical keyboard types directly. */
export function IosKeyboard({ strip, onType, onDelete, onReturn }: {
  strip: ReactNode; onType: (text: string) => void; onDelete: () => void; onReturn: () => void;
}) {
  const [shift, setShift] = useState(false);
  const [numeric, setNumeric] = useState(false);
  const key = (label: ReactNode, name: string, press: () => void, className = '') =>
    <button key={name} type="button" tabIndex={-1} aria-label={name} className={`ios-key ${className}`} onClick={press}>{label}</button>;
  const row = (characters: string) => [...characters].map(character => {
    const value = shift && !numeric ? character.toUpperCase() : character;
    return key(value, `Key ${value}`, () => { onType(value); setShift(false); });
  });
  const [top = '', middle = '', bottom = ''] = numeric ? symbols : letters;

  return <div className="ios-keyboard" role="group" aria-label="On-screen keyboard" onMouseDown={event => event.preventDefault()}>
    {strip}
    <div className="ios-key-row">{row(top)}</div>
    <div className={`ios-key-row${numeric ? '' : ' ios-key-row-inset'}`}>{row(middle)}</div>
    <div className="ios-key-row">
      {!numeric && key(<ArrowBigUp fill={shift ? 'currentColor' : 'none'} />, 'Shift', () => setShift(value => !value), 'ios-key-wide')}
      {row(bottom)}
      {key(<Delete />, 'Delete', onDelete, 'ios-key-wide')}
    </div>
    <div className="ios-key-row">
      {key(numeric ? 'ABC' : '123', numeric ? 'Letters' : 'Numbers', () => setNumeric(value => !value), 'ios-key-mode')}
      <span className="ios-key ios-key-mode" aria-hidden="true"><Smile /></span>
      {key('', 'Space', () => onType(' '), 'ios-key-space')}
      {key(<CornerDownLeft />, 'Return', onReturn, 'ios-key-return')}
    </div>
    <div className="ios-keyboard-foot" aria-hidden="true"><Globe /><Mic /></div>
  </div>;
}
