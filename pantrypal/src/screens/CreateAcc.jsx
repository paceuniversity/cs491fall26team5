import { useState } from "react";

import { auth } from "../firebase.js";
import { Header } from "../components.jsx";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";

export default function Signup({ back, switchTab }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [name, setName] = useState("");

  async function signUp() {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
      switchTab("home");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="login">
      <Header title="Create an account" onBack={back} />

      

      <section className="card box">

        <label>
          Name
          <input placeholder="Your first name" onChange={(e) => setName(e.target.value)} />
        </label>

        <label>
          Email
          <input type="email" placeholder="you@email.com" onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label>
          Password
          <input type="password" placeholder="At least 6 characters" onChange={(e) => setPassword(e.target.value)} />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn dark" onClick={signUp}>Create account</button>
      </section>
    </div>
  );
}