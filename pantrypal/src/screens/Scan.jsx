import { useState, useEffect, useRef } from 'react';
import { Image, X, RotateCcw, ChevronLeft, Camera, Loader2 } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { readReceipt, readItem } from '../ai.js';

export default function Scan({ back, go }) {
  const [photo, setPhoto] = useState(null);
  const [mode, setMode] = useState('receipt');
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const fileRef = useRef(null);
  const isReceipt = mode === 'receipt';

  useEffect(() => {
    startCamera();
  }, []);

  useEffect(() => {
    if (stream && videoRef.current) videoRef.current.srcObject = stream;
  }, [stream]);

  async function startCamera() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(s);
    } catch {
    }
  }

  function stopCamera() {
    if (stream) stream.getTracks().forEach((track) => track.stop());
    setStream(null);
  }

  function takePicture() {
    if (!stream) {
      fileRef.current.click();
      return;
    }
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => setPhoto(URL.createObjectURL(blob)), 'image/jpeg');
    stopCamera();
  }

  function pickPhoto(e) {
    const file = e.target.files[0];
    if (file) {
      setPhoto(URL.createObjectURL(file));
      setError('');
      stopCamera();
    }
    e.target.value = '';
  }

  function retake() {
    setPhoto(null);
    setError('');
    startCamera();
  }

  async function usePhoto() {
    setReading(true);
    setError('');
    try {
      if (isReceipt) {
        const items = await readReceipt(photo);
        go('review', { items });
      } else {
        let barcodeName = null;
        try {
          const result = await new BrowserMultiFormatReader().decodeFromImageUrl(photo);
          const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${result.getText()}.json`);
          const data = await res.json();
          barcodeName = data.product?.product_name;
        } catch {}

        try {
          const item = await readItem(photo, barcodeName);
          go('review', { items: [item] });
        } catch {
          if (!barcodeName) throw new Error('Nothing found');
          go('review', { items: [{ name: barcodeName, place: 'Fridge', days: 7 }] });
        }
      }
    } catch (err) {
      console.log(err);
      setError("We couldn't read that. Try a clearer, well-lit photo.");
    }
    setReading(false);
  }

  return (
    <>
      <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>

      <header className="header">
        <button className="icon-btn" onClick={back} aria-label="Back">
          <ChevronLeft size={22} />
        </button>
        <h1 className="grow">{isReceipt ? 'Scan a receipt' : 'Scan a barcode'}</h1>
      </header>

      <div className="segmented">
        <button className={isReceipt ? 'on' : ''} onClick={() => setMode('receipt')}>Receipt</button>
        <button className={!isReceipt ? 'on' : ''} onClick={() => setMode('barcode')}>Barcode</button>
      </div>

      <div style={{ ...styles.box, height: isReceipt ? 430 : 280 }}>
        {photo ? (
          <>
            <img src={photo} alt="Your scan" style={styles.fill} />
            {!reading && (
              <button style={styles.remove} onClick={retake} aria-label="Remove photo">
                <X size={18} />
              </button>
            )}
            {reading && (
              <div style={styles.readingOverlay}>
                <Loader2 size={28} style={{ animation: 'spin 1s linear infinite' }} />
                <span>{isReceipt ? 'Reading your receipt…' : 'Looking up this item…'}</span>
              </div>
            )}
          </>
        ) : (
          <>
            {stream ? (
              <video ref={videoRef} autoPlay playsInline muted style={{ ...styles.fill, transform: 'scaleX(-1)' }} />
            ) : (
              <div style={styles.noCamera}>
                <Camera size={30} />
                <span>Camera not available. Upload a photo instead.</span>
              </div>
            )}
            <span style={styles.modeChip}>{isReceipt ? 'Receipt' : 'Barcode'}</span>
            <div style={isReceipt ? styles.receiptFrame : styles.barcodeFrame}>
              <span style={{ ...styles.corner, top: 0, left: 0, borderTop: styles.line, borderLeft: styles.line, borderTopLeftRadius: 12 }} />
              <span style={{ ...styles.corner, top: 0, right: 0, borderTop: styles.line, borderRight: styles.line, borderTopRightRadius: 12 }} />
              <span style={{ ...styles.corner, bottom: 0, left: 0, borderBottom: styles.line, borderLeft: styles.line, borderBottomLeftRadius: 12 }} />
              <span style={{ ...styles.corner, bottom: 0, right: 0, borderBottom: styles.line, borderRight: styles.line, borderBottomRightRadius: 12 }} />
            </div>
          </>
        )}
      </div>

      {error ? (
        <p className="small center" style={styles.error}>{error}</p>
      ) : (
        <p className="muted small center">
          {photo
            ? 'Make sure everything is clear, then continue.'
            : isReceipt
              ? 'Fit the whole receipt inside the corners.'
              : 'Line up the barcode inside the corners.'}
        </p>
      )}

      {photo ? (
        <div className="two-up">
          <button className="btn" onClick={retake} disabled={reading}>
            <RotateCcw size={18} /> Retake
          </button>
          <button className="btn dark" onClick={usePhoto} disabled={reading}>
            {reading ? 'Reading…' : 'Use this photo'}
          </button>
        </div>
      ) : (
        <div style={styles.shutterRow}>
          <label style={styles.side}>
            <span style={styles.sideIcon}><Image size={20} /></span>
            Upload
            <input type="file" accept="image/*" hidden onChange={pickPhoto} />
          </label>
          <button style={styles.shutter} onClick={takePicture} aria-label="Take picture">
            <span style={styles.shutterInner} />
          </button>
          <div style={styles.side} />
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={pickPhoto} />
    </>
  );
}

const styles = {
  box: {
    position: 'relative',
    overflow: 'hidden',
    flexShrink: 0,
    borderRadius: 22,
    clipPath: 'inset(0 round 22px)',
    background: '#17201b',
    display: 'grid',
    placeItems: 'center',
    transition: 'height 0.25s ease',
  },
  fill: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' },
  noCamera: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 10,
    maxWidth: 200,
    textAlign: 'center',
    fontSize: 13,
    color: '#9fb0a5',
  },
  modeChip: {
    position: 'absolute',
    top: 14,
    left: 14,
    padding: '5px 10px',
    borderRadius: 999,
    background: 'rgba(0, 0, 0, 0.45)',
    backdropFilter: 'blur(6px)',
    color: '#fff',
    fontSize: 12,
    fontWeight: 600,
  },
  receiptFrame: { position: 'relative', width: '62%', height: '80%' },
  barcodeFrame: { position: 'relative', width: '80%', height: 110 },
  corner: { position: 'absolute', width: 28, height: 28 },
  line: '3px solid #fff',
  remove: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: '50%',
    display: 'grid',
    placeItems: 'center',
    background: 'rgba(0, 0, 0, 0.5)',
    color: '#fff',
  },
  readingOverlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    background: 'rgba(23, 32, 27, 0.65)',
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
  },
  error: {
    background: 'var(--red-soft)',
    color: 'var(--red)',
    padding: '10px 12px',
    borderRadius: 12,
  },
  shutterRow: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'center',
    marginTop: 4,
  },
  side: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    justifySelf: 'center',
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--muted)',
    cursor: 'pointer',
  },
  sideIcon: {
    width: 46,
    height: 46,
    borderRadius: '50%',
    background: 'var(--card)',
    border: '1px solid var(--line)',
    display: 'grid',
    placeItems: 'center',
    color: 'var(--ink)',
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: '50%',
    border: '3px solid #2a8c5a',
    background: 'transparent',
    display: 'grid',
    placeItems: 'center',
    padding: 0,
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: '50%',
    background: '#2a8c5a',
  },
};