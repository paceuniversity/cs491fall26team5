import { useState, useEffect } from 'react';
import { Camera, Image, X } from 'lucide-react';
import { Header } from '../components.jsx';
import { readReceipt } from '../ai.js';

export default function Scan({ back, go }) {
  const [photo, setPhoto] = useState(null);
  const [mode, setMode] = useState('receipt');
  const isReceipt = mode === 'receipt';
  const [reading, setReading] = useState(false)

const usePhoto = async () => {
  setReading(true)
  
  const items = await readReceipt(photo)
  
  setReading(false)
  go('review', { items })
}

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo);
    };
  }, [photo]);

  function pickPhoto(e) {
    const file = e.target.files[0];
    if (file) setPhoto(URL.createObjectURL(file));
    e.target.value = '';
  }

  function changeMode(newMode) {
    setMode(newMode);
    setPhoto(null);
  }

  return (
    <>
      <Header title={isReceipt ? 'Scan a receipt' : 'Scan a barcode'} onBack={back} />

      <div style={styles.tabs}>
        <button style={styles.tab(isReceipt)} onClick={() => changeMode('receipt')}>Receipt</button>
        <button style={styles.tab(!isReceipt)} onClick={() => changeMode('barcode')}>Barcode (1 item)</button>
      </div>

      <div className="camera" style={{ position: 'relative' }} >
        {photo ? (
            <>
          <img src={photo} alt="Your scan" style={styles.photo} />
          <button style={styles.remove} onClick={() => setPhoto(null)} aria-label="Remove photo">
              <X size={18} />
            </button>
          </>
        ) : (
          <div style={isReceipt ? styles.receipt : styles.barcode} />
        )}
      </div>

      <p className="muted small center">
        {isReceipt
          ? 'Fit the whole receipt in the frame. Flat and well-lit works best.'
          : 'Line up the barcode inside the frame.'}
      </p>

      <label className="btn dark">
        <Camera size={20} />
        {photo ? 'Retake photo' : 'Take photo'}
        <input type="file" accept="image/*" capture="environment" hidden onChange={pickPhoto} />
      </label>

      {!photo && (
        <label className="btn">
          <Image size={20} />
          Upload from camera roll
          <input type="file" accept="image/*" hidden onChange={pickPhoto} />
        </label>
      )}

      {photo && isReceipt && (
        <button className="btn" onClick={usePhoto} disabled={reading}>
          {reading ? 'Reading your receipt…' : 'Use this photo'}
        </button>
      )}
    </>
  );
}

const styles = {
    tabs: {
        display: 'flex',
        padding: 4,
        marginBottom: 12,
        background: '#fff',
        borderRadius: 12,
      },
  tab: (active) => ({
    flex: 1,
    padding: 9,
    border: 'none',
    borderRadius: 9,
    fontWeight: 600,
    background: active ? '#478a5c' : 'transparent',
    color: active ? '#fff' : '#7a7a74',
  }),
  photo: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  remove: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 6,
    border: 'none',
    borderRadius: '50%',
    background: 'rgba(0, 0, 0, 0.5)',
    color: '#fff',
  },
  receipt: {
    width: '55%',
    height: '70%',
    background: '#fff',
    border: '2px dashed #478a5c',
    borderRadius: 6,
  },

  barcode: {
    width: '70%',
    height: 100,
    border: '2px dashed #478a5c',
    borderRadius: 10,
  },
};