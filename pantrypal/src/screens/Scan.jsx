import { useState, useEffect, useRef } from 'react';
import { Image, X, RotateCcw } from 'lucide-react';
import { Header } from '../components.jsx';
import { readReceipt } from '../ai.js';
import { BrowserMultiFormatReader } from '@zxing/browser';

export default function Scan({ back, go }) {
  const [photo, setPhoto] = useState(null);
  const [mode, setMode] = useState('receipt');
  const isReceipt = mode === 'receipt';
  const [reading, setReading] = useState(false);

  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const fileRef = useRef(null);

  const usePhoto = async () => {
    setReading(true);
    const items = await readReceipt(photo);
    setReading(false);
    go('review', { items });
  };

  const useBarcodePhoto = async () => {
    try {
      const reader = new BrowserMultiFormatReader();
      const result = await reader.decodeFromImageUrl(photo);
      await lookUpBarcode(result.getText());
    } catch (err) {
      console.log(err);
      alert("We couldn't find a barcode in that photo. Try again closer up.");
    }
  };

  async function lookUpBarcode(code) {
    setReading(true);
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands`);
      const data = await res.json();
      const name = data.product?.product_name;
      if (!name) alert("We couldn't find this product. You can type the name on the next screen.");
      go('review', { items: [{ name: name || 'Unknown item', place: 'Fridge', days: 7 }] });
    } catch (err) {
      console.log(err);
      alert("Couldn't look up that barcode. Check your internet and try again.");
    }
    setReading(false);
  }

  useEffect(() => {
    startCamera();
  }, []);

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo);
    };
  }, [photo]);


  useEffect(() => {
    if (stream && videoRef.current) videoRef.current.srcObject = stream;
  }, [stream]);


  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, [stream]);

  async function startCamera() {
    if (!navigator.mediaDevices) return;
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      setStream(s);
    } catch {

    }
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
    canvas.toBlob((blob) => {
      setPhoto(URL.createObjectURL(blob));
      setStream(null);
    }, 'image/jpeg');
  }

  function retake() {
    setPhoto(null);
    startCamera();
  }

  function pickPhoto(e) {
    const file = e.target.files[0];
    if (file) {
      setPhoto(URL.createObjectURL(file));
      setStream(null);
    }
    e.target.value = '';
  }

  function changeMode(newMode) {
    setMode(newMode);
    if (photo) retake();
  }

  return (
    <>
      <Header title={isReceipt ? 'Scan a receipt' : 'Scan a barcode'} onBack={back} />

      <div style={styles.tabs}>
        <button style={styles.tab(isReceipt)} onClick={() => changeMode('receipt')}>Receipt</button>
        <button style={styles.tab(!isReceipt)} onClick={() => changeMode('barcode')}>Barcode (1 item)</button>
      </div>

      <div className="camera" style={styles.box}>
        {photo ? (
          <>
            <img src={photo} alt="Your scan" style={styles.fill} />
            <button style={styles.remove} onClick={retake} aria-label="Remove photo">
              <X size={18} />
            </button>
          </>
        ) : (
          <>
            {stream && <video ref={videoRef} autoPlay playsInline muted style={styles.fill} />}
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
          <button
            className="btn dark"
            onClick={isReceipt ? useReceiptPhoto : useBarcodePhoto}
            disabled={reading}
          >
            {reading ? 'Reading…' : 'Use this photo'}
          </button>
        </div>
      ) : (
        <>
          <div style={styles.shutterRow}>
            <button style={styles.shutter} onClick={takePicture} aria-label="Take picture" />
          </div>

          <label className="btn">
            <Image size={20} />
            Upload from camera roll
            <input type="file" accept="image/*" hidden onChange={pickPhoto} />
          </label>
        </>
      )}

      <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={pickPhoto} />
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
  box: {
    position: 'relative',
    overflow: 'hidden',
    background: '#1f2a24',
  },
  fill: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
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
  receiptFrame: {
    position: 'relative',
    width: '55%',
    height: '70%',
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
    display: 'flex',
    justifyContent: 'center',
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
  row: {
    display: 'flex',
    gap: 10,
  },
};