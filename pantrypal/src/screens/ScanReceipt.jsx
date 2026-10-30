import { useState } from "react";

export default function ScanReceipt({ back }) {
  const [mode, setMode] = useState("receipt");
  const [flashOn, setFlashOn] = useState(false);

  const isReceipt = mode === "receipt";

  const handleCapture = () => {
    alert(isReceipt ? "Got it! Reading your receipt…" : "Got it! Looking up that item…");
  };

  return (
    <div className="scan">
      <style>{`
        .scan {
          height: 100%;
          display: flex;
          flex-direction: column;
          color: #1d1d1b;
        }

        .scan header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 24px 20px 16px;
        }

        .scan .back {
          width: 36px;
          height: 36px;
          border: 1px solid #e2e2dc;
          border-radius: 10px;
          background: #fff;
          font-size: 16px;
          cursor: pointer;
        }

        .scan h1 {
          font-size: 20px;
          font-weight: 700;
        }

        .scan .tabs {
          display: flex;
          margin: 0 20px;
          padding: 4px;
          background: #fff;
          border: 1px solid #e2e2dc;
          border-radius: 12px;
        }

        .scan .tabs button {
          flex: 1;
          padding: 9px;
          border: none;
          border-radius: 9px;
          background: none;
          color: #7a7a74;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .scan .tabs button.active {
          background: #478a5c;
          color: #fff;
        }

        .scan .body {
          flex: 1;
          padding: 16px 20px;
          display: flex;
          flex-direction: column;
        }

        .scan .camera {
          flex: 1;
          min-height: 320px;
          background: #2f3a33;
          border-radius: 18px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #b9c4bc;
          font-size: 12px;
        }

        .scan .receipt-guide {
          width: 55%;
          height: 70%;
          background: #fff;
          border: 2px dashed #478a5c;
          border-radius: 6px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .scan .receipt-guide span {
          height: 4px;
          background: #e2e2dc;
          border-radius: 2px;
        }

        .scan .receipt-guide span:nth-child(odd) {
          width: 70%;
        }

        .scan .barcode-guide {
          width: 70%;
          height: 110px;
          border: 2px dashed #478a5c;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 3px;
          padding: 16px;
        }

        .scan .barcode-guide span {
          width: 3px;
          height: 100%;
          background: #b9c4bc;
        }

        .scan .barcode-guide span:nth-child(3n) {
          width: 6px;
        }

        .scan .hint {
          text-align: center;
          font-size: 13px;
          color: #7a7a74;
          margin: 14px 24px;
        }

        .scan .controls {
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          margin-bottom: 16px;
        }

        .scan .flash {
          position: absolute;
          left: 12px;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid #e2e2dc;
          background: #fff;
          color: #7a7a74;
          font-size: 11px;
          cursor: pointer;
        }

        .scan .flash.on {
          background: #fdecc8;
          color: #a8701b;
          border-color: #f3d79a;
        }

        .scan .shutter {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 4px solid #478a5c;
          background: #f6f5f0;
          padding: 5px;
          cursor: pointer;
        }

        .scan .shutter::after {
          content: "";
          display: block;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: #478a5c;
        }

        .scan .upload {
          width: 100%;
          padding: 14px;
          border: 1px solid #e2e2dc;
          border-radius: 14px;
          background: #fff;
          color: #478a5c;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }
      `}</style>

      <header>
        <button className="back" aria-label="Go back" onClick={back}>←</button>
        <h1>Scan a receipt</h1>
      </header>

      <div className="tabs">
        <button className={isReceipt ? "active" : ""} onClick={() => setMode("receipt")}>
          Receipt
        </button>
        <button className={!isReceipt ? "active" : ""} onClick={() => setMode("barcode")}>
          Barcode (1 item)
        </button>
      </div>

      <div className="body">
        <div className="camera">
          <p>[camera view]</p>
          {isReceipt ? (
            <div className="receipt-guide">
              {Array.from({ length: 8 }).map((_, i) => <span key={i} />)}
            </div>
          ) : (
            <div className="barcode-guide">
              {Array.from({ length: 18 }).map((_, i) => <span key={i} />)}
            </div>
          )}
        </div>

        <p className="hint">
          {isReceipt
            ? "Fit the whole receipt in the frame. Flat and well-lit works best."
            : "Line up the barcode inside the box."}
        </p>

        <div className="controls">
          <button className={`flash ${flashOn ? "on" : ""}`} onClick={() => setFlashOn(!flashOn)}>
            flash
          </button>
          <button className="shutter" aria-label="Take photo" onClick={handleCapture} />
        </div>

        <button className="upload">Upload from camera roll</button>
      </div>
    </div>
  );
}
