// Generated from docs/design/kosh-intro.html, then wired up by hand. Sample figures only.

export default function PayWays() {
  return (
    <section aria-label="Ways to add money" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px", padding: "36px clamp(16px, 3.5vw, 48px)" }}>
      <p style={{ margin: "0", maxWidth: "220px", fontSize: "13px", lineHeight: "1.5", color: "rgba(255,255,255,.7)" }}>
        Works with the way you already pay
      </p>
      <ul style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexWrap: "wrap", gap: "clamp(20px, 4vw, 56px)" }} className="d">
        <li style={{ fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em", color: "rgba(255,255,255,.85)" }}>
          UPI
        </li>
        <li style={{ fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em", color: "rgba(255,255,255,.85)" }}>
          Cards
        </li>
        <li style={{ fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em", color: "rgba(255,255,255,.85)" }}>
          Net banking
        </li>
        <li style={{ fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em", color: "rgba(255,255,255,.85)" }}>
          Cash
        </li>
        <li style={{ fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em", color: "rgba(255,255,255,.85)" }}>
          CSV import
        </li>
      </ul>
    </section>
  );
}
