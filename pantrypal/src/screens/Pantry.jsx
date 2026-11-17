import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Header, FoodIcon, DaysBadge } from '../components.jsx';

export default function Pantry({ items, addItems, params }) {
  const [open, setOpen] = useState(params.add || false);
  const [name, setName] = useState('');
  const [place, setPlace] = useState('Fridge');
  const [date, setDate] = useState('');

  function close() {
    setOpen(false);
    setName('');
    setPlace('Fridge');
    setDate('');
  }

  function save() {
    const days = Math.ceil((new Date(date) - new Date()) / 86400000);
    addItems([{ name, place, days }]);
    close();
  }

  return (
    <div className="pantry">
      <Header title="My pantry" subtitle={`${items.length} items`} />

      <section className="card">
        {items.map((item) => (
          <div key={item.id} className="row item-row">
            <FoodIcon name={item.name} />
            <span className="grow">{item.name}</span>
            <DaysBadge days={item.days} />
          </div>
        ))}
      </section>

      <button className="btn dark" onClick={() => setOpen(true)}>
        <Plus size={20} /> Add items
      </button>

      {open && (
        <div style={styles.overlay} onClick={close}>
          <div className="card" style={styles.popup} onClick={(e) => e.stopPropagation()}>
            <div style={styles.top}>
              <h2 style={{ margin: 0 }}>Add an item</h2>
              <button style={styles.close} onClick={close} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <input placeholder="Item name" value={name} onChange={(e) => setName(e.target.value)} />

            <select value={place} onChange={(e) => setPlace(e.target.value)}>
              <option>Fridge</option>
              <option>Freezer</option>
              <option>Pantry</option>
              <option>Counter</option>
            </select>

            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

            <button className="btn dark" onClick={save} disabled={!name || !date}>
              Add to pantry
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    zIndex: 100,
  },
  popup: {
    width: '100%',
    maxWidth: 420,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    padding: 20,
    borderRadius: '20px 20px 0 0',
  },
  top: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  close: { border: 'none', background: 'none', cursor: 'pointer', padding: 4 },
};