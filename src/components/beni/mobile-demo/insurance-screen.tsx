import { demoPlan } from './content';

/** The fictional plan as an insurance card: who it's with and what kind it is, without a benefits list. */
export function PlanCard() {
  return <section className="beni-plan" aria-label="Your plan">
    <div className="beni-plan-head">
      <svg className="beni-plan-logo" viewBox="0 0 48 48" role="img" aria-label={`${demoPlan.insurer} logo`}>
        <rect width="48" height="48" rx="12" />
        <path d="M24 39V21M24 30c-7 0-11-4-11-11 7 0 11 4 11 11Zm0-6c0-8 4-13 12-14 0 8-4 14-12 14Z" />
      </svg>
      <div><p>{demoPlan.insurer}</p><h2>{demoPlan.name}</h2></div>
    </div>
    <dl className="beni-setup-summary">{demoPlan.details.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
  </section>;
}
