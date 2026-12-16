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

export default function Countdown({ target }: { target: string }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const t = new Date(target).getTime();
    const tick = () => setLeft(t - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (left === null) return <div className="countdown placeholder" />;
  if (left <= 0) return <div className="countdown live">🔴 WE ARE LIVE — GO BUILD</div>;

  const p = parts(left);
  return (
    <div className="countdown" aria-label="Time until kickoff">
      {Object.entries(p).map(([k, v]) => (
        <div className="cd-cell" key={k}>
          <b>{String(v).padStart(2, "0")}</b>
          <span>{k}</span>
        </div>
      ))}
      <p className="cd-label">until kickoff</p>
    </div>
  );
}
