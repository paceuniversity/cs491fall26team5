import { useState } from "react";
import { Plus, Minus, Check, X, ShoppingCart, Refrigerator } from "lucide-react";
import { Header, FoodIcon } from "../components.jsx";

export default function List({ list, setList, addItems }) {
  const [name, setName] = useState("");
  const [moved, setMoved] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const removing = list.find((i) => i.id === removingId);

  const toBuy = list.filter((i) => !i.done);
  const gotIt = list.filter((i) => i.done);

  function add(e) {
    e.preventDefault();
    const newName = name.trim();
    if (!newName) return;
    if (list.some((i) => i.name.toLowerCase() === newName.toLowerCase() && !i.done)) {
      setName("");
      return;
    }
    const id = Date.now() + "-" + Math.random().toString(36).slice(2);
    setList([...list, { id, name: newName, note: "", section: "mine", done: false, qty: 1 }]);
    setName("");
  }

  function toggle(id) {
    setList(list.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  }

  function changeQty(id, amount) {
    setList(list.map((i) => (i.id === id ? { ...i, qty: Math.max(1, (i.qty || 1) + amount) } : i)));
  }

  function confirmRemove() {
    setList(list.filter((i) => i.id !== removingId));
    setRemovingId(null);
  }

  function moveToPantry() {
    addItems(gotIt.map((i) => ({ name: i.name, place: "Fridge", days: 7 })));
    setMoved(gotIt.length);
    setList(list.filter((i) => !i.done));
    setTimeout(() => setMoved(0), 2500);
  }

  function row(item, index, all) {
    return (
      <div
        key={item.id}
        className="row"
        style={{
          ...styles.row,
          borderBottom: index === all.length - 1 ? "none" : styles.row.borderBottom,
          ...(removingId === item.id && styles.rowRemoving),
        }}
      >
        <button
          className={item.done ? "check on" : "check"}
          onClick={() => toggle(item.id)}
          aria-label={item.done ? "Uncheck" : "Check off"}
        >
          {item.done && <Check size={14} strokeWidth={3} />}
        </button>
        <FoodIcon name={item.name} />
        <div className="grow" onClick={() => toggle(item.id)} style={{ cursor: "pointer" }}>
          <p style={item.done ? styles.doneName : styles.name}>{item.name}</p>
          {item.note && <p className="muted tiny">{item.note}</p>}
        </div>
        {editingId === item.id ? (
          <>
            <div style={styles.stepper}>
              <button style={styles.stepBtn} onClick={() => changeQty(item.id, -1)} disabled={(item.qty || 1) <= 1} aria-label="Less">
                <Minus size={14} />
              </button>
              <span style={styles.qty}>{item.qty || 1}</span>
              <button style={styles.stepBtn} onClick={() => changeQty(item.id, 1)} aria-label="More">
                <Plus size={14} />
              </button>
            </div>
            <button style={styles.doneBtn} onClick={() => setEditingId(null)} aria-label="Done">
              <Check size={16} />
            </button>
          </>
        ) : (
          <>
            {item.done ? (
              <span className="muted small" style={styles.qtyDone}>×{item.qty || 1}</span>
            ) : (
              <button style={styles.qtyPill} onClick={() => setEditingId(item.id)} aria-label="Edit amount">
                ×{item.qty || 1}
              </button>
            )}
            <button style={styles.remove} onClick={() => setRemovingId(item.id)} aria-label="Remove">
              <X size={16} />
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="list" style={styles.page}>
      <Header title="Shopping list" subtitle={`${toBuy.length} to buy`} />

      <form onSubmit={add} style={styles.addBar}>
        <input
          placeholder="Add an item…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={styles.addInput}
        />
        <button type="submit" style={styles.addBtn} disabled={!name.trim()} aria-label="Add item">
          <Plus size={16} />
        </button>
      </form>

      {moved > 0 && (
        <div className="note small">
          <Check size={16} /> Moved {moved} {moved === 1 ? "item" : "items"} to your pantry
        </div>
      )}

      {list.length === 0 ? (
        <section className="card" style={styles.empty}>
          <div style={styles.emptyIcon}><ShoppingCart size={26} /></div>
          <h2>Your list is empty</h2>
          <p className="muted small">Add things you need above, or add them from your pantry and recipes.</p>
        </section>
      ) : (
        <>
          <section className="card" style={styles.group}>
            {list.map(row)}
          </section>
        </>
      )}

      {removing && (
        <div style={styles.removeBar}>
          <span className="grow" style={styles.removeText}>Remove {removing.name}?</span>
          <button style={styles.smallBtn} onClick={() => setRemovingId(null)}>Cancel</button>
          <button style={{ ...styles.smallBtn, color: "var(--red)" }} onClick={confirmRemove}>Remove</button>
        </div>
      )}

      {!removing && gotIt.length > 0 && (
        <div style={styles.moveBar}>
          <div className="grow">
            <p style={styles.moveTitle}>{gotIt.length} {gotIt.length === 1 ? "item" : "items"} checked</p>
            <p style={styles.moveText}>Bought them? Add to pantry.</p>
          </div>
          <button style={styles.moveBtn} onClick={moveToPantry}>
            <Refrigerator size={16} /> Move to pantry
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  removeBar: {
    position: "sticky",
    bottom: 0,
    marginTop: "auto",
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: "6px 6px 6px 14px",
    borderRadius: 12,
    background: "#fff",
    border: "1px solid var(--line)",
    boxShadow: "0 4px 14px rgba(0, 0, 0, 0.08)",
  },
  removeText: { fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  smallBtn: { padding: "8px 10px", border: "none", background: "none", fontSize: 14, fontWeight: 600, cursor: "pointer", flexShrink: 0 },
  page: { display: "flex", flexDirection: "column", gap: 12, flex: 1 },
  moveBar: {
    position: "sticky",
    bottom: 0,
    marginTop: "auto",
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 12px 12px 16px",
    borderRadius: 16,
    background: "var(--ink)",
    color: "#fff",
    boxShadow: "0 10px 30px rgba(23, 37, 28, 0.25)",
    animation: "slideUp 0.25s ease-out",
  },
  moveTitle: { fontWeight: 700, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  rowRemoving: { background: "var(--red-soft)", margin: "0 -16px", padding: "10px 16px", width: "calc(100% + 32px)" },
  cancelBtn: {
    padding: "9px 12px",
    borderRadius: 12,
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    opacity: 0.8,
    flexShrink: 0,
  },
  removeBtn: {
    padding: "9px 14px",
    borderRadius: 12,
    background: "var(--red)",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
    flexShrink: 0,
  },
  moveText: { fontSize: 12, opacity: 0.7, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  moveBtn: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "9px 14px",
    borderRadius: 12,
    background: "var(--green)",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
    flexShrink: 0,
  },
  addBar: { display: "flex", alignItems: "center", gap: 6, padding: "0 6px 0 14px", borderRadius: 999, background: "#eef1ee", flexShrink: 0 },
  addInput: { flex: 1, border: "none", outline: "none", background: "none", padding: "7px 0", fontSize: 13, fontFamily: "inherit" },
  addBtn: { width: 26, height: 26, borderRadius: "50%", border: "none", background: "var(--green)", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer", padding: 0 },
  group: { padding: "4px 16px", gap: 0 },
  row: { padding: "10px 0", borderBottom: "1px solid var(--line)" },
  name: { fontWeight: 500 },
  doneName: { fontWeight: 500, textDecoration: "line-through", color: "#9aa59d" },
  stepper: {
    display: "flex",
    alignItems: "center",
    border: "1.5px solid var(--line)",
    borderRadius: 10,
    overflow: "hidden",
    flexShrink: 0,
  },
  stepBtn: {
    width: 28,
    height: 28,
    display: "grid",
    placeItems: "center",
    color: "var(--green)",
  },
  qty: { minWidth: 22, textAlign: "center", fontSize: 14, fontWeight: 700 },
  qtyDone: { fontWeight: 600, flexShrink: 0 },
  qtyPill: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    padding: "5px 10px",
    borderRadius: 999,
    background: "var(--green-soft)",
    color: "var(--green)",
    fontSize: 13,
    fontWeight: 700,
    flexShrink: 0,
  },
  doneBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    display: "grid",
    placeItems: "center",
    background: "var(--green)",
    color: "#fff",
    flexShrink: 0,
  },
  remove: {
    width: 30,
    height: 30,
    borderRadius: 8,
    display: "grid",
    placeItems: "center",
    color: "#a3ada6",
    flexShrink: 0,
  },
  empty: { alignItems: "center", textAlign: "center", padding: "32px 24px", gap: 8 },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: "50%",
    background: "var(--green-soft)",
    color: "var(--green)",
    display: "grid",
    placeItems: "center",
    marginBottom: 4,
  },
};