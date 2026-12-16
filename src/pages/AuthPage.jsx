import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Leaf, LoaderCircle, LockKeyhole } from "lucide-react";
import Notice from "../components/Notice.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { configured, authError, login, register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await (isRegister ? register(email, password) : login(email, password));
      navigate("/app");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="back-link"><ArrowLeft size={17} /> Back to home</Link>
      <div className="auth-card">
        <Link to="/" className="landing-brand auth-brand"><span className="brand-icon"><Leaf size={21} /></span> agrotech<span className="brand-accent">.</span></Link>
        <span className="auth-icon"><LockKeyhole size={22} /></span>
        <h1>{isRegister ? "Create your farmer profile" : "Welcome back"}</h1>
        <p>{isRegister ? "Save your farm details with your account." : "Sign in to your Agrotech AI account."}</p>
        {!configured && (
          <Notice kind="info">
            Firebase Authentication is not configured. Sign-in is disabled — you can <Link to="/app">continue as a guest</Link> without creating an account.
          </Notice>
        )}
        {authError && <Notice kind="error">{authError}</Notice>}
        {error && <Notice kind="error">{error}</Notice>}
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} />
          <button className="button button-primary button-full" type="submit" disabled={!configured || Boolean(authError) || busy}>
            {busy && <LoaderCircle className="spin" size={18} />}
            {isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">{isRegister ? "Already have an account?" : "New to Agrotech AI?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create account"}</Link></p>
      </div>
      <p className="auth-footnote">Your decisions stay yours. Recommendations are informational only.</p>
    </main>
  );
}
