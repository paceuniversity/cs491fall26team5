import { useState } from "react";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase.js";
import { Sprout } from "lucide-react";

export default function Login({ switchTab, go }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function logIn() {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      switchTab("home");
    } catch (err) {
      setError(err.message);
    }
  }

  async function forgotPassword() {
    setError("");
    setMessage("");
    if (!email) {
      setError("Type your email first, then tap Forgot password.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage(`We sent a reset link to ${email}.`);
    } catch {
      setError("Couldn't send the email. Check the address and try again.");
    }
  }

  return (
    <div className="login">
      <div className="top">
        <div className="logo">
          <Sprout size={36} />
        </div>
        <h1>PantryPal</h1>
        <p className="muted small">Know what's in your kitchen and use it before it goes to waste.</p>
      </div>

      <section className="card box">
        <form onSubmit={(e) => { e.preventDefault(); logIn()}}>
        <label>
          Email
          <input type="email" placeholder="you@email.com" onChange={(e) => setEmail(e.target.value)} />
        </label>
        </form>


        <form onSubmit={(e) => { e.preventDefault(); logIn()}}>
        <label>
          Password
          <input type="password" placeholder="Your password" onChange={(e) => setPassword(e.target.value)} />
        </label>
        </form>

        <button className="link" style={{ alignSelf: "flex-end" }} onClick={forgotPassword}>Forgot password?</button>

        {error && <p className="error">{error}</p>}
        {message && <p className="muted small">{message}</p>}

        <button className="btn dark" style={{ padding: 9, fontSize: 14 }} onClick={logIn}>Log in</button>

        <p className="muted small" style={{ textAlign: "center" }}>
          New here? <button className="link" onClick={() => go("signup")}>Create an account</button>
        </p>
      </section>
    </div>
  );
}