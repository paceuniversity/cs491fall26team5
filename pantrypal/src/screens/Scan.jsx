import { useState, useEffect, useRef } from 'react';
import { Image, X, RotateCcw } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Header } from '../components.jsx';
import { readReceipt, readItem } from '../ai.js';

export default function Scan({ back, go }) {
  const [photo, setPhoto] = useState(null);
  const [mode, setMode] = useState('receipt');
  const [reading, setReading] = useState(false);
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
      stopCamera();
    }
    e.target.value = '';
  }

  function retake() {
    setPhoto(null);
    startCamera();
  }

  async function usePhoto() {
    setReading(true);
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
      alert("We couldn't read that. Try a clearer photo.");
    }
    setReading(false);
  }

  return (
    <>
      <Header title={isReceipt ? 'Scan a receipt' : 'Scan a barcode'} onBack={back} />

      <div style={styles.tabs}>
        <button style={styles.tab(isReceipt)} onClick={() => setMode('receipt')}>Receipt</button>
        <button style={styles.tab(!isReceipt)} onClick={() => setMode('barcode')}>Barcode (1 item)</button>
      </div>

      <div
        className="camera"
        style={{
          ...styles.box,
          ...(isReceipt && { height: 400, maxHeight: 'none', aspectRatio: 'auto', flexShrink: 0 }),
        }}
      >
        {photo ? (
          <>
            <img src={photo} alt="Your scan" style={styles.fill} />
            <button style={styles.remove} onClick={retake} aria-label="Remove photo">
              <X size={18} />
            </button>
          </>
        ) : (
          <>
            {stream && <video ref={videoRef} autoPlay playsInline muted style={{ ...styles.fill, transform: 'scaleX(-1)' }} />}
            <div style={isReceipt ? styles.receiptFrame : styles.barcodeFrame} />
          </>
        )}
      </div>

      <p className="muted small center">
        {isReceipt
          ? 'Fit the whole receipt in the frame. Flat and well-lit works best.'
          : 'Line up the barcode inside the frame.'}
      </p>

      {photo ? (
        <div style={styles.row}>
          <button className="btn" onClick={retake}>
            <RotateCcw size={18} /> Retake
          </button>
          <button className="btn dark" onClick={usePhoto} disabled={reading}>
            {reading ? 'Reading…' : 'Use this photo'}
          </button>
        </div>
      ) : (
        <>
          <div style={styles.shutterRow}>
            <label style={styles.upload}>
              <Image size={22} />
              Upload
              <input type="file" accept="image/*" hidden onChange={pickPhoto} />
            </label>
            <button style={styles.shutter} onClick={takePicture} aria-label="Take picture" />
            <div />
          </div>
        </>
      )}

      <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={pickPhoto} />
    </>
  );
}

const styles = {
  tabs: { display: 'flex', padding: 4, marginBottom: 12, background: '#fff', borderRadius: 12 },
  tab: (active) => ({
    flex: 1,
    padding: 9,
    border: 'none',
    borderRadius: 9,
    fontWeight: 600,
    background: active ? '#478a5c' : 'transparent',
    color: active ? '#fff' : '#7a7a74',
  }),
  box: { position: 'relative', overflow: 'hidden', background: '#1f2a24' },
  fill: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' },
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
  receiptFrame: {
    position: 'relative',
    width: '60%',
    height: '85%',
    border: '2px dashed rgba(255, 255, 255, 0.8)',
    borderRadius: 6,
  },
  barcodeFrame: {
    position: 'relative',
    width: '70%',
    height: 100,
    border: '2px dashed rgba(255, 255, 255, 0.8)',
    borderRadius: 10,
  },
  shutterRow: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'center',
    margin: '8px 0',
  },
  shutter: {
    width: 70,
    height: 70,
    borderRadius: '50%',
    background: '#fff',
    border: '5px solid #478a5c',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    cursor: 'pointer',
  },
  row: { display: 'flex', gap: 10 },
  upload: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    justifySelf: 'center',
    fontSize: 12,
    fontWeight: 600,
    color: '#478a5c',
    cursor: 'pointer',
  },
};