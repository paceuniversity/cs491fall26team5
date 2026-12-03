import { useState } from "react";
import { ScanLine, Plus, Sprout } from "lucide-react";
import { DaysBadge, FoodIcon } from "../components.jsx";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Settings({ user, switchTab }) {

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

 

  return (
    <>
      <header className="header">
        <div className="grow">
          <p className="muted small">{greeting()}</p>
          <h1>Hi, {user.name}</h1>
        </div>
      </header>
        <button className="link" onClick={() => switchTab("home")}>Back to Home</button>

      <section className="card">
        <div className="row">
          <h2 className="grow">Account Settings</h2>
          <button className="link" onClick={() => switchTab("login")}>Logout</button>
        </div>

        <button className="btn dark" onClick={() => switchTab("signup")}>Edit Name →</button>
        <button className="btn dark" onClick={() => switchTab("signup")}>Change Password →</button>
        <button className="btn dark" onClick={() => switchTab("login")}>Switch Account →</button>
        <button className="btn" onClick={() => switchTab("signup")}>! Delete Account !</button>
      </section>


     
    </>
  );
}
