import { useState, useEffect } from 'react';
import { Camera, Image } from 'lucide-react';
import { Header } from '../components.jsx';

export default function Scan({ back }) {
  const [photo, setPhoto] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhoto(URL.createObjectURL(file));
    e.target.value = '';
  };

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo);
    };
  }, [photo]);

  return (
    <>
      <Header title="Scan a receipt" onBack={back} />

      <div className="camera">
        {photo ? (
          <img
            src={photo}
            alt="Receipt"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        ) : (
          <div
            style={{
              width: '55%',
              height: '70%',
              background: '#fff',
              border: '2px dashed #478a5c',
              borderRadius: 6,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
            }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                style={{
                  height: 4,
                  width: i % 2 === 0 ? '70%' : '100%',
                  background: '#e2e2dc',
                  borderRadius: 2,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <p className="muted small center">
        Fit the whole receipt in the frame. Flat and well-lit works best.
      </p>

      <label className="btn dark">
        <Camera size={20} />
        {photo ? 'Retake photo' : 'Take photo'}
        <input type="file" accept="image/*" capture="environment" hidden onChange={handleFileChange} />
      </label>

      {!photo && (
        <label className="btn">
          <Image size={20} />
          Upload from camera roll
          <input type="file" accept="image/*" hidden onChange={handleFileChange} />
        </label>
      )}
    </>
  );
}