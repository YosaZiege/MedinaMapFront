import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { prettyEnum, TRAVEL_STYLES } from "../api/services";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";

const INTERESTS = ["Culture", "Food", "Surf", "Desert", "Hiking", "Wellness", "Shopping", "History"];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    userName: "",
    email: "",
    phoneNumber: "",
    password: "",
    travelStyle: "ADVENTURER",
  });
  const [interests, setInterests] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function toggleInterest(interest) {
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((i) => i !== interest)
        : [...current, interest]
    );
  }

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ ...form, interests });
      navigate("/");
    } catch (err) {
      setError(err.message || "Registration failed. Try a different username.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-side">
        <Logo variant="vertical-1" height={180} color="white" />
        <h2 style={{ margin: 0, fontSize: 30 }}>Join the adventure</h2>
        <p>
          Create your traveler profile and start booking experiences tailored to
          your style.
        </p>
      </div>
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <h2>Create account</h2>
          <p className="sub">It only takes a minute.</p>
          {error && <p className="form-error">{error}</p>}
          <div className="form-row">
            <div className="field">
              <label htmlFor="reg-first">First name</label>
              <input id="reg-first" className="input" value={form.firstName} onChange={set("firstName")} required />
            </div>
            <div className="field">
              <label htmlFor="reg-last">Last name</label>
              <input id="reg-last" className="input" value={form.lastName} onChange={set("lastName")} required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="reg-username">Username</label>
            <input id="reg-username" className="input" value={form.userName} onChange={set("userName")} autoComplete="username" required />
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="reg-email">Email</label>
              <input id="reg-email" className="input" type="email" value={form.email} onChange={set("email")} required />
            </div>
            <div className="field">
              <label htmlFor="reg-phone">Phone</label>
              <input id="reg-phone" className="input" value={form.phoneNumber} onChange={set("phoneNumber")} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="reg-password">Password</label>
            <input id="reg-password" className="input" type="password" value={form.password} onChange={set("password")} autoComplete="new-password" required minLength={6} />
          </div>
          <div className="field">
            <label htmlFor="reg-style">Travel style</label>
            <select id="reg-style" className="select" value={form.travelStyle} onChange={set("travelStyle")}>
              {TRAVEL_STYLES.map((style) => (
                <option key={style} value={style}>
                  {prettyEnum(style)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Interests</label>
            <div className="filter-pills">
              {INTERESTS.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  className={`pill${interests.includes(interest) ? " active" : ""}`}
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? "Creating account…" : "Sign up"}
          </button>
          <p className="sub" style={{ textAlign: "center" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "var(--blue-600)", fontWeight: 600 }}>
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
