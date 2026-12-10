import { useState } from "react";
import { ScanLine, Plus, Sprout, X, Check, Pencil, ChefHat, ShoppingCart, Trash2, Search, Refrigerator, Clock, BatteryLow, ChevronRight } from "lucide-react";
import { DaysBadge, FoodIcon, Avatar } from "../components.jsx";

const LEVELS = [
  { id: "full", label: "Full" },
  { id: "half", label: "Half" },
  { id: "low", label: "Low" },
];

function expiredText(days) {
  if (days === -1) return "Expired yesterday";
  return `Expired ${-days} days ago`;
}


export default function Home({ user, items, list = [], rescued, go, switchTab, addToList, addItems, markUsed, removeItem, updateItem }) {
  const [search, setSearch] = useState("");
  const [focused, setFocused] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showAllLow, setShowAllLow] = useState(false);
  const [menuItem, setMenuItem] = useState(null);
  const [toast, setToast] = useState("");

  const expired = items.filter((i) => i.days < 0).sort((a, b) => a.days - b.days);
  const thisWeekItems = items.filter((i) => i.days >= 0 && i.days <= 7).sort((a, b) => a.days - b.days);
  const thisWeek = thisWeekItems.length;
  const expiringSoon = showAll ? thisWeekItems : thisWeekItems.slice(0, 3);
  const month = new Date().toISOString().slice(0, 7);
  const savedCount = rescued.filter((date) => date.slice(0, 7) === month).length;

  const matches = search
    ? items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase())).slice(0, 5)
    : [];

  const addManually = () => {
    go("pantry", { add: true });
  };

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(""), 2500);
  };

  const usedIt = () => {
    markUsed(menuItem.id);
    setMenuItem(null);
    showToast("Saved from going bad");
  };

  const editIt = () => {
    const id = menuItem.id;
    setMenuItem(null);
    go("pantry", { edit: id });
  };

  const cookIt = () => {
    const name = menuItem.name;
    setMenuItem(null);
    go("recipes", { item: name });
  };

  const listIt = () => {
    addToList(menuItem.name, "", "mine");
    setMenuItem(null);
    showToast("Added to your shopping list");
  };

  const deleteIt = () => {
    removeItem(menuItem.id);
    setMenuItem(null);
  };

  const lowItems = items.filter((i) => i.level === "low" && i.days >= 0).sort((a, b) => a.days - b.days);
  const runningLow = showAllLow ? lowItems : lowItems.slice(0, 3);
  const onList = (name) => list.some((i) => i.name === name && !i.done);
  const recentItems = items.slice(-4).reverse();
  const toBuy = list.filter((i) => !i.done);
  const stats = [
    { label: "In your pantry", value: items.length, icon: Refrigerator, tone: "green", onClick: () => switchTab("pantry") },
    { label: "Expiring this week", value: thisWeek, icon: Clock, tone: "amber", onClick: () => setShowAll(true) },
    { label: "Running low", value: lowItems.length, icon: BatteryLow, tone: "red", onClick: () => setShowAllLow(true) },
    { label: "Saved this month", value: savedCount, icon: Sprout, tone: "green", onClick: null },
  ];

  const addRunningLow = (item) => {
    addToList(item.name, "Running low", "ranOut");
    showToast(`Added ${item.name} to your shopping list`);
  };

  const setLevel = (level) => {
    updateItem(menuItem.id, { level });
    setMenuItem({ ...menuItem, level });
  };

  return (
    <>
      <header style={styles.banner}>
        <div className="grow">
          <p style={styles.bannerSmall}>
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 style={styles.bannerTitle}>
            Hi, {user.name.charAt(0).toUpperCase() + user.name.slice(1)}
          </h1>
          <p style={styles.bannerNote}>
            {thisWeek === 0
              ? "Nothing expires this week"
              : `${thisWeek} ${thisWeek === 1 ? "item expires" : "items expire"} this week`}
          </p>
        </div>
        <button style={styles.avatar} onClick={() => go("settings")} aria-label="Settings"><Avatar user={user} /></button>
      </header>

      <div style={styles.searchWrap}>
        <form onSubmit={(e) => { e.preventDefault(); go("pantry", { search }); }}>
          <Search size={14} style={styles.searchIcon} />
          <input
            style={styles.searchInput}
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
                onMouseDown={() => { setMenuItem(item); setSearch(""); }}
              >
                <span style={styles.optionName}>{item.name}</span>
                <DaysBadge days={item.days} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="stat-row desktop-only">
        {stats.map((stat) => (
          <button
            key={stat.label}
            className="card"
            style={{ ...styles.statTile, cursor: stat.onClick ? "pointer" : "default" }}
            onClick={stat.onClick || undefined}
          >
            <span style={{ ...styles.statIcon, ...styles.tones[stat.tone] }}>
              <stat.icon size={18} />
            </span>
            <span style={styles.statValue}>{stat.value}</span>
            <span className="muted small">{stat.label}</span>
          </button>
        ))}
      </div>

      <div className="home-grid">
      <div className="home-main">
      {expired.length > 0 && (
        <section className="card" style={styles.expiredCard}>
          <div style={styles.expiredTop}>
            <h2 style={{ color: "var(--red)" }}>Expired</h2>
            <span className="small" style={{ color: "var(--red)" }}>{expired.length}</span>
          </div>
          {expired.map((item) => (
            <div key={item.id} className="row" style={{ padding: "4px 0" }}>
              <FoodIcon name={item.name} />
              <div className="grow">
                <p>{item.name}</p>
                <p className="small" style={{ color: "var(--red)" }}>{expiredText(item.days)}</p>
              </div>
              <button style={styles.tossBtn} onClick={() => { removeItem(item.id); showToast(`Removed ${item.name}`); }}>
                Toss
              </button>
            </div>
          ))}
        </section>
      )}

      <section className="card">
        <div className="row">
          <h2 className="grow">Expiring soon</h2>
          {thisWeek > 3 && (
            <button className="link" onClick={() => setShowAll(!showAll)}>
              {showAll ? "Show less" : `See all ${thisWeek}`}
            </button>
          )}
        </div>
        {expiringSoon.map((item) => (
          <button
            key={item.id}
            className="row item-row"
            onClick={() => setMenuItem(item)}
          >
            <FoodIcon name={item.name} />
            <span className="grow">{item.name}</span>
            <DaysBadge days={item.days} />
          </button>
        ))}
        {thisWeek === 0 ? (
          <p className="muted small" style={{ margin: 0 }}>Nothing expires this week</p>
        ) : (
          <button className="btn" onClick={() => go("recipes", { names: expiringSoon.map((i) => i.name) })}>
            Cook with these →
          </button>
        )}
      </section>

      <section className="card desktop-only">
        <div className="row">
          <h2 className="grow">Recently added</h2>
          <button className="link" onClick={() => switchTab("pantry")}>View pantry</button>
        </div>
        {recentItems.length === 0 ? (
          <p className="muted small">Nothing here yet. Scan a receipt or add something to get started.</p>
        ) : (
          recentItems.map((item) => (
            <button key={item.id} className="row item-row" onClick={() => setMenuItem(item)}>
              <FoodIcon name={item.name} />
              <div className="grow" style={{ textAlign: "left", minWidth: 0 }}>
                <p style={styles.oneLine}>{item.name}</p>
                <p className="muted small">{item.place || "Pantry"}</p>
              </div>
              <DaysBadge days={item.days} />
            </button>
          ))
        )}
      </section>
      </div>

      <div className="home-side">
      <div className="two-up">
        <button className="action dark" onClick={() => switchTab("scan")}>
          <ScanLine size={26} />Scan receipt
        </button>
        <button className="action" onClick={addManually}>
          <Plus size={26} />Add manually
        </button>
      </div>

      <section className="card">
        <div className="row">
          <h2 className="grow">Running low</h2>
          {lowItems.length > 3 && (
            <button className="link" onClick={() => setShowAllLow(!showAllLow)}>
              {showAllLow ? "Show less" : `See all ${lowItems.length}`}
            </button>
          )}
        </div>
        {runningLow.length === 0 ? (
          <p className="muted small" style={{ lineHeight: 1.5 }}>
            Nothing is running low. Tap any item and set how much is left to see it here.
          </p>
        ) : (
          runningLow.map((item) => (
            <div key={item.id} className="row" style={{ padding: "2px 0" }}>
              <FoodIcon name={item.name} />
              <button className="grow" style={{ textAlign: "left", minWidth: 0 }} onClick={() => setMenuItem(item)}>
                <p>{item.name}</p>
                <p className="muted small" style={styles.oneLine}>
                  {item.place || "Pantry"} · {item.days === 0 ? "expires today" : `${item.days} ${item.days === 1 ? "day" : "days"} left`}
                </p>
              </button>
              {onList(item.name) ? (
                <span style={styles.onListTag}><Check size={13} /> Added</span>
              ) : (
                <button style={styles.addListBtn} onClick={() => addRunningLow(item)}>
                  <Plus size={14} /> Add
                </button>
              )}
            </div>
          ))
        )}
      </section>

      <section className="card desktop-only">
        <div className="row">
          <h2 className="grow">Shopping list</h2>
          <button className="link" onClick={() => switchTab("list")}>View list</button>
        </div>
        {toBuy.length === 0 ? (
          <p className="muted small">Your list is empty.</p>
        ) : (
          <>
            {toBuy.slice(0, 4).map((item) => (
              <div key={item.id} className="row" style={{ padding: "2px 0" }}>
                <FoodIcon name={item.name} />
                <span className="grow" style={styles.oneLine}>{item.name}</span>
                <span className="muted small">×{item.qty || 1}</span>
              </div>
            ))}
            {toBuy.length > 4 && (
              <button className="link" style={{ alignSelf: "flex-start" }} onClick={() => switchTab("list")}>
                +{toBuy.length - 4} more <ChevronRight size={13} style={{ verticalAlign: "middle" }} />
              </button>
            )}
          </>
        )}
      </section>

      <div className="impact phone-only">
        <Sprout size={16} /> <b>{savedCount} {savedCount === 1 ? "item" : "items"}</b> saved from going bad this month
      </div>
      </div>
      </div>

      {toast && <div style={styles.toast}>{toast}</div>}

      {menuItem && (
        <div style={styles.overlay} onClick={() => setMenuItem(null)}>
          <div className="card" style={styles.popup} onClick={(e) => e.stopPropagation()}>
            <div style={styles.top}>
              <div className="row" style={{ width: "auto", flex: 1 }}>
                <FoodIcon name={menuItem.name} />
                <div className="grow">
                  <h2>{menuItem.name}</h2>
                  <p className="muted small">{menuItem.place || "Pantry"}</p>
                </div>
              </div>
              <button style={styles.close} onClick={() => setMenuItem(null)} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div style={styles.levelBlock}>
              <span style={styles.levelLabel}>How much is left?</span>
              <div className="segmented">
                {LEVELS.map((l) => (
                  <button
                    key={l.id}
                    className={(menuItem.level || "full") === l.id ? "on" : ""}
                    onClick={() => setLevel(l.id)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.actions}>
              <button style={styles.action} onClick={cookIt}>
                <ChefHat size={20} /> Cook
              </button>
              <button style={styles.action} onClick={listIt}>
                <ShoppingCart size={20} /> Add to list
              </button>
              <button style={styles.action} onClick={editIt}>
                <Pencil size={20} /> Edit
              </button>
              <button style={{ ...styles.action, color: "var(--red)" }} onClick={deleteIt}>
                <Trash2 size={20} /> Delete
              </button>
            </div>

            <button className="btn dark" onClick={usedIt}>
              <Check size={18} /> Used it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

const styles = {
  actions: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 },
  action: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    padding: "12px 4px",
    border: "none",
    borderRadius: 14,
    background: "var(--chip)",
    color: "var(--ink)",
    fontSize: 12,
    fontWeight: 600,
    fontFamily: "inherit",
    cursor: "pointer",
  },
  banner: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    padding: "20px 20px 22px",
    borderRadius: 20,
    background: "#2a8c5a",
    color: "#fff",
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
  searchInput: { padding: "7px 14px 7px 34px", border: "none", borderRadius: 999, background: "var(--chip)", fontSize: 13 },
  searchIcon: {
    position: "absolute",
    left: 12,
    top: "50%",
    transform: "translateY(-50%)",
    color: "#8a918c",
    pointerEvents: "none",
  },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 6px)",
    left: 0,
    right: 0,
    background: "var(--card)",
    border: "1px solid var(--line)",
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
    borderBottom: "1px solid var(--line)",
    background: "var(--card)",
    color: "var(--ink)",
    fontSize: 15,
    fontFamily: "inherit",
    textAlign: "left",
    cursor: "pointer",
  },
  optionName: { flex: 1 },
  statTile: { alignItems: "flex-start", gap: 4, padding: 18, textAlign: "left" },
  statIcon: { width: 36, height: 36, borderRadius: 10, display: "grid", placeItems: "center", marginBottom: 8 },
  statValue: { fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, color: "var(--ink)" },
  tones: {
    green: { background: "var(--green-soft)", color: "var(--green)" },
    amber: { background: "var(--amber-soft)", color: "var(--amber)" },
    red: { background: "var(--red-soft)", color: "var(--red)" },
  },
  levelBlock: { display: "flex", flexDirection: "column", gap: 8, padding: "4px 0 6px" },
  levelLabel: { fontSize: 13, fontWeight: 600, color: "var(--muted)" },
  levelTag: {
    marginLeft: 8,
    padding: "2px 8px",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 700,
    verticalAlign: "middle",
  },
  oneLine: { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  addListBtn: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: "6px 12px",
    borderRadius: 999,
    border: "1.5px solid var(--line)",
    color: "var(--green)",
    fontSize: 13,
    fontWeight: 600,
    flexShrink: 0,
  },
  onListTag: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: "6px 12px",
    borderRadius: 999,
    background: "var(--green-soft)",
    color: "var(--green)",
    fontSize: 13,
    fontWeight: 600,
    flexShrink: 0,
  },
  expiredCard: { background: "var(--red-soft)", border: "none", boxShadow: "none" },
  expiredTop: { display: "flex", alignItems: "baseline", justifyContent: "space-between" },
  tossBtn: {
    padding: "6px 14px",
    borderRadius: 999,
    border: "1.5px solid var(--red)",
    color: "var(--red)",
    fontSize: 13,
    fontWeight: 600,
    flexShrink: 0,
  },
  overlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(0, 0, 0, 0.4)",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    zIndex: 100,
    animation: "fadeIn 0.2s ease",
  },
  popup: {
    width: "100%",
    maxHeight: "90%",
    overflowY: "auto",
    gap: 12,
    padding: 20,
    borderRadius: "20px 20px 0 0",
    animation: "slideUp 0.25s ease-out",
  },
  top: { display: "flex", alignItems: "center", gap: 12 },
  close: { border: "none", background: "none", cursor: "pointer", padding: 4 },
  delete: { color: "#c0392b", borderColor: "#c0392b" },
  toast: {
    position: "absolute",
    bottom: 90,
    left: "50%",
    transform: "translateX(-50%)",
    padding: "12px 18px",
    borderRadius: 14,
    background: "#1f2a24",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.2)",
    animation: "pop 0.35s ease",
    zIndex: 200,
    whiteSpace: "nowrap",
  },
  empty: { margin: 0, padding: "10px 14px" },
};