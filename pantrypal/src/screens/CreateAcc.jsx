import { useState } from "react";
import { Sprout, ChevronLeft, Eye, EyeOff } from "lucide-react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebase.js";

export default function CreateAcc({ back, switchTab, setUserName }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function createAccount(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(result.user, { displayName: name.trim() });
      setUserName(name.trim());
      switchTab("home");
    } catch (err) {
      console.log(err);
      if (err.code === "auth/email-already-in-use") {
        setError("An account with this email already exists. Try signing in instead.");
      } else if (err.code === "auth/invalid-email") {
        setError("That email doesn't look right. Check it and try again.");
      } else if (err.code === "auth/weak-password") {
        setError("Your password needs at least 6 characters.");
      } else {
        setError("Couldn't create your account. Please try again.");
      }
    }
    setBusy(false);
  }

  return (
    <div style={styles.page}>
      <button className="icon-btn" onClick={back} aria-label="Back to sign in">
        <ChevronLeft size={22} />
      </button>

      <div style={styles.top}>
        <div style={styles.logo}>
          <Sprout size={30} />
        </div>
        <h1>Create your account</h1>
        <p className="muted" style={styles.subtitle}>
          Keep track of your food and waste less, starting today.
        </p>
      </div>

      <form onSubmit={createAccount} style={styles.form}>
        <label>
          Name
          <input
            placeholder="Your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="given-name"
          />
        </label>

        <label>
          Email
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>

        <label>
          Password
          <div style={styles.passwordBox}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              style={styles.passwordInput}
            />
            <button
              type="button"
              style={styles.eye}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        {error && <p className="small" style={styles.error}>{error}</p>}

        <button
          className="btn dark"
          type="submit"
          disabled={busy || !name.trim() || !email.trim() || password.length < 6}
          style={{ marginTop: 6 }}
        >
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="small muted center">
        Already have an account?{" "}
        <button className="link" style={{ fontSize: 13 }} onClick={back}>Sign in</button>
      </p>
    </div>
  );
}

const styles = {
  page: { display: "flex", flexDirection: "column", gap: 22 },
  top: { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 18,
    background: "var(--green)",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    marginBottom: 6,
  },
  subtitle: { maxWidth: 260, fontSize: 14, lineHeight: 1.5 },
  form: { display: "flex", flexDirection: "column", gap: 16 },
  passwordBox: { position: "relative" },
  passwordInput: { paddingRight: 46 },
  eye: {
    position: "absolute",
    right: 6,
    top: "50%",
    transform: "translateY(-50%)",
    width: 36,
    height: 36,
    borderRadius: 10,
    display: "grid",
    placeItems: "center",
    color: "var(--muted)",
  },
  error: {
    background: "var(--red-soft)",
    color: "var(--red)",
    padding: "10px 12px",
    borderRadius: 12,
    lineHeight: 1.4,
  },
};