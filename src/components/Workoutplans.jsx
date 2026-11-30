import "./Workoutplans.css";
import { useLocation, useNavigate } from "react-router-dom";

function WorkoutPlans({ onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const facilities = [
    {
      title: "Strength Zone",
      category: "Strength",
      description: "Build strength at your pace with racks, benches, and room for every kind of lift.",
      highlights: ["Power racks & benches", "Barbells and plates"],
      image: "/gym-barbell-buddy.svg",
      accent: "blue",
    },
    {
      title: "Free Weights",
      category: "Weight training",
      description: "A welcoming space for focused workouts using dumbbells, kettlebells, and more.",
      highlights: ["Dumbbells & kettlebells", "Open lifting area"],
      image: "/gym-dumbbell-buddy.svg",
      accent: "green",
    },
    {
      title: "Cardio Studio",
      category: "Cardio",
      description: "Get your heart pumping with dedicated cardio equipment for every fitness level.",
      highlights: ["Treadmills & bikes", "Train at your own pace"],
      image: "/gym-stopwatch-buddy.svg",
      accent: "orange",
    },
    {
      title: "Functional Training",
      category: "Movement",
      description: "Move, stretch, and build everyday strength in a flexible training space.",
      highlights: ["Movement-friendly floor", "Mobility & conditioning"],
      image: "/gym-kettlebell-buddy.svg",
      accent: "green",
    },
    {
      title: "Personal Training",
      category: "Coaching",
      description: "Get one-to-one guidance and a workout tailored to your goals and experience.",
      highlights: ["Support from expert coaches", "Personalized workouts"],
      image: "/gym-member-buddy.svg",
      accent: "blue",
    },
    {
      title: "Recovery Lounge",
      category: "Recovery",
      description: "Take a breather, rehydrate, and reset between workouts in a calm space.",
      highlights: ["Comfortable reset area", "Hydration station"],
      image: "/gym-water-bottle-buddy.svg",
      accent: "orange",
    },
  ];

  const equipment = [
    {
      name: "Barbells & Plates",
      description: "For compound lifts and progressive strength training.",
      image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=700&q=85",
      accent: "blue",
    },
    {
      name: "Dumbbells",
      description: "Versatile weights for focused, full-body workouts.",
      image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=700&q=85",
      accent: "green",
    },
    {
      name: "Kettlebells",
      description: "Build power, balance, and conditioning with dynamic moves.",
      image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=700&q=85",
      accent: "orange",
    },
    {
      name: "Cardio Equipment",
      description: "Train your endurance with dedicated cardio machines.",
      image: "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=700&q=85",
      accent: "blue",
    },
  ];

  const openLogin = () => {
    if (onNavigate) {
      onNavigate("login");
      return;
    }

    navigate("/login");
  };

  const handleBack = () => {
    if (location.key !== "default") {
      navigate(-1);
      return;
    }

    const dashboardByRole = {
      admin: "/dashboard",
      trainer: "/trainer-dashboard",
      member: "/member-dashboard",
    };
    navigate(dashboardByRole[localStorage.getItem("role")] || "/");
  };

  return (
    <div className="workout-page">
      <header className="workout-header">
        <button className="btn workout-back-btn" type="button" onClick={handleBack} aria-label="Go back">
          ← Back
        </button>
        <div className="workout-title-wrap">
          <span className="workout-kicker">Gym Facilities</span>
          <h1>Facilities</h1>
        </div>
      </header>

      <main className="workout-container">
        <section className="workout-hero">
          <div>
            <span className="mini-label">Find your space</span>
            <h2>Everything you need to move, train, and recover.</h2>
          </div>
          <button className="btn workout-primary-btn" onClick={openLogin}>
            Join Us
          </button>
        </section>

        <section className="plans-grid facilities-grid" aria-label="Gym facilities">
          {facilities.map((facility, index) => (
            <article
              key={facility.title}
              className={`plan-card facility-card ${facility.accent}`}
              style={{ animationDelay: `${index * 140}ms` }}
            >
              <div className="facility-illustration">
                <span className="facility-category">{facility.category}</span>
                <img src={facility.image} alt="" aria-hidden="true" />
              </div>

              <div className="facility-content">
                <h3>{facility.title}</h3>
                <p className="plan-description">{facility.description}</p>
                <ul className="facility-highlights">
                  {facility.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <button className="btn plan-select-btn" type="button" onClick={openLogin}>
                  Join to Explore
                </button>
              </div>
            </article>
          ))}
        </section>

        <section className="equipment-section" aria-labelledby="equipment-heading">
          <div className="equipment-heading">
            <span className="mini-label">Gear up</span>
            <h2 id="equipment-heading">Gym equipment</h2>
            <p>Explore the equipment available to support every kind of workout.</p>
          </div>

          <div className="equipment-grid">
            {equipment.map((item, index) => (
              <article
                className={`equipment-card ${item.accent}`}
                key={item.name}
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <div className="equipment-image">
                  <img src={item.image} alt={`${item.name} in a gym`} loading="lazy" />
                </div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default WorkoutPlans;
