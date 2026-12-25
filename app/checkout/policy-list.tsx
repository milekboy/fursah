import { checkoutPolicies } from "./policies";

export function Policies() {
  return <div className="checkout-policies">
    {checkoutPolicies.map(policy => <details key={policy.title}>
      <summary>{policy.title}</summary>
      <div className="checkout-policy-text">
        {policy.text.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
    </details>)}
  </div>;
}
