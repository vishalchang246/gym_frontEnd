
import "./Navbar.css";
import { Link } from "react-router-dom";

function Navbar() {
  const navItems = [
    { label: "HOME", page: "home" },
    { label: "FACILITIES", page: "plan" },
    { label: "MEMBERSHIP", page: "membership" },
  {label:"CONTACT US", page:"contact"}
  ];

  return (
    <div className="gym-homepage">
      <nav className="navbar navbar-expand-lg gym-navbar">
        <div className="container-fluid px-4">
          <a className="navbar-brand gym-brand" href="#home">
            <img
              src="/gym-logo.svg"
              alt="Gym logo"
              className="gym-logo"
            />
            GYM SITE
          </a>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#gymNav"
            aria-controls="gymNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="gymNav">
            <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
              {navItems.map((item) => (
                <li className="nav-item" key={item.label}>
                  <Link className="nav-link" to={item.page === "home" ? "/" : `/${item.page}`}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="nav-item">
                <Link className="nav-link" to="/login">
                  LOGIN
                </Link  >
              </li>
            </ul>
          </div>
        </div>
      </nav>

      </div>
  );
}

export default Navbar;