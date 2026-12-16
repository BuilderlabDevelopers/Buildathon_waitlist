"use client";

import { useEffect, useState } from "react";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hrs: Math.floor((s % 86400) / 3600),
    min: Math.floor((s % 3600) / 60),
    sec: s % 60,
  };
}

type Props = { target: string; label: string; liveText: string };

export default function Countdown({ target, label, liveText }: Props) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const t = new Date(target).getTime();
    const tick = () => setLeft(t - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (left === null) return <div className="countdown placeholder" />;
  if (left <= 0) return <div className="countdown live">{liveText}</div>;

  const p = parts(left);
  return (
    <div className="countdown" aria-label={`Time ${label}`}>
      <div className="cd-cells">
        {Object.entries(p).map(([k, v]) => (
          <div className="cd-cell" key={k}>
            <b>{String(v).padStart(2, "0")}</b>
            <span>{k}</span>
          </div>
        ))}
      </div>
      <p className="cd-label">{label}</p>
    </div>
  );
}
