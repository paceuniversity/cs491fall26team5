import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase.js";
import { Sprout } from "lucide-react";

export default function Login({ switchTab, go }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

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

        {error && <p className="error">{error}</p>}

        <button className="btn dark" onClick={logIn}>Log in</button>

        <div className="or">or</div>

        <button className="btn" onClick={() => go("signup")}>Create an account</button>
      </section>
    </div>
  );
}