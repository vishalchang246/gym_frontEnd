import "./Membership.css";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Starter",
    price: "1,499",
    description: "Build a steady routine with everything you need to get moving.",
    features: ["Gym floor access", "2 classes per week", "Locker room access"],
  },
  {
    name: "Pro",
    price: "2,999",
    description: "The complete gym experience for consistent, measurable progress.",
    features: ["Unlimited gym access", "Unlimited group classes", "Progress tracking"],
    featured: true,
  },
  {
    name: "Elite",
    price: "4,999",
    description: "Personal guidance and recovery support for your biggest goals.",
    features: ["Personal trainer support", "Custom nutrition plan", "Recovery and mobility sessions"],
  },
];

function Membership() {
  return (
    <main className="membership-page">
      <div className="membership-glow membership-glow-one" aria-hidden="true" />
      <div className="membership-glow membership-glow-two" aria-hidden="true" />

      <header className="membership-header">
        <Link className="membership-back-btn" to="/" aria-label="Back to home">
          <span aria-hidden="true">←</span> Back to home
        </Link>
        <div className="membership-intro">
          <span className="membership-kicker">Memberships</span>
          <h1>Choose your training level</h1>
        </div>
      </header>

      <div className="membership-container">
        <section className="membership-hero" aria-labelledby="membership-title">
          <div className="membership-hero-copy">
            <span className="mini-label">YOUR NEXT REP STARTS HERE</span>
            <h2 id="membership-title">Simple plans.<br />Real progress.</h2>
            <p>Find the support that fits your goals. Every plan gets you closer to stronger.</p>
          </div>
          <div className="membership-hero-action">
            <span className="membership-hero-note">No joining fee. No excuses.</span>
            <Link className="membership-cta" to="/login">
              Find your plan <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="membership-hero-mark" aria-hidden="true">01</div>
        </section>

        <section className="membership-grid" aria-label="Available membership plans">
          {plans.map((plan, index) => (
            <article
              key={plan.name}
              className={`membership-card${plan.featured ? " featured" : ""}`}
              style={{ animationDelay: `${index * 120}ms` }}
            >
              <div className="membership-card-top">
                <span className="plan-badge">{plan.name}</span>
                {plan.featured && <span className="popular-badge">Most popular</span>}
              </div>

              <p className="plan-description">{plan.description}</p>

              <div className="price-row">
                <span className="currency">₹</span>
                <strong>{plan.price}</strong>
                <span className="duration">/ month</span>
              </div>

              <div className="plan-divider" />
              <p className="features-heading">What’s included</p>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <span className="feature-check" aria-hidden="true">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                className={`membership-plan-link${plan.featured ? " membership-primary" : ""}`}
                to="/login"
                aria-label={`Choose the ${plan.name} plan`}
              >
                Choose {plan.name} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </section>
        <p className="membership-footnote">All memberships are billed monthly. Your goals, your pace.</p>
      </div>
    </main>
  );
}

export default Membership;
