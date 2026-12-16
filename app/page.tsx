import { EVENT } from "@/lib/event";
import Backdrop from "./components/Backdrop";
import Countdown from "./components/Countdown";
import SignupForm from "./components/SignupForm";

export default function Home() {
  const tape = `${EVENT.name} ✦ HOSTED BY ${EVENT.host.toUpperCase()} ✦ SHIP SOMETHING WEIRD ✦ NO IDEA TOO SILLY ✦ `;

  return (
    <>
    <Backdrop />
    <main>
      <div className="tape" aria-hidden>
        <div className="tape-track">
          <span>{tape.repeat(4)}</span>
          <span>{tape.repeat(4)}</span>
        </div>
      </div>

      <div className="wrap">
        <section className="hero">
          <p className="kicker">
            {EVENT.host} presents
          </p>

          <h1 className="title">
            <span className="title-line">BUILD</span>
            <span className="title-line outline">-A-</span>
            <span className="title-line">THON</span>
          </h1>

          <p className="tagline">{EVENT.tagline}</p>

          <div className="meta">
            <span className="chip">📅 {EVENT.dateLabel}</span>
            <span className="chip">📍 {EVENT.location}</span>
          </div>

          <div className="stats">
            {EVENT.stats.map((s, i) => (
              <div className={`sticker s${i}`} key={s.small}>
                <b>{s.big}</b>
                <span>{s.small}</span>
              </div>
            ))}
          </div>

          <Countdown
            target={EVENT.registrationOpensAt}
            label="until registration opens"
            liveText="🟢 REGISTRATION IS OPEN — CLAIM YOUR SPOT"
          />
        </section>

        <section className="form-col">
          <SignupForm />
        </section>
      </div>

      <footer className="foot">
        Made with too much caffeine by {EVENT.host} · Questions? Slide into our DMs.
      </footer>
    </main>
    </>
  );
}
