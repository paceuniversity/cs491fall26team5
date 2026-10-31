import { useState, useEffect } from 'react';
import { Camera } from 'lucide-react';
import { Header } from '../components.jsx';

export default function Scan({ back }) {
  const [photo, setPhoto] = useState(null);

  const takePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return; 

    if (photo) {
      URL.revokeObjectURL(photo);
    }

    setPhoto(URL.createObjectURL(file));
  };

  useEffect(() => {
    return () => {
      if (photo) {
        URL.revokeObjectURL(photo);
      }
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
          <span>No photo yet</span>
        )}
      </div>
      <p className="muted small center">
        Fit the whole receipt in the frame. Flat and well-lit works best.
      </p>
      <label className="btn dark">
        <Camera size={20} />
        {photo ? 'Retake photo' : 'Take photo'}
        <input 
          type="file" 
          accept="image/*" 
          capture="environment" 
          hidden 
          onChange={takePhoto} 
        />
      </label>
    </>
  );
}
