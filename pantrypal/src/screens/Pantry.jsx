import { useState } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';
import { Header, FoodIcon, DaysBadge } from '../components.jsx';

export default function Pantry({ items, addItems, removeItems, params }) {
  const [open, setOpen] = useState(params.add || false);
  const [name, setName] = useState('');
  const [place, setPlace] = useState('Fridge');
  const [date, setDate] = useState('');

  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState([]);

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

  // Check or uncheck one item
  function toggle(id) {
    if (selected.includes(id)) {
      setSelected(selected.filter((x) => x !== id));
    } else {
      setSelected([...selected, id]);
    }
  }

  // Turn select mode on or off
  function toggleSelecting() {
    setSelecting(!selecting);
    setSelected([]);
  }

  function deleteSelected() {
    removeItems(selected);
    setSelected([]);
    setSelecting(false);
  }

  return (
    <div className="pantry">
      <Header
        title="My pantry"
        subtitle={`${items.length} items`}
        right={
          items.length > 0 && (
            <button className="link" onClick={toggleSelecting}>
              {selecting ? 'Cancel' : 'Select'}
            </button>
          )
        }
      />

      <section className="card">
        {items.map((item) => (
          <div
            key={item.id}
            className="row item-row"
            onClick={() => selecting && toggle(item.id)}
            style={{ cursor: selecting ? 'pointer' : 'default' }}
          >
            {selecting && (
              <input type="checkbox" checked={selected.includes(item.id)} readOnly />
            )}
            <FoodIcon name={item.name} />
            <span className="grow">{item.name}</span>
            <DaysBadge days={item.days} />
          </div>
        ))}
      </section>

      {selecting ? (
        <button
          className="btn"
          style={styles.delete}
          onClick={deleteSelected}
          disabled={selected.length === 0}
        >
          <Trash2 size={20} /> Delete {selected.length > 0 && `(${selected.length})`}
        </button>
      ) : (
        <button className="btn dark" onClick={() => setOpen(true)}>
          <Plus size={20} /> Add items
        </button>
      )}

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
  delete: { color: '#c0392b', borderColor: '#c0392b' },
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