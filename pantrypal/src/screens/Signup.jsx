import { useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase.js";

export default function Signup({ switchTab }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  
  async function handleSignup() {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      switchTab("home");
    } catch (err) {
      setError(err.message);
    }
  }

  
  async function handleLogin() {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      switchTab("home");
    } catch (err) {
      setError(err.message);
    }
  }


  return (
    <div>
      <h1>PantryPal</h1>
      <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
      <button onClick={handleLogin}>Log in</button><br/>
      <button onClick={handleSignup}>Create account</button>
      <p>{error}</p>
    </div>
  );
}