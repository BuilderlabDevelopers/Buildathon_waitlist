"use client";

import { useEffect, useRef } from "react";

// Fixed page background: big blurred logo, the blueprint grid on top of it,
// and a glow + brighter grid lines that follow the mouse.
export default function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", `${e.clientX}px`);
        el.style.setProperty("--my", `${e.clientY}px`);
        el.style.setProperty("--spot", "1");
      });
    };
    const leave = () => el.style.setProperty("--spot", "0");

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="backdrop" ref={ref} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="bg-logo" src="/logo.png" alt="" />
      <div className="bg-spot" />
      <div className="bg-grid" />
      <div className="bg-grid-glow" />
    </div>
  );
}
