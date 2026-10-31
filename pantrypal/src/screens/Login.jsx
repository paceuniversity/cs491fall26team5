import { useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase.js";
import { Sprout } from "lucide-react";

export default function Login({ switchTab }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function signUp() {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      switchTab("home");
    } catch (err) {
      setError(err.message);
    }
  }

  async function logIn() {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      switchTab("home");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="login">
      <div className="top">
        <div className="logo">
          <Sprout size={36} />
        </div>
        <h1>PantryPal</h1>
        <p className="muted small">Know what's in your kitchen and use it before it goes bad.</p>
      </div>

      <section className="card box">
        <label>
          Email
          <input type="email" placeholder="you@email.com" onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label>
          Password
          <input type="password" placeholder="Your password" onChange={(e) => setPassword(e.target.value)} />
        </label>

        {error && <p className="login-error">{error}</p>}

        <button className="btn dark" onClick={logIn}>Log in</button>

        <div className="or">or</div>

        <button className="btn" onClick={signUp}>Create an account</button>
      </section>

    </div>
  );
}