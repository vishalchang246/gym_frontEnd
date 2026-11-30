import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const post = async (url, body) => {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const text = await response.text();

  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      `Server returned non-JSON response (${response.status}). Check API URL or proxy.`,
    );
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
};

const signupPlans = [
  {
    title: "Beginner's Strength",
    level: "Beginner",
    duration: "One Month",
    focus: "Fat loss + conditioning",
    description:
      "Build strength and stamina with a steady, sustainable routine.",
    accent: "blue",
  },
  {
    title: "Muscle Builder",
    level: "Intermediate",
    duration: "Three Months",
    focus: "Muscle gain + power",
    description:
      "Structured lifting sessions to improve strength, form, and performance.",
    accent: "green",
  },
  {
    title: "Endurance Challenge",
    level: "Advanced",
    duration: "Six Months",
    focus: "Performance + endurance",
    description:
      "Combine strength, speed, and endurance in a high-intensity program.",
    accent: "orange",
  },
];

function Login({ onNavigate }) {
  const navigate = useNavigate();

  // Login states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [selectedForm, setSelectedForm] = useState("login");

  // Signup states
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [gender, setGender] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("");
  const [signupError, setSignupError] = useState("");
  const [loading, setLoading] = useState(false);

  // Forgot password states
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [forgotMsg, setForgotMsg] = useState({
    text: "",
    ok: false,
  });
  const [cooldown, setCooldown] = useState(0);
  const [forgotLoading, setForgotLoading] = useState(false);

  // OTP resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setTimeout(() => {
      setCooldown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  // Existing demo accounts
  const validUsers = [
    {
      role: "admin",
      name: "Gym Site Admin",
      email: "admin@gymsite.com",
      password: "admin123",
    },

  ];

  // Login using demo accounts, trainer API, or member API
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    // Demo accounts
    const user = validUsers.find(
      (account) =>
        account.email === normalizedEmail && account.password === password,
    );

    if (user) {
      localStorage.setItem("role", user.role);

      localStorage.setItem(
        "profile",
        JSON.stringify({
          name: user.name,
          email: user.email,
        }),
      );

      const destination =
        user.role === "admin" ? "/dashboard" : `/${user.role}-dashboard`;

      if (onNavigate) {
        onNavigate(user.role);
      }

      navigate(destination);
      return;
    }

    // Trainer login
    try {
      setLoading(true);

      const response = await fetch("/api/trainers/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("role", "trainer");

        localStorage.setItem(
          "profile",
          JSON.stringify({
            name: data.trainer.fullname,
            email: data.trainer.email,
            specialty: data.trainer.specialty,
            trainerId: data.trainer.id,
          }),
        );

        if (onNavigate) {
          onNavigate("trainer");
        }

        navigate("/trainer-dashboard");
        return;
      }

      if (response.status >= 500) {
        throw new Error(data.message || "Unable to authenticate trainer.");
      }
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again.",
      );
      setLoading(false);
      return;
    }

    // Member login
    try {
      const response = await fetch("/api/members/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password.");
      }

      localStorage.setItem("role", "member");

      localStorage.setItem(
        "profile",
        JSON.stringify({
          name: data.member.fullname,
          email: data.member.email,
          gender: data.member.gender,
          selectedPlan: data.member.selectedPlan,
          memberId: data.member.id,
        }),
      );

      if (onNavigate) {
        onNavigate("member");
      }

      navigate("/member-dashboard");
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Signup
  const handleSignup = async (event) => {
    event.preventDefault();
    setSignupError("");

    if (signupPassword.length < 6) {
      setSignupError("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/members", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullname: signupName.trim(),
          email: signupEmail.trim().toLowerCase(),
          password: signupPassword,
          gender,
          selectedPlan,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create your account.");
      }

      alert("Account created successfully! Please log in.");

      setEmail(signupEmail.trim().toLowerCase());
      setPassword("");
      setSignupName("");
      setSignupEmail("");
      setSignupPassword("");
      setGender("");
      setSelectedPlan("");
      setSignupError("");
      setSelectedForm("login");
    } catch (err) {
      setSignupError(
        err.message || "Unable to connect to the server. Check your backend.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Reset the forgot-password form
  const clearForgotPassword = () => {
    setForgotStep(1);
    setForgotEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setResetToken("");
    setForgotMsg({ text: "", ok: false });
    setCooldown(0);
  };

  // Step 1: Send OTP to registered email
  const sendOtp = async (event) => {
    if (event) event.preventDefault();

    setForgotMsg({ text: "", ok: false });

    const normalizedEmail = forgotEmail.trim().toLowerCase();

    if (!normalizedEmail) {
      setForgotMsg({
        text: "Please enter your registered email.",
        ok: false,
      });
      return;
    }

    setForgotLoading(true);

    try {
      const data = await post("/api/auth/forgot-password/send-otp", {
        email: normalizedEmail,
      });

      setForgotEmail(normalizedEmail);
      setForgotStep(2);
      setCooldown(30);

      setForgotMsg({
        text: data.message || "OTP sent to your email.",
        ok: true,
      });
    } catch (err) {
      setForgotMsg({
        text: err.message,
        ok: false,
      });
    } finally {
      setForgotLoading(false);
    }
  };

  // Step 2: Verify OTP
  const verifyOtp = async (event) => {
    event.preventDefault();

    setForgotMsg({ text: "", ok: false });

    if (!otp.trim()) {
      setForgotMsg({
        text: "Please enter the OTP.",
        ok: false,
      });
      return;
    }

    setForgotLoading(true);

    try {
      const data = await post("/api/auth/forgot-password/verify-otp", {
        email: forgotEmail,
        otp: otp.trim(),
      });

      if (!data.resetToken) {
        throw new Error("Reset token was not received from the server.");
      }

      setResetToken(data.resetToken);
      setForgotStep(3);

      setForgotMsg({
        text: data.message || "OTP verified successfully.",
        ok: true,
      });
    } catch (err) {
      setForgotMsg({
        text: err.message,
        ok: false,
      });
    } finally {
      setForgotLoading(false);
    }
  };

  // Step 3: Reset password
  const resetPassword = async (event) => {
    event.preventDefault();

    setForgotMsg({ text: "", ok: false });

    if (newPassword.length < 8) {
      setForgotMsg({
        text: "Password must contain at least 8 characters.",
        ok: false,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setForgotMsg({
        text: "Passwords do not match.",
        ok: false,
      });
      return;
    }

    setForgotLoading(true);

    try {
      const data = await post("/api/auth/forgot-password/reset-password", {
        email: forgotEmail,
        resetToken,
        newPassword,
      });

      setForgotMsg({
        text: data.message || "Password reset successfully. Please log in.",
        ok: true,
      });

      setEmail(forgotEmail);
      setPassword("");

      setTimeout(() => {
        clearForgotPassword();
        setSelectedForm("login");
      }, 1500);
    } catch (err) {
      setForgotMsg({
        text: err.message,
        ok: false,
      });
    } finally {
      setForgotLoading(false);
    }
  };

  // Login form
  const renderLoginForm = () => (
    <div className="auth-page" id="login-page">
      <div className="auth-topbar">
        <button
          style={{
            border: "1px solid lightblue",
            boxShadow: "10px 10px 10px lightblue",
            color: "blue",
          }}
          type="button"
          className="btn btn-outline-light auth-back-btn"
          onClick={() => {
            setSelectedForm("");
            if (onNavigate) onNavigate("home");
            navigate("/");
          }}
        >
          ← Back to Home
        </button>
      </div>

      <div className="auth-shell auth-shell-centered" id="login">
        <div
          className="auth-card login-card"
          style={{
            backgroundColor: "rgba(255,255,255,0.9)",
            width: "100%",
            maxWidth: "400px",
            padding: "20px",
            borderRadius: "8px",
          }}
        >
          <div className="auth-header">
            <span className="auth-badge">Login</span>
            <h3>Sign In</h3>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="signin-email">Email</label>
              <input
                id="signin-email"
                type="email"
                className="form-control auth-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signin-password">Password</label>
              <input
                id="signin-password"
                type="password"
                className="form-control auth-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="auth-row">
              <label className="remember-me">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="btn btn-link"
                onClick={() => {
                  clearForgotPassword();
                  setForgotEmail(email.trim().toLowerCase());
                  setError("");
                  setSignupError("");
                  setSelectedForm("forgot");
                }}
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn auth-btn-primary w-100"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            <p>
              Don't have an account?{" "}
              <button
                type="button"
                className="btn btn-link"
                onClick={() => {
                  setError("");
                  setSignupError("");
                  setSelectedForm("signup");
                }}
              >
                Register here
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );

  // Signup form
  const renderSignupForm = () => (
    <div className="auth-page signup-page" id="signup-page">
      <div className="auth-topbar">
        <button
          style={{
            border: "1px solid lightblue",
            boxShadow: "10px 10px 10px lightblue",
            color: "blue",
            backgroundColor: "white",
          }}
          type="button"
          className="btn btn-outline-light auth-back-btn"
          onClick={() => {
            setSignupError("");
            setSelectedForm("login");
          }}
        >
          ← Back
        </button>
      </div>

      <div className="auth-shell signup-layout">
        <div className="auth-card register-card">
          <div className="auth-header">
            <span className="auth-badge">Join the Club</span>
            <h3 style={{ color: "black" }}>Register Here</h3>
          </div>

          <form className="auth-form" onSubmit={handleSignup}>
            <div className="form-group">
              <label htmlFor="signup-name">Full Name</label>
              <input
                id="signup-name"
                type="text"
                className="form-control auth-input"
                placeholder="Enter your full name"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signup-email">Email</label>
              <input
                id="signup-email"
                type="email"
                className="form-control auth-input"
                placeholder="Enter your email"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                className="form-control auth-input"
                placeholder="Create a password"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signup-plan">Select a plan</label>
              <select
                id="signup-plan"
                className="form-control auth-input auth-select"
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value)}
                required
              >
                <option value="" disabled>
                  Choose your fitness plan
                </option>

                {signupPlans.map((plan) => (
                  <option key={plan.title} value={plan.title}>
                    {plan.title} — {plan.duration}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Gender</label>

              <div className="auth-gender">
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    checked={gender === "male"}
                    onChange={(e) => setGender(e.target.value)}
                    required
                  />{" "}
                  Male
                </label>

                <label>
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={gender === "female"}
                    onChange={(e) => setGender(e.target.value)}
                    required
                  />{" "}
                  Female
                </label>
              </div>
            </div>

            {signupError && (
              <div className="auth-error" role="alert">
                {signupError}
              </div>
            )}

            <button
              type="submit"
              className="btn auth-btn-success w-100"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

            <p>
              Already have an account?{" "}
              <button
                type="button"
                className="btn btn-link"
                onClick={() => {
                  setSignupError("");
                  setSelectedForm("login");
                }}
              >
                Login here
              </button>
            </p>
          </form>
        </div>

        <aside className="signup-plans" aria-label="Available fitness plans">
          <div className="signup-plans-heading">
            <span className="auth-badge">Find your fit</span>
            <h2>Plans built around your goals</h2>
            <p>Pick a program that meets you where you are.</p>
          </div>

          <div className="signup-plan-window">
            <div className="signup-plan-track">
              {[...signupPlans, ...signupPlans].map((plan, index) => (
                <article
                  className={`signup-plan-card ${plan.accent}`}
                  key={`${plan.title}-${index}`}
                  aria-hidden={index >= signupPlans.length}
                >
                  <div className="signup-plan-meta">
                    <span>{plan.level}</span>
                    <span>{plan.duration}</span>
                  </div>

                  <h3>{plan.title}</h3>
                  <strong>{plan.focus}</strong>
                  <p>{plan.description}</p>
                </article>
              ))}
            </div>
          </div>

          <span className="signup-plans-note">
            Your next chapter starts here
          </span>
        </aside>
      </div>
    </div>
  );

  // Forgot password form: three steps
  const renderForgotPassword = () => (
    <div className="auth-page" id="forgot-password-page">
      <div className="auth-topbar">
        <button
          type="button"
          className="btn btn-outline-light auth-back-btn"
          style={{
            border: "1px solid lightblue",
            boxShadow: "10px 10px 10px lightblue",
            color: "blue",
            backgroundColor: "white",
          }}
          onClick={() => {
            clearForgotPassword();
            setSelectedForm("login");
          }}
                  >
          ← Back to Login
        </button>
      </div>

      <div className="auth-shell auth-shell-centered" id="forgot-password">
        <div
          className="auth-card login-card"
          style={{
            backgroundColor: "rgba(255,255,255,0.95)",
            width: "100%",
            maxWidth: "400px",
            padding: "25px",
            borderRadius: "8px",
          }}
        >
          <div className="auth-header">
            <span className="auth-badge">Account Recovery</span>
            <h3>Forgot Password?</h3>
            <p>
              {forgotStep === 1 &&
                "Enter your registered email to receive an OTP."}
              {forgotStep === 2 &&
                "Enter the OTP sent to your registered email."}
              {forgotStep === 3 && "Create a new password for your account."}
            </p>
          </div>

          <div className="auth-form">
            {/* Step 1: Email */}
            {forgotStep === 1 && (
              <form onSubmit={sendOtp}>
                <div className="form-group">
                  <label htmlFor="forgot-email">Registered Email</label>

                  <input
                    id="forgot-email"
                    type="email"
                    className="form-control auth-input"
                    placeholder="Enter your registered email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn auth-btn-primary w-100"
                  disabled={forgotLoading}
                >
                  {forgotLoading ? "Sending OTP..." : "Send OTP"}
                </button>
              </form>
            )}

            {/* Step 2: OTP */}
            {forgotStep === 2 && (
              <form onSubmit={verifyOtp}>
                <div className="form-group">
                  <label htmlFor="forgot-otp">Enter OTP</label>

                  <input
                    id="forgot-otp"
                    type="text"
                    className="form-control auth-input"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    inputMode="numeric"
                    maxLength={6}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn auth-btn-primary w-100"
                  disabled={forgotLoading}
                >
                  {forgotLoading ? "Verifying..." : "Verify OTP"}
                </button>

                <p className="text-center mt-3">
                  Didn't receive the OTP?{" "}
                  <button
                    type="button"
                    className="btn btn-link"
                    disabled={cooldown > 0 || forgotLoading}
                    onClick={sendOtp}
                  >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                  </button>
                </p>

                <button
                  type="button"
                  className="btn btn-link"
                  onClick={() => {
                    setForgotStep(1);
                    setOtp("");
                    setForgotMsg({ text: "", ok: false });
                  }}
                >
                  Change Email
                </button>
              </form>
            )}

            {/* Step 3: New password */}
            {forgotStep === 3 && (
              <form onSubmit={resetPassword}>
                <div className="form-group">
                  <label htmlFor="new-password">New Password</label>

                  <input
                    id="new-password"
                    type="password"
                    className="form-control auth-input"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirm-password">Confirm New Password</label>

                  <input
                    id="confirm-password"
                    type="password"
                    className="form-control auth-input"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn auth-btn-primary w-100"
                  disabled={forgotLoading}
                >
                  {forgotLoading ? "Resetting Password..." : "Reset Password"}
                </button>
              </form>
            )}

            {/* Success or error message */}
            {forgotMsg.text && (
              <div
                className={
                  forgotMsg.ok ? "alert alert-success mt-3" : "auth-error mt-3"
                }
                role="alert"
              >
                {forgotMsg.text}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Display selected form
  if (selectedForm === "login") {
    return renderLoginForm();
  }

  if (selectedForm === "signup") {
    return renderSignupForm();
  }

  if (selectedForm === "forgot") {
    return renderForgotPassword();
  }

  return renderLoginForm();
}

export default Login;
