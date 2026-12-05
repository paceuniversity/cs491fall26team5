import { useState } from "react";
import { ScanLine, Plus, Sprout } from "lucide-react";
import { DaysBadge, FoodIcon } from "../components.jsx";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Home({ user, items, runningLow, rescued, go, switchTab, addToList, addItems }) {
  const [search, setSearch] = useState("");
  const [focused, setFocused] = useState(false);
  const [added, setAdded] = useState([]);

  const expiringSoon = [...items].sort((a, b) => a.days - b.days).slice(0, 3);
  const thisWeek = items.filter((i) => i.days >= 0 && i.days <= 7).length;
  const month = new Date().toISOString().slice(0, 7);
  const savedCount = rescued.filter((date) => date.slice(0, 7) === month).length;

  const matches = search
    ? items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase())).slice(0, 5)
    : [];

  const addManually = () => {
    go("pantry", { add: true });
  };

  const addRunningLow = (name) => {
    addToList(name, "", "ranOut");
    setAdded([...added, name]);
  };

  return (
    <>
      <header style={styles.banner}>
        <div className="grow">
          <p style={styles.bannerSmall}>{greeting()}</p>
          <h1 style={styles.bannerTitle}>Hi, {user.name}</h1>
          <p style={styles.bannerNote}>
            {thisWeek === 0
              ? "Nothing expires this week 🎉"
              : `${thisWeek} ${thisWeek === 1 ? "item expires" : "items expire"} this week`}
          </p>
        </div>
        <button style={styles.avatar} onClick={() => go("settings")} aria-label="Settings">{user.name[0]}</button>
      </header>

      <div style={styles.searchWrap}>
        <form onSubmit={(e) => { e.preventDefault(); go("pantry", { search }); }}>
          <input
            placeholder="Search your pantry…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
        </form>

        {search && focused && (
          <div style={styles.dropdown}>
            {matches.length === 0 && (
              <p className="muted small" style={styles.empty}>No items match "{search}"</p>
            )}
            {matches.map((item) => (
              <button
                key={item.id}
                style={styles.option}
                onMouseDown={() => go("pantry", { search: item.name, menu: item.id })}
              >
                <span style={styles.optionName}>{item.name}</span>
                <DaysBadge days={item.days} />
              </button>
            ))}
          </div>
        )}
      </div>

      <section className="card">
        <div className="row">
          <h2 className="grow">Expiring soon</h2>
          <button className="link" onClick={() => switchTab("pantry")}>See all</button>
        </div>
        {expiringSoon.map((item) => (
          <button
            key={item.id}
            className="row item-row"
            onClick={() => go("pantry", { search: item.name, menu: item.id })}
          >
            <FoodIcon name={item.name} />
            <span className="grow">{item.name}</span>
            <DaysBadge days={item.days} />
          </button>
        ))}
        <button className="btn" onClick={() => go("recipes", { names: expiringSoon.map((i) => i.name) })}>
          Cook with these →
        </button>
      </section>

      <div className="two-up">
        <button className="action dark" onClick={() => switchTab("scan")}>
          <ScanLine size={26} />Scan receipt
        </button>
        <button className="action" onClick={addManually}>
          <Plus size={26} />Add manually
        </button>
      </div>

      <section className="card">
        <h2>Running low</h2>
        {runningLow.map((item) => (
          <div key={item.name} className="row">
            <span className="grow">{item.name} · {item.note}</span>
            {added.includes(item.name) ? (
              <span className="muted small">Added ✓</span>
            ) : (
              <button className="link" onClick={() => addRunningLow(item.name)}>+ Add to list</button>
            )}
          </div>
        ))}
      </section>

      <div className="impact">
        <Sprout size={16} /> <b>{savedCount} {savedCount === 1 ? "item" : "items"}</b> saved from going bad this month
        {savedCount > 0 && " 🎉"}
      </div>
    </>
  );
}

const styles = {
  banner: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    padding: "20px 20px 22px",
    borderRadius: 20,
    background: "linear-gradient(135deg, #478a5c, #6fb582)",
    color: "#fff",
    boxShadow: "0 8px 20px rgba(71, 138, 92, 0.25)",
  },
  bannerSmall: { margin: 0, fontSize: 14, opacity: 0.85 },
  bannerTitle: { margin: "2px 0 8px", color: "#fff" },
  bannerNote: {
    display: "inline-block",
    margin: 0,
    padding: "4px 10px",
    borderRadius: 20,
    background: "rgba(255, 255, 255, 0.2)",
    fontSize: 14,
    fontWeight: 600,
  },
    avatar: {
    width: 42,
    height: 42,
    borderRadius: "50%",
    border: "2px solid rgba(255, 255, 255, 0.6)",
    background: "rgba(255, 255, 255, 0.2)",
    color: "#fff",
    fontSize: 18,
    fontWeight: 700,
    fontFamily: "inherit",
    cursor: "pointer",
    flexShrink: 0,
    padding: 0,
    display: "grid",
    placeItems: "center",
    textTransform: "uppercase",
  },

  
  searchWrap: { position: "relative" },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 6px)",
    left: 0,
    right: 0,
    background: "#fff",
    border: "1px solid #e5e5e5",
    borderRadius: 12,
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
    overflow: "hidden",
    zIndex: 50,
  },
  option: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    padding: "10px 14px",
    border: "none",
    borderBottom: "1px solid #f0f0f0",
    background: "#fff",
    fontSize: 15,
    fontFamily: "inherit",
    textAlign: "left",
    cursor: "pointer",
  },
  optionName: { flex: 1 },
  empty: { margin: 0, padding: "10px 14px" },
};