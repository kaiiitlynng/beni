import logo from '@/assets/bcbs-ma.svg';
import { demoPlan } from './content';

/** The plan as an insurance card: who it's with, what kind it is and who it covers, without a benefits list. */
export function PlanCard({ member }: { member: string }) {
  return <section className="beni-plan" aria-label="Your plan">
    <div className="beni-plan-head">
      <img className="beni-plan-logo" src={logo} width={64} height={64} alt={`${demoPlan.insurer} logo`} />
      <div><p>{demoPlan.insurer}</p><h2>{demoPlan.name}</h2></div>
    </div>
    <dl className="beni-setup-summary">{[{ label: 'Who’s covered', value: member }, ...demoPlan.details].map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
  </section>;
}
