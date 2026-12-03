import { useState, useEffect, useRef } from 'react';
import { Plus, X, Trash2, ScanBarcode, Camera, CalendarDays, Image } from 'lucide-react';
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

export default function Pantry({ items, addItems, removeItems, params }) {
  const [open, setOpen] = useState(params.add || false);
  const [name, setName] = useState('');
  const [place, setPlace] = useState('Fridge');
  const [date, setDate] = useState('');
  const [busy, setBusy] = useState('');

  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const fileRef = useRef(null);

  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState([]);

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
  }

  function save() {
    const days = Math.ceil((new Date(date) - new Date()) / 86400000);
    addItems([{ name, place, days }]);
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

  function toggle(id) {
    if (selected.includes(id)) {
      setSelected(selected.filter((x) => x !== id));
    } else {
      setSelected([...selected, id]);
    }
  }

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

            {stream ? (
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
              {busy || (stream ? 'Point the camera at one item' : 'or type it in')}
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
    maxHeight: '90vh',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    padding: 20,
    borderRadius: '20px 20px 0 0',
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