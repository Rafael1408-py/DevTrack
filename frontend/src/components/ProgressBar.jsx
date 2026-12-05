import { useEffect, useState } from "react";

/** Barra segmentada que "enche" ao aparecer. */
export default function ProgressBar({ value, label }) {
  const safe = Math.max(0, Math.min(100, value));
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(safe));
    return () => cancelAnimationFrame(frame);
  }, [safe]);

  return (
    <div className="progress" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="progress-fill" style={{ width: `${shown}%` }} />
    </div>
  );
}
