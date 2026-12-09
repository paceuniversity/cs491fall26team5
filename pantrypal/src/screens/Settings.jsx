import { useState, useRef } from "react";
import { ChevronLeft, ChevronRight, UserRound, KeyRound, LogOut, Check, Camera } from "lucide-react";
import { Avatar } from "../components.jsx";
import { updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider, signOut, deleteUser, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase.js";

export default function Settings({ user, setUserName, setAvatar, switchTab }) {
  const fileRef = useRef(null);

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [editing, setEditing] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const email = auth.currentUser?.email || "";

  function startEditName() {
    setName(user.name);
    setMessage("");
    setEditing("name");
  }

  function startChangePassword() {
    setCurrentPassword("");
    setPassword("");
    setError("");
    setMessage("");
    setEditing("password");
  }

  function backToSettings() {
    setEditing("");
    setError("");
  }

  async function logout() {
    await signOut(auth);
    setConfirmLogout(false);
    switchTab("login");
  }

  async function accDelete() {
    await deleteUser(auth.currentUser);
    setConfirmDelete(false);
    switchTab("signup");
  }

  function pickIcon(icon) {
    setAvatar(icon);
    setMessage("Profile picture updated");
  }

  async function uploadPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;

    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();

    const size = Math.min(img.width, img.height);
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    canvas.getContext("2d").drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 128, 128);

    setAvatar(canvas.toDataURL("image/jpeg", 0.8));
    setMessage("Profile picture updated");
  }

  async function forgotPassword() {
    await sendPasswordResetEmail(auth, email);
    setMessage(`We sent a reset link to ${email}`);
    setEditing("");
  }

  async function saveName() {
    const newName = name.trim();
    await updateProfile(auth.currentUser, { displayName: newName });
    setUserName(newName);
    setMessage("Name updated");
    setEditing("");
  }

  async function savePassword() {
    setError("");
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, password);
      setMessage("Password updated");
      setEditing("");
    } catch (err) {
      console.log(err);
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
        setError("Your current password is wrong.");
      } else if (err.code === "auth/weak-password") {
        setError("New password needs at least 6 characters.");
      } else {
        setError("Couldn't change your password. Try again.");
      }
    }
  }

  return (
    <>
      <header className="header">
        <button
          className="icon-btn"
          onClick={editing ? backToSettings : () => switchTab("home")}
          aria-label={editing ? "Back to Settings" : "Back to Home"}
        >
          <ChevronLeft size={22} />
        </button>
        <h1 className="grow">
          {editing === "name" ? "Edit name" : editing === "password" ? "Change password" : "Settings"}
        </h1>
      </header>

      {!editing && (
        <>
          <section className="card" style={styles.profile}>
            <div className="avatar big" style={styles.avatar}><Avatar user={user} /></div>
            <div className="grow">
              <p style={styles.profileName}>{user.name}</p>
              <p className="muted small" style={styles.ellipsis}>{email}</p>
            </div>
          </section>

          {message && (
            <div className="note small" style={styles.message}>
              <Check size={16} /> {message}
            </div>
          )}

          <p className="section-title">PROFILE PICTURE</p>
          <section className="card">
            <div style={styles.icons}>
              {ICONS.map((icon) => (
                <button key={icon} style={user.avatar === icon ? styles.iconPicked : styles.icon} onClick={() => pickIcon(icon)}>
                  {icon}
                </button>
              ))}
            </div>
            <div className="two-up">
              <button className="btn" style={styles.nowrap} onClick={() => fileRef.current.click()}>
                <Camera size={18} /> Upload photo
              </button>
              <button className="btn" style={styles.nowrap} onClick={() => pickIcon("")}>Use my initial</button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={uploadPhoto} />
          </section>

          <p className="section-title">ACCOUNT</p>
          <section className="card" style={styles.group}>
            <button style={styles.row} onClick={startEditName}>
              <span style={styles.rowIcon}><UserRound size={18} /></span>
              <span className="grow">Name</span>
              <span className="muted small" style={styles.rowValue}>{user.name}</span>
              <ChevronRight size={18} color="#a3ada6" />
            </button>
            <button style={{ ...styles.row, borderBottom: "none" }} onClick={startChangePassword}>
              <span style={styles.rowIcon}><KeyRound size={18} /></span>
              <span className="grow">Password</span>
              <span className="muted small" style={styles.rowValue}>••••••••</span>
              <ChevronRight size={18} color="#a3ada6" />
            </button>
          </section>

          <section className="card" style={styles.group}>
            <button style={{ ...styles.row, borderBottom: "none" }} onClick={() => setConfirmLogout(true)}>
              <span style={{ ...styles.rowIcon, ...styles.logoutIcon }}><LogOut size={18} /></span>
              <span className="grow" style={{ color: "var(--red)", fontWeight: 600 }}>Log out</span>
            </button>
          </section>

          <button style={styles.delete} onClick={() => setConfirmDelete(true)}>
            <span className="grow" style={{ color: "var(--red)", fontWeight: 600 }}>Delete account</span>
          </button>
          
          <p className="tiny muted center">PantryPal · Version 1.0</p>
        </>
      )}

      {editing === "name" && (
        <section className="card" style={styles.form}>
          <label>
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoFocus
            />
          </label>
          <p className="muted small">This is the name you'll see on your Home page.</p>
          <div className="two-up">
            <button className="btn" onClick={backToSettings}>Cancel</button>
            <button className="btn dark" onClick={saveName} disabled={!name.trim()}>Save</button>
          </div>
        </section>
      )}

      {editing === "password" && (
        <section className="card" style={styles.form}>
          <label>
            Current password
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter your current password"
              autoFocus
            />
          </label>
          <button className="link" style={{ alignSelf: "flex-start" }} onClick={forgotPassword}>Forgot password?</button>
          <label>
            New password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </label>
          {error && <p className="small" style={{ color: "var(--red)" }}>{error}</p>}
          <div className="two-up">
            <button className="btn" onClick={backToSettings}>Cancel</button>
            <button className="btn dark" onClick={savePassword} disabled={!currentPassword || password.length < 6}>Save</button>
          </div>
        </section>
      )}

      {confirmLogout && (
        <div style={styles.overlay} onClick={() => setConfirmLogout(false)}>
          <div style={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div style={styles.dialogIcon}>
              <LogOut size={24} />
            </div>
            <h2 style={styles.dialogTitle}>Log out?</h2>
            <p className="muted small" style={styles.dialogText}>
              You'll need to sign in again to see your pantry. Your pantry is saved and will be here when you come back.
            </p>
            <div className="two-up" style={{ width: "100%" }}>
              <button className="btn" onClick={() => setConfirmLogout(false)}>Cancel</button>
              <button className="btn dark" style={styles.dangerBtn} onClick={logout}>Log out</button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div style={styles.overlay} onClick={() => setConfirmDelete(false)}>
          <div style={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div style={styles.dialogIcon}>
              <LogOut size={24} />
            </div>
            <h2 style={styles.dialogTitle}>Warning!!</h2>
            <p className="muted small" style={styles.dialogText}>
              Are you sure you want to delete your account? All user data will be erased. This action is irreversible! 
            </p>
            <div className="two-up" style={{ width: "100%" }}>
              <button className="btn" onClick={() => setConfirmDelete(false)}>Cancel</button>
              <button className="btn dark" style={styles.dangerBtn} onClick={accDelete}>Delete Account</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const ICONS = ["🥑", "🍋", "🍳", "🥕", "🍓", "🧀", "🌮", "🍩"];

const icon = {
  aspectRatio: "1",
  display: "grid",
  placeItems: "center",
  padding: 0,
  borderRadius: "50%",
  border: "1.5px solid var(--line)",
  background: "#fff",
  fontSize: 20,
  lineHeight: 1,
  cursor: "pointer",
};

const styles = {
  icons: { display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 6 },
  nowrap: { whiteSpace: "nowrap" },
  icon,
  iconPicked: { ...icon, borderColor: "var(--green)", background: "var(--green-soft)" },
  profile: { flexDirection: "row", alignItems: "center", gap: 14, padding: 18 },
  avatar: { textTransform: "uppercase" },
  profileName: { fontSize: 17, fontWeight: 700, textTransform: "capitalize" },
  ellipsis: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  message: { color: "#1f6b44" },
  group: { padding: "0 16px", gap: 0 },
  row: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    padding: "14px 0",
    borderBottom: "1px solid var(--line)",
    fontSize: 15,
    fontWeight: 500,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    background: "var(--green-soft)",
    color: "var(--green)",
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
  },
  rowValue: { maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  logoutIcon: { background: "var(--red-soft)", color: "var(--red)" },
  delete: {
    alignSelf: "center",
    color: "var(--muted)",
    fontSize: 13,
    fontWeight: 600,
    padding: 8,
    textDecoration: "underline",
  },
  form: { gap: 14 },
  overlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(29, 43, 34, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    zIndex: 100,
    animation: "fadeIn 0.2s ease",
  },
  dialog: {
    width: "100%",
    maxWidth: 320,
    background: "var(--card)",
    borderRadius: 20,
    padding: "28px 22px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    textAlign: "center",
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
  },
  dialogIcon: {
    width: 52,
    height: 52,
    borderRadius: "50%",
    background: "var(--red-soft)",
    color: "var(--red)",
    display: "grid",
    placeItems: "center",
    marginBottom: 4,
  },
  dialogTitle: { fontSize: 18 },
  dangerBtn: { background: "var(--red)", borderColor: "var(--red)" },
  dialogText: { lineHeight: 1.5, marginBottom: 8 },
};