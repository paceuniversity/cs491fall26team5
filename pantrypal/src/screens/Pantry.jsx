import { useState, useEffect, useRef } from 'react';
import { Plus, X, Trash2, Pencil, ScanBarcode, Camera, CalendarDays, Image, Search, ChefHat, ShoppingCart, Check } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Header, FoodIcon, DaysBadge } from '../components.jsx';
import { readItem } from '../ai.js';

function dateIn(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function daysUntil(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(date + 'T00:00') - today) / 86400000);
}

function niceDate(date) {
  return new Date(date + 'T00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

function monthShort(date) {
  return new Date(date + 'T00:00').toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
}

function dayNumber(date) {
  return new Date(date + 'T00:00').getDate();
}

function daysLeftText(date) {
  const days = daysUntil(date);
  if (days < 0) return `Expired ${-days} ${days === -1 ? 'day' : 'days'} ago`;
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  return `Expires in ${days} days`;
}

const QUICK_DATES = [
  { label: '3 days', days: 3 },
  { label: '1 week', days: 7 },
  { label: '2 weeks', days: 14 },
  { label: '1 month', days: 30 },
];

const LEVELS = [
  { id: 'full', label: 'Full' },
  { id: 'half', label: 'Half' },
  { id: 'low', label: 'Low' },
];

const PLACES = ['Fridge', 'Freezer', 'Pantry', 'Counter'];

function placeOf(item) {
  return PLACES.includes(item.place) ? item.place : 'Pantry';
}

function expiredText(days) {
  if (days === -1) return 'Expired yesterday';
  return `Expired ${-days} days ago`;
}

function freshColor(days) {
  if (days <= 1) return 'var(--red)';
  if (days <= 3) return 'var(--amber)';
  return 'var(--green)';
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
  const [query, setQuery] = useState(params.search || '');
  const [focused, setFocused] = useState(false);
  const [leaving, setLeaving] = useState(null);
  const [toast, setToast] = useState('');

  const shown = items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  const matches = search
    ? items.filter((item) => item.name.toLowerCase().includes(search.toLowerCase())).slice(0, 5)
    : [];

  function clearSearch() {
    setSearch('');
    setQuery('');
  }
  const expired = shown.filter((item) => item.days < 0);
  const fresh = shown.filter((item) => item.days >= 0);

  useEffect(() => {
    if (stream && videoRef.current) videoRef.current.srcObject = stream;
  }, [stream]);

  useEffect(() => {
    const item = items.find((i) => i.id === params.edit);
    if (item) openEdit(item);
  }, []);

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
    setDate(item.expires || dateIn(item.days));
    setOpen(true);
  }

  function save() {
    const days = daysUntil(date);
    if (editing) {
      updateItem(editing, { name, place, days, expires: date });
    } else {
      addItems([{ name, place, days, expires: date }]);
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

  function toss(item) {
    setLeaving(item.id);
    setTimeout(() => {
      removeItem(item.id);
      setLeaving(null);
      showToast(`Removed ${item.name}`);
    }, 250);
  }

  function usedFromMenu() {
    const id = menuItem.id;
    setLeaving(id);
    closeMenu();
    setTimeout(() => {
      markUsed(id);
      setLeaving(null);
      showToast('Saved from going bad');
    }, 250);
  }

  function cookFromMenu() {
    const item = menuItem;
    closeMenu();
    go('recipes', { item: item.name });
  }

  function listFromMenu() {
    addToList(menuItem.name, '', 'mine');
    closeMenu();
    showToast('Added to your shopping list');
  }

  function setLevel(level) {
    updateItem(menuItem.id, { level });
    setMenuItem({ ...menuItem, level });
    if (level === 'low') showToast(`${menuItem.name} added to Running low`);
  }

  function closeMenu() {
    setMenuItem(null);
  }

  function showToast(text) {
    setToast(text);
    setTimeout(() => setToast(''), 2500);
  }

  return (
    <div className="pantry">
      <Header title="My pantry" subtitle={`${items.length} items`} />

      <div style={styles.searchBox}>
        <form onSubmit={(e) => { e.preventDefault(); setQuery(search); e.target.querySelector('input').blur(); }}>
          <Search size={14} style={styles.searchIcon} />
          <input
            placeholder="Search your pantry…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (!e.target.value) setQuery('');
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{ ...styles.searchInput, paddingRight: search ? 40 : 14 }}
          />
        </form>
        {search && (
          <button style={styles.clearSearch} onClick={clearSearch} aria-label="Clear search">
            <X size={16} />
          </button>
        )}

        {search && focused && (
          <div style={styles.dropdown}>
            {matches.length === 0 && (
              <p className="muted small" style={styles.dropdownEmpty}>No items match "{search}"</p>
            )}
            {matches.map((item) => (
              <button
                key={item.id}
                style={styles.matchOption}
                onMouseDown={() => { setMenuItem(item); clearSearch(); }}
              >
                <span style={{ flex: 1 }}>{item.name}</span>
                <DaysBadge days={item.days} />
              </button>
            ))}
          </div>
        )}
      </div>

      {query && shown.length === 0 && (
        <p className="muted small" style={{ margin: 0 }}>No items match "{query}".</p>
      )}

      <div className="pantry-grid">
      {expired.length > 0 && (
        <section className="card span-all" style={styles.expiredCard}>
          <div style={styles.groupTop}>
            <h2 style={{ margin: 0, color: 'var(--red)' }}>Expired</h2>
            <span className="small" style={{ color: 'var(--red)' }}>{expired.length}</span>
          </div>
          {expired.map((item) => (
            <div
              key={item.id}
              className="row"
              style={{ padding: '4px 0', animation: leaving === item.id ? 'fadeOut 0.25s ease forwards' : 'none' }}
            >
              <FoodIcon name={item.name} />
              <div className="grow" onClick={() => setMenuItem(item)} style={{ cursor: 'pointer' }}>
                <p>{item.name}</p>
                <p className="small" style={{ color: 'var(--red)' }}>{expiredText(item.days)}</p>
              </div>
              <button style={styles.tossBtn} onClick={() => toss(item)}>Toss</button>
            </div>
          ))}
        </section>
      )}

      {PLACES.map((spot) => {
        const group = fresh.filter((item) => placeOf(item) === spot);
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
                  {item.level === 'half' && (
                    <span style={{ ...styles.levelTag, background: 'var(--yellow-soft)', color: 'var(--yellow)' }}>Half left</span>
                  )}
                  {item.level === 'low' && (
                    <span style={{ ...styles.levelTag, background: 'var(--amber-soft)', color: 'var(--amber)' }}>Low</span>
                  )}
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
      </div>

      <button className="btn dark" onClick={() => setOpen(true)}>
        <Plus size={20} /> Add items
      </button>

      {menuItem && (
        <div style={styles.overlay} onClick={closeMenu}>
          <div className="card" style={styles.popup} onClick={(e) => e.stopPropagation()}>
            <div style={styles.top}>
              <div className="row" style={{ width: 'auto', flex: 1 }}>
                <FoodIcon name={menuItem.name} />
                <div className="grow">
                  <h2 style={{ margin: 0 }}>{menuItem.name}</h2>
                  <p className="muted small">{menuItem.place || 'Pantry'}</p>
                </div>
              </div>
              <button style={styles.close} onClick={closeMenu} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div style={styles.levelBlock}>
              <span style={styles.levelLabel}>How much is left?</span>
              <div className="segmented">
                {LEVELS.map((l) => (
                  <button
                    key={l.id}
                    className={(menuItem.level || 'full') === l.id ? 'on' : ''}
                    onClick={() => setLevel(l.id)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.actions}>
              <button style={styles.action} onClick={cookFromMenu}>
                <ChefHat size={20} /> Cook
              </button>
              <button style={styles.action} onClick={listFromMenu}>
                <ShoppingCart size={20} /> Add to list
              </button>
              <button style={styles.action} onClick={editFromMenu}>
                <Pencil size={20} /> Edit
              </button>
              <button style={{ ...styles.action, color: 'var(--red)' }} onClick={deleteFromMenu}>
                <Trash2 size={20} /> Delete
              </button>
            </div>

            <button className="btn dark" onClick={usedFromMenu}>
              <Check size={18} /> Used it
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

            <div style={styles.field}>
              <span style={styles.fieldLabel}>Item name</span>
              <input placeholder="e.g. Greek yogurt" value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div style={styles.field}>
              <span style={styles.fieldLabel}>Stored in</span>
              <div className="segmented">
                {PLACES.map((spot) => (
                  <button
                    key={spot}
                    type="button"
                    className={place === spot ? 'on' : ''}
                    onClick={() => setPlace(spot)}
                  >
                    {spot}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.field}>
              <span style={styles.fieldLabel}>Expiration date</span>
              <div style={styles.dateBox}>
                <div style={styles.calendarTile}>
                  <span style={styles.calendarMonth}>{date ? monthShort(date) : '—'}</span>
                  <span style={styles.calendarDay}>{date ? dayNumber(date) : <CalendarDays size={18} />}</span>
                </div>
                <div className="grow">
                  <p style={{ fontWeight: 600, color: date ? 'var(--ink)' : '#a3ada6' }}>
                    {date ? niceDate(date) : 'Choose a date'}
                  </p>
                  <p className="small" style={{ color: !date ? 'var(--muted)' : daysLeftText(date).startsWith('Expired') ? 'var(--red)' : 'var(--green)', fontWeight: 500 }}>
                    {date ? daysLeftText(date) : 'Tap to pick from the calendar'}
                  </p>
                </div>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  onClick={(e) => e.target.showPicker?.()}
                  style={styles.dateInput}
                  aria-label="Expiration date"
                />
              </div>
              <div style={styles.quickRow}>
                {QUICK_DATES.map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    style={date === dateIn(q.days) ? { ...styles.quick, ...styles.quickOn } : styles.quick}
                    onClick={() => setDate(dateIn(q.days))}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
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
  actions: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 },
  action: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    padding: '12px 4px',
    border: 'none',
    borderRadius: 14,
    background: 'var(--chip)',
    color: 'var(--ink)',
    fontSize: 12,
    fontWeight: 600,
    fontFamily: 'inherit',
    cursor: 'pointer',
  },
  searchBox: { position: 'relative' },
  searchInput: { padding: '7px 14px 7px 34px', border: 'none', borderRadius: 999, background: 'var(--chip)', fontSize: 13 },
  searchIcon: {
    position: 'absolute',
    left: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#8a918c',
    pointerEvents: 'none',
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 6px)',
    left: 0,
    right: 0,
    background: 'var(--card)',
    border: '1px solid var(--line)',
    borderRadius: 12,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
    overflow: 'hidden',
    zIndex: 50,
  },
  matchOption: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    padding: '10px 14px',
    border: 'none',
    borderBottom: '1px solid var(--line)',
    background: 'var(--card)',
    color: 'var(--ink)',
    fontSize: 15,
    fontFamily: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
  },
  dropdownEmpty: { margin: 0, padding: '10px 14px' },
  clearSearch: {
    position: 'absolute',
    right: 6,
    top: '50%',
    transform: 'translateY(-50%)',
    width: 24,
    height: 24,
    borderRadius: '50%',
    display: 'grid',
    placeItems: 'center',
    color: 'var(--muted)',
  },
  delete: { color: '#c0392b', borderColor: '#c0392b' },
  levelBlock: { display: 'flex', flexDirection: 'column', gap: 8, padding: '4px 0 6px' },
  levelLabel: { fontSize: 13, fontWeight: 600, color: 'var(--muted)' },
  levelTag: {
    marginLeft: 8,
    padding: '2px 8px',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 700,
    verticalAlign: 'middle',
  },
  expiredCard: { background: 'var(--red-soft)', border: 'none', boxShadow: 'none' },
  tossBtn: {
    padding: '6px 14px',
    borderRadius: 999,
    border: '1.5px solid var(--red)',
    color: 'var(--red)',
    fontSize: 13,
    fontWeight: 600,
    flexShrink: 0,
  },
  groupTop: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' },
  barTrack: { height: 5, marginTop: 6, borderRadius: 3, background: 'var(--line)', overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 3, transition: 'width 0.3s ease' },
  toast: {
    position: 'absolute',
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
    position: 'absolute',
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
    border: '1px solid var(--line)',
    borderRadius: 12,
    background: 'var(--card)',
    fontSize: 16,
    fontWeight: 600,
    fontFamily: 'inherit',
    color: '#2a8c5a',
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
    color: '#2a8c5a',
    cursor: 'pointer',
  },
  shutter: {
    width: 60,
    height: 60,
    borderRadius: '50%',
    background: '#fff',
    border: '5px solid #2a8c5a',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    cursor: 'pointer',
  },
  field: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 },
  fieldLabel: { fontSize: 13, fontWeight: 600, color: 'var(--ink)' },
  dateBox: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 14px 10px 10px',
    border: '1.5px solid var(--line)',
    borderRadius: 14,
    background: 'var(--card)',
    fontSize: 15,
    cursor: 'pointer',
  },
  calendarTile: {
    width: 48,
    height: 50,
    borderRadius: 10,
    overflow: 'hidden',
    border: '1px solid var(--line)',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    background: 'var(--card)',
  },
  calendarMonth: {
    background: '#2a8c5a',
    color: '#fff',
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '0.08em',
    textAlign: 'center',
    padding: '3px 0',
  },
  calendarDay: {
    flex: 1,
    display: 'grid',
    placeItems: 'center',
    fontSize: 19,
    fontWeight: 800,
    color: 'var(--ink)',
  },
  quickRow: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  quick: {
    padding: '6px 12px',
    borderRadius: 999,
    border: '1.5px solid var(--line)',
    background: 'var(--card)',
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--muted)',
  },
  quickOn: { borderColor: '#2a8c5a', background: 'var(--green-soft)', color: '#2a8c5a' },
  dateInput: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    opacity: 0,
    cursor: 'pointer',
  },
};