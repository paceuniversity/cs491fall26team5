import { useState, useEffect, useRef } from 'react';
import { Plus, X, Trash2, Pencil, ScanBarcode, Camera, CalendarDays, Image, Search, ChefHat, ShoppingCart, Check } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Header, FoodIcon, DaysBadge } from '../components.jsx';
import { readItem } from '../ai.js';

function dateIn(days) {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
}

function niceDate(date) {
  return new Date(date + 'T00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const PLACES = ['Fridge', 'Freezer', 'Pantry', 'Counter'];

function placeOf(item) {
  return PLACES.includes(item.place) ? item.place : 'Pantry';
}

function freshColor(days) {
  if (days <= 2) return '#e05a4f';
  if (days <= 5) return '#f0b429';
  return '#5aa66f';
}

export default function Pantry({ items, addItems, updateItem, removeItem, markUsed, addToList, go, params }) {
  const [open, setOpen] = useState(params.add || false);
  const [name, setName] = useState('');
  const [place, setPlace] = useState('Fridge');
  const [date, setDate] = useState('');
  const [busy, setBusy] = useState('');
  const [editing, setEditing] = useState(null);

  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const fileRef = useRef(null);

  const [menuItem, setMenuItem] = useState(items.find((i) => i.id === params.menu) || null);
  const [search, setSearch] = useState(params.search || '');
  const [addedToList, setAddedToList] = useState(false);
  const [leaving, setLeaving] = useState(null);
  const [toast, setToast] = useState('');

  const shown = items.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));

  useEffect(() => {
    if (stream && videoRef.current) videoRef.current.srcObject = stream;
  }, [stream]);

  function stopCamera() {
    if (stream) stream.getTracks().forEach((track) => track.stop());
    setStream(null);
  }

  function close() {
    stopCamera();
    setOpen(false);
    setName('');
    setPlace('Fridge');
    setDate('');
    setBusy('');
    setEditing(null);
  }

  function openEdit(item) {
    setEditing(item.id);
    setName(item.name);
    setPlace(item.place || 'Fridge');
    setDate(dateIn(item.days));
    setOpen(true);
  }

  function save() {
    const days = Math.ceil((new Date(date) - new Date()) / 86400000);
    if (editing) {
      updateItem(editing, { name, place, days });
    } else {
      addItems([{ name, place, days }]);
    }
    close();
  }

  async function openCamera() {
    if (!navigator.mediaDevices) {
      fileRef.current.click();
      return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(s);
    } catch {
      fileRef.current.click();
    }
  }

  async function identify(photoUrl) {
    setBusy('Figuring out what this is…');
    try {
      const item = await readItem(photoUrl);
      setName(item.name);
      setPlace(item.place);
      setDate(dateIn(item.days));
    } catch (err) {
      console.log(err);
      alert("Couldn't tell what that is. Try another photo or type it in.");
    }
    setBusy('');
  }

  function snap() {
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => identify(URL.createObjectURL(blob)), 'image/jpeg');
    stopCamera();
  }

  function fromPhoto(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    stopCamera();
    identify(URL.createObjectURL(file));
  }

  async function fromBarcode(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy('Reading barcode…');
    try {
      const result = await new BrowserMultiFormatReader().decodeFromImageUrl(URL.createObjectURL(file));
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${result.getText()}.json`);
      const data = await res.json();
      setName(data.product?.product_name || '');
      if (!date) setDate(dateIn(7));
    } catch (err) {
      console.log(err);
      alert("Couldn't read that barcode. Try a closer photo or type it in.");
    }
    setBusy('');
  }

  function editFromMenu() {
    const item = menuItem;
    closeMenu();
    openEdit(item);
  }

  function deleteFromMenu() {
    const id = menuItem.id;
    setLeaving(id);
    closeMenu();
    setTimeout(() => {
      removeItem(id);
      setLeaving(null);
    }, 250);
  }

  function usedFromMenu() {
    const id = menuItem.id;
    setLeaving(id);
    closeMenu();
    setTimeout(() => {
      markUsed(id);
      setLeaving(null);
      setToast('Nice! One more item saved from going bad 🌱');
      setTimeout(() => setToast(''), 2500);
    }, 250);
  }

  function cookFromMenu() {
    const item = menuItem;
    closeMenu();
    go('recipes', { item: item.name });
  }

  function listFromMenu() {
    addToList(menuItem.name, '', 'mine');
    setAddedToList(true);
  }

  function closeMenu() {
    setMenuItem(null);
    setAddedToList(false);
  }

  return (
    <div className="pantry">
      <Header title="My pantry" subtitle={`${items.length} items`} />

      <div style={styles.searchBox}>
        <Search size={18} color="#999" />
        <input
          style={styles.searchInput}
          placeholder="Search your pantry…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button style={styles.close} onClick={() => setSearch('')} aria-label="Clear search">
            <X size={16} />
          </button>
        )}
      </div>

      {search && shown.length === 0 && (
        <p className="muted small" style={{ margin: 0 }}>No items match "{search}".</p>
      )}

      {PLACES.map((spot) => {
        const group = shown.filter((item) => placeOf(item) === spot);
        if (group.length === 0) return null;
        return (
          <section key={spot} className="card">
            <div style={styles.groupTop}>
              <h2 style={{ margin: 0 }}>{spot}</h2>
              <span className="muted small">{group.length}</span>
            </div>
            {group.map((item) => (
              <div
                key={item.id}
                className="row item-row"
                onClick={() => setMenuItem(item)}
                style={{ cursor: 'pointer', animation: leaving === item.id ? 'fadeOut 0.25s ease forwards' : 'none' }}
              >
                <FoodIcon name={item.name} />
                <div className="grow">
                  <span>{item.name}</span>
                  <div style={styles.barTrack}>
                    <div
                      style={{
                        ...styles.bar,
                        width: `${Math.max(5, Math.min(100, (item.days / 14) * 100))}%`,
                        background: freshColor(item.days),
                      }}
                    />
                  </div>
                </div>
                <DaysBadge days={item.days} />
              </div>
            ))}
          </section>
        );
      })}

      <button className="btn dark" onClick={() => setOpen(true)}>
        <Plus size={20} /> Add items
      </button>

      {menuItem && (
        <div style={styles.overlay} onClick={closeMenu}>
          <div className="card" style={styles.popup} onClick={(e) => e.stopPropagation()}>
            <div style={styles.top}>
              <h2 style={{ margin: 0 }}>{menuItem.name}</h2>
              <button style={styles.close} onClick={closeMenu} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <button className="btn dark" onClick={usedFromMenu}>
              <Check size={18} /> Used it
            </button>
            <button className="btn" onClick={editFromMenu}>
              <Pencil size={18} /> Edit item
            </button>
            <button className="btn" onClick={cookFromMenu}>
              <ChefHat size={18} /> Cook with this
            </button>
            <button className="btn" onClick={listFromMenu} disabled={addedToList}>
              <ShoppingCart size={18} /> {addedToList ? 'Added to shopping list ✓' : 'Add to shopping list'}
            </button>
            <button className="btn" style={styles.delete} onClick={deleteFromMenu}>
              <Trash2 size={18} /> Delete item
            </button>
          </div>
        </div>
      )}

      {toast && <div style={styles.toast}>{toast}</div>}

      {open && (
        <div style={styles.overlay} onClick={close}>
          <div className="card" style={styles.popup} onClick={(e) => e.stopPropagation()}>
            <div style={styles.top}>
              <h2 style={{ margin: 0 }}>{editing ? 'Edit item' : 'Add an item'}</h2>
              <button style={styles.close} onClick={close} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {editing ? null : stream ? (
              <>
                <div style={styles.cameraBox}>
                  <video ref={videoRef} autoPlay playsInline muted style={styles.video} />
                </div>
                <div style={styles.cameraRow}>
                  <button style={styles.cameraText} onClick={stopCamera}>Cancel</button>
                  <button style={styles.shutter} onClick={snap} aria-label="Take picture" />
                  <label style={styles.cameraText}>
                    <Image size={20} />
                    Upload
                    <input type="file" accept="image/*" hidden onChange={fromPhoto} />
                  </label>
                </div>
              </>
            ) : (
              <div style={styles.options}>
                <button style={styles.option} onClick={openCamera}>
                  <Camera size={24} />
                  Photo
                </button>
                <label style={styles.option}>
                  <ScanBarcode size={24} />
                  Barcode
                  <input type="file" accept="image/*" capture="environment" hidden onChange={fromBarcode} />
                </label>
              </div>
            )}

            <input ref={fileRef} type="file" accept="image/*" hidden onChange={fromPhoto} />

            <p className="muted small" style={{ margin: 0, textAlign: 'center' }}>
              {busy || (stream ? 'Point the camera at one item' : editing ? '' : 'or type it in')}
            </p>

            <input placeholder="Item name" value={name} onChange={(e) => setName(e.target.value)} />

            <select value={place} onChange={(e) => setPlace(e.target.value)}>
              <option>Fridge</option>
              <option>Freezer</option>
              <option>Pantry</option>
              <option>Counter</option>
            </select>

            <div style={styles.dateBox}>
              <span style={{ color: date ? 'inherit' : '#999' }}>
                {date ? niceDate(date) : 'Expiration date'}
              </span>
              <CalendarDays size={18} color="#478a5c" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                onClick={(e) => e.target.showPicker?.()}
                style={styles.dateInput}
                aria-label="Expiration date"
              />
            </div>

            <button className="btn dark" onClick={save} disabled={!name || !date || busy}>
              {editing ? 'Save changes' : 'Add to pantry'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '0 14px',
    border: '1px solid #ddd',
    borderRadius: 12,
    background: '#fff',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    background: 'none',
    padding: '12px 0',
    fontSize: 15,
    fontFamily: 'inherit',
  },
  delete: { color: '#c0392b', borderColor: '#c0392b' },
  groupTop: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' },
  barTrack: { height: 5, marginTop: 6, borderRadius: 3, background: '#eee', overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 3, transition: 'width 0.3s ease' },
  toast: {
    position: 'fixed',
    bottom: 90,
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '12px 18px',
    borderRadius: 14,
    background: '#1f2a24',
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
    animation: 'pop 0.35s ease',
    zIndex: 200,
    whiteSpace: 'nowrap',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    zIndex: 100,
    animation: 'fadeIn 0.2s ease',
  },
  popup: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90vh',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    padding: 20,
    borderRadius: '20px 20px 0 0',
    animation: 'slideUp 0.25s ease-out',
  },
  top: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  close: { border: 'none', background: 'none', cursor: 'pointer', padding: 4 },
  options: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  option: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    padding: 14,
    border: '1px solid #ddd',
    borderRadius: 12,
    background: '#fff',
    fontSize: 16,
    fontWeight: 600,
    fontFamily: 'inherit',
    color: '#478a5c',
    cursor: 'pointer',
  },
  cameraBox: {
    position: 'relative',
    height: 220,
    borderRadius: 12,
    overflow: 'hidden',
    background: '#1f2a24',
  },
  video: { width: '100%', height: '100%', objectFit: 'cover' },
  cameraRow: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'center',
  },
  cameraText: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    justifySelf: 'center',
    border: 'none',
    background: 'none',
    fontSize: 12,
    fontWeight: 600,
    fontFamily: 'inherit',
    color: '#478a5c',
    cursor: 'pointer',
  },
  shutter: {
    width: 60,
    height: 60,
    borderRadius: '50%',
    background: '#fff',
    border: '5px solid #478a5c',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    cursor: 'pointer',
  },
  dateBox: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 14px',
    border: '1px solid #ddd',
    borderRadius: 12,
    background: '#fff',
    fontSize: 15,
    cursor: 'pointer',
  },
  dateInput: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    opacity: 0,
    cursor: 'pointer',
  },
};