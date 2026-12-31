import { Delete, KeyRound } from 'lucide-react';

const letters = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'];

/** iPhone-style number pad with the code suggestion from Messages. Digit keys stay out of the tab order because a physical keyboard types directly. */
export function NumberPad({ suggestion, onSuggestion, onDigit, onDelete }: {
  suggestion: string; onSuggestion: () => void; onDigit: (digit: string) => void; onDelete: () => void;
}) {
  const digit = (value: string, caption = '') => <button key={value} type="button" tabIndex={-1} aria-label={`Digit ${value}`} className="ios-pad-key" onClick={() => onDigit(value)}>{value}{caption && <small>{caption}</small>}</button>;

  return <div className="ios-pad" role="group" aria-label="Number pad" onMouseDown={event => event.preventDefault()}>
    <div className="ios-pad-bar">
      <button type="button" onClick={onSuggestion}><small>From Messages</small> {suggestion}</button>
      <span aria-hidden="true"><KeyRound /></span>
    </div>
    <div className="ios-pad-keys">
      {letters.map((caption, index) => digit(String(index + 1), caption))}
      <span />
      {digit('0')}
      <button type="button" tabIndex={-1} aria-label="Delete" className="ios-pad-delete" onClick={onDelete}><Delete /></button>
    </div>
  </div>;
}
