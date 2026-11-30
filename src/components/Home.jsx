import "./Navbar.css";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    const revealItems = document.querySelectorAll(".home-reveal");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-page">
      <section className="hero-section" id="home">
        <div className="container hero-content">
          <div className="row align-items-center">
            <div className="col-lg-7 text-white hero-copy">
              <span className="hero-tag">BUILD YOUR BEST BODY</span>
              <h1>Train hard. Stay strong. Feel unstoppable.</h1>
              <p>
                Discover a premium gym experience with elite coaching, high-energy classes,
                and a community that keeps you motivated every day.
              </p>

              <div className="hero-actions">
                <button className="btn hero-primary" onClick={() => navigate("/membership")}>
                  Book a Trial
                </button>
                <button className="btn hero-secondary" onClick={() => navigate("/plan")}>
                  View Plans
                </button>
              </div>

              <div className="stats-row">
                <div className="stat-box">
                  <strong>1200</strong>
                  <span>Members</span>
                </div>
                <div className="stat-box">
                  <strong>15+</strong>
                  <span>Coaches</span>
                </div>
                <div className="stat-box">
                  <strong>96%</strong>
                  <span>Success Rate</span>
                </div>
              </div>
            </div>

            <div className="col-lg-5 hero-visual">
              <div className="hero-card">
                <div className="mini-header">
                  <span>Performance</span>
                  <strong>+32%</strong>
                </div>
                <div className="progress-box">
                  <small>Weekly goal</small>
                  <div className="progress">
                    <div className="progress-bar"></div>
                  </div>
                </div>
                <div className="mini-grid">
                  <div>
                    <span>Strength</span>
                    <strong>85%</strong>
                  </div>
                  <div>
                    <span>Recovery</span>
                    <strong>92%</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="programs py-5" id="plans">
        <div className="container">
          <div className="section-heading text-center mb-5 home-reveal">
            <span>WHY CHOOSE US</span>
            <h2>Results-driven fitness programs</h2>
          </div>

          <div className="row g-4 " >
            <div className="col-md-4  my-card">
              <div className="program-card home-reveal ">
                
                <h3>Strength Training</h3>
                <p>Build power, muscle, and confidence with structured progressive workouts.</p>
              </div>
            </div>
            <div className="col-md-4 my-card">
              <div className="program-card home-reveal">
                
                <h3>Fat Loss Coaching</h3>
                <p>Smart workouts and nutrition guidance to help you lose weight sustainably.</p>
              </div>
            </div>
            <div className="col-md-4 my-card">
              <div className="program-card home-reveal">
               
                <h3>Mobility & Recovery</h3>
                <p>Improve movement quality and reduce injury risk with guided recovery plans.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="classes-section py-5">
        <div className="container">
          <div className="section-heading text-center mb-5 home-reveal">
            <span>POPULAR CLASSES</span>
            <h2>Train with purpose</h2>
          </div>

          <div className="row g-4">
            {[
              {
                name: "HIIT Burn",
                description: "Fast-paced intervals that build stamina, burn calories, and keep every workout exciting.",
                image: "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=900&q=80",
              },
              {
                name: "Strength Lab",
                description: "Build strength and confidence with focused lifting, expert coaching, and progressive training.",
                image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80",
              },
              {
                name: "Mobility Flow",
                description: "Move better and recover well with guided stretching, mobility work, and mindful flow.",
                image: "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?auto=format&fit=crop&w=900&q=80",
              },
            ].map((fitnessClass, idx) => (
              <div className="col-md-4" key={fitnessClass.name}>
                <div className="class-card home-reveal">
                  <div className="class-card-visual">
                    <img
                      className="class-card-image"
                      src={fitnessClass.image}
                      alt={`${fitnessClass.name} workout`}
                      loading="lazy"
                    />
                    <span className="class-card-number">{String(idx + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="class-card-content">
                    <small>POPULAR CLASS</small>
                    <h3>{fitnessClass.name}</h3>
                    <p>{fitnessClass.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pricing py-5" id="pricing" style={{ backgroundColor: "#f8f9fa" }}>
        <div className="container">
          <div className="section-heading text-center mb-5 home-reveal">
            <span>MEMBERSHIP</span>
            <h2>Choose your plan</h2>
          </div>

          <div className="row g-4">
            {[
              { name: "Starter", price: "₹1,499", features: ["Gym Access", "2 classes/week", "Locker room"], featured: true  },
              { name: "Pro", price: "₹2,999", features: ["Unlimited Access", "Group classes", "Progress tracking"], featured: true },
              { name: "Elite", price: "₹4,999", features: ["1:1 Coaching", "Nutrition plan", "Recovery sessions"],featured:true },
              
            ].map((plan) => (
              <div className="col-md-4" key={plan.name}>
                <div className={`pricing-card home-reveal ${plan.featured ? 'featured' : ''}`}>
                  <span className="plan-name">{plan.name}</span>
                  <h3>{plan.price}<small>/mo</small></h3>
                  <ul>
                    {plan.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                  <button className={`btn ${plan.featured ? 'plan-primary' : 'plan-secondary'}`} onClick={() => navigate("/login")}>
                    {plan.featured ? "Most Popular" : "Choose Plan"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      
    </div>
  );
}     


export default Home;