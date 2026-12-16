"use client";

import { useState } from "react";
import confetti from "canvas-confetti";
import {
  BUILDER_CLASSES, EXPERIENCE, TEAM_STATUS, SKILLS, SHIRT_SIZES, HEARD_FROM, EVENT,
} from "@/lib/event";

type Form = {
  name: string; email: string; org: string;
  builderClass: string; experience: string; teamStatus: string; teamName: string; skills: string[];
  shirt: string; dietary: string; idea: string; heardFrom: string; agree: boolean;
  website: string; // honeypot
};

const EMPTY: Form = {
  name: "", email: "", org: "",
  builderClass: "", experience: "", teamStatus: "", teamName: "", skills: [],
  shirt: "", dietary: "", idea: "", heardFrom: "", agree: false,
  website: "",
};

const STEPS = ["Who dis?", "Build style", "Final boss"];
const LOADING_LINES = ["Compiling vibes…", "Warming up the GPUs…", "Ordering pizza…", "Pushing to prod…"];

export default function SignupForm() {
  const [f, setF] = useState<Form>(EMPTY);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingLine, setLoadingLine] = useState(LOADING_LINES[0]);
  const [done, setDone] = useState<{ builderNo: number } | null>(null);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const toggleSkill = (s: string) =>
    set("skills", f.skills.includes(s) ? f.skills.filter((x) => x !== s) : [...f.skills, s]);

  function check(s: number) {
    if (s === 0) {
      if (!f.name.trim()) return "We need something to call you!";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return "That email looks a bit sus 🤨";
    }
    if (s === 1) {
      if (!f.builderClass) return "Pick your builder class — no wrong answers.";
      if (!f.experience) return "How many buildathons have you survived?";
      if (!f.teamStatus) return "Tell us about your team situation.";
    }
    if (s === 2 && !f.agree) return "Please agree to be excellent to each other.";
    return "";
  }

  function next() {
    const e = check(step);
    setError(e);
    if (!e) setStep((s) => s + 1);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 2) return next();
    const err = check(2);
    setError(err);
    if (err) return;

    setBusy(true);
    let i = 0;
    const id = setInterval(() => setLoadingLine(LOADING_LINES[++i % LOADING_LINES.length]), 900);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something broke. Try again?");
      setDone({ builderNo: data.builderNo });
      celebrate();
    } catch (er) {
      setError(er instanceof Error ? er.message : "Something broke. Try again?");
    } finally {
      clearInterval(id);
      setBusy(false);
    }
  }

  if (done) {
    const cls = BUILDER_CLASSES.find((c) => c.id === f.builderClass);
    return (
      <div className="card success">
        <p className="success-kicker">YOU&apos;RE IN 🎉</p>
        <div className="ticket">
          <div className="ticket-top">
            <span>{EVENT.host.toUpperCase()} · {EVENT.name}</span>
            <span>{EVENT.dateLabel}</span>
          </div>
          <div className="ticket-body">
            <div className="ticket-emoji">{cls?.emoji}</div>
            <div>
              <p className="ticket-no">BUILDER #{String(done.builderNo).padStart(3, "0")}</p>
              <p className="ticket-name">{f.name}</p>
              <p className="ticket-class">{cls?.title}</p>
            </div>
          </div>
          <div className="ticket-stub">ADMIT ONE BUILDER · NO REFUNDS ON SLEEP</div>
        </div>
        <p className="success-copy">
          Screenshot your pass and flex it. We&apos;ll email <b>{f.email}</b> with the details closer to kickoff.
        </p>
        <button type="button" className="btn ghost" onClick={celebrate}>More confetti 🎊</button>
      </div>
    );
  }

  return (
    <form className="card" onSubmit={submit} noValidate>
      <div className="card-head">
        <h2>Claim your spot</h2>
        <span className="step-count">{step + 1}/3</span>
      </div>

      <div className="progress" aria-hidden>
        {STEPS.map((s, i) => (
          <div key={s} className={`seg ${i <= step ? "on" : ""}`}>
            <span>{s}</span>
          </div>
        ))}
      </div>

      {/* Honeypot — hidden from humans */}
      <input
        className="hp" tabIndex={-1} autoComplete="off" aria-hidden
        value={f.website} onChange={(e) => set("website", e.target.value)} name="website"
      />

      {step === 0 && (
        <div className="step">
          <label className="field">
            <span>Full name *</span>
            <input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Ada Lovelace" autoComplete="name" />
          </label>
          <label className="field">
            <span>Email *</span>
            <input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="ada@compiles.dev" autoComplete="email" />
          </label>
          <label className="field">
            <span>School / company</span>
            <input value={f.org} onChange={(e) => set("org", e.target.value)} placeholder="Where you build by day" />
          </label>
        </div>
      )}

      {step === 1 && (
        <div className="step">
          <p className="label">Choose your builder class *</p>
          <div className="classes">
            {BUILDER_CLASSES.map((c) => (
              <button
                type="button" key={c.id}
                className={`class-card ${f.builderClass === c.id ? "picked" : ""}`}
                onClick={() => set("builderClass", c.id)}
                aria-pressed={f.builderClass === c.id}
              >
                <span className="class-emoji">{c.emoji}</span>
                <b>{c.title}</b>
                <small>{c.blurb}</small>
              </button>
            ))}
          </div>

          <p className="label">Buildathon experience *</p>
          <div className="pills">
            {EXPERIENCE.map((x) => (
              <button type="button" key={x.id} className={`pill ${f.experience === x.label ? "on" : ""}`}
                onClick={() => set("experience", x.label)}>{x.label}</button>
            ))}
          </div>

          <p className="label">Team situation *</p>
          <div className="pills">
            {TEAM_STATUS.map((x) => (
              <button type="button" key={x.id} className={`pill ${f.teamStatus === x.label ? "on" : ""}`}
                onClick={() => set("teamStatus", x.label)}>{x.label}</button>
            ))}
          </div>
          {f.teamStatus === "Got a crew" && (
            <label className="field">
              <span>Team name</span>
              <input value={f.teamName} onChange={(e) => set("teamName", e.target.value)} placeholder="Ctrl+Alt+Elite" />
            </label>
          )}

          <p className="label">Superpowers <em>(pick any)</em></p>
          <div className="pills small">
            {SKILLS.map((s) => (
              <button type="button" key={s} className={`pill ${f.skills.includes(s) ? "on" : ""}`}
                onClick={() => toggleSkill(s)}>{s}</button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="step">
          <p className="label">T-shirt size</p>
          <div className="pills">
            {SHIRT_SIZES.map((s) => (
              <button type="button" key={s} className={`pill sq ${f.shirt === s ? "on" : ""}`}
                onClick={() => set("shirt", s)}>{s}</button>
            ))}
          </div>

          <label className="field">
            <span>Dietary needs</span>
            <input value={f.dietary} onChange={(e) => set("dietary", e.target.value)} placeholder="Vegetarian, halal, allergies…" />
          </label>

          <label className="field">
            <span>Got an idea already? Pitch it in one line</span>
            <textarea rows={3} maxLength={600} value={f.idea} onChange={(e) => set("idea", e.target.value)}
              placeholder="Uber, but for houseplants that need watering" />
          </label>

          <label className="field">
            <span>How did you hear about us?</span>
            <select value={f.heardFrom} onChange={(e) => set("heardFrom", e.target.value)}>
              <option value="">Select one</option>
              {HEARD_FROM.map((h) => <option key={h}>{h}</option>)}
            </select>
          </label>

          <label className="agree">
            <input type="checkbox" checked={f.agree} onChange={(e) => set("agree", e.target.checked)} />
            <span>I agree to the code of conduct and promise to be excellent to fellow builders. *</span>
          </label>
        </div>
      )}

      {error && <p className="error" role="alert">⚠️ {error}</p>}

      <div className="actions">
        {step > 0 && (
          <button type="button" className="btn ghost" onClick={() => { setError(""); setStep((s) => s - 1); }} disabled={busy}>
            ← Back
          </button>
        )}
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? loadingLine : step < 2 ? "Next →" : "Lock me in 🔒"}
        </button>
      </div>
    </form>
  );
}

function celebrate() {
  const colors = ["#FFD23F", "#3B5BFF", "#FF5C39", "#2BD9A0", "#111111"];
  confetti({ particleCount: 140, spread: 80, origin: { y: 0.65 }, colors });
  setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 60, origin: { x: 0 }, colors }), 250);
  setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 60, origin: { x: 1 }, colors }), 400);
}
