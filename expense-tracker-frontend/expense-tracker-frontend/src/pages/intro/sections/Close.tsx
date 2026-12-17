// Generated from docs/design/kosh-intro.html, then wired up by hand. Sample figures only.
import { Link } from 'react-router-dom';

export default function Close({ cta, ctaLabel }: { cta: string; ctaLabel: string }) {
  return (
    <section className="tx" aria-labelledby="end" style={{ position: "relative", marginTop: "12px", borderRadius: "36px", padding: "clamp(80px, 9vw, 128px) clamp(16px, 3.5vw, 48px) 40px", background: "linear-gradient(0deg, rgba(13,2,5,0) 60%, #0d0205 100%), radial-gradient(90% 90% at 72% 40%, #33091a 0%, #290712 55%, #1d050c 100%), #1d050c" }}>
      <h2 id="end" className="d" style={{ margin: "0", fontSize: "clamp(64px, 9vw, 140px)", fontWeight: "700", lineHeight: ".88" }}>
        Spend with
        <br />
        <span className="it">
          intent.
        </span>
      </h2>
      <div style={{ marginTop: "36px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px" }}>
        <Link to={cta} className="cap press wbtn" style={{ minHeight: "54px", padding: "0 30px", border: "0", background: "#f7f7f5", color: "#2a0811", font: "inherit", fontSize: "15px", fontWeight: "600", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>{ctaLabel === "Get started" ? "Start for free" : ctaLabel}</Link>
        <p style={{ margin: "0", fontSize: "13px", color: "rgba(255,255,255,.65)" }}>
          © 2026 Kosh · Made in Bengaluru
        </p>
      </div>
    </section>
  );
}
