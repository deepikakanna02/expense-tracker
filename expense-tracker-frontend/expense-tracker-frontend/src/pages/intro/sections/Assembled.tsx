// Generated from docs/design/kosh-intro.html, then wired up by hand. Sample figures only.

export default function Assembled() {
  return (
    <section id="month" className="tx" aria-labelledby="as" style={{ position: "relative", padding: "clamp(56px, 7vw, 96px) clamp(16px, 3.5vw, 48px)", background: "radial-gradient(60% 70% at 82% 30%, #270710 0%, rgba(13,2,5,0) 72%), radial-gradient(50% 60% at 10% 90%, #1f050c 0%, rgba(13,2,5,0) 70%)", color: "#ffffff" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", marginBottom: "48px" }}>
        <h2 id="as" className="d" style={{ margin: "0", fontSize: "clamp(48px, 6vw, 88px)", fontWeight: "700", lineHeight: ".92" }}>
          Your month,
          <br />
          <span className="it">
            assembled.
          </span>
        </h2>
        <p style={{ margin: "0", maxWidth: "340px", lineHeight: "1.6", color: "rgba(255,255,255,.72)" }}>
          Every payment lands in the right place. Scroll, and watch the picture put itself together.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
        <div className="asm a1" style={{ borderRadius: "28px", padding: "26px", background: "linear-gradient(160deg, #4a0f1f, #2a0811)", color: "#ffffff", minHeight: "260px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <p style={{ margin: "0", fontSize: "13px", color: "rgba(255,255,255,.75)" }}>
            Balance
          </p>
          <div className="count">
            <p className="d" style={{ margin: "0", fontSize: "56px", fontWeight: "700", lineHeight: "1" }}>
              ₹48,360
            </p>
            <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#f3b6c4" }}>
              Left for December
            </p>
          </div>
        </div>
        <div className="asm a2" style={{ borderRadius: "28px", padding: "26px", background: "linear-gradient(160deg, rgba(255,255,255,.07), rgba(255,255,255,.025))", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.09)", color: "#ffffff", minHeight: "260px", display: "flex", flexDirection: "column" }}>
          <p style={{ margin: "0", fontSize: "13px", color: "rgba(255,255,255,.72)" }}>
            Spent each month
          </p>
          <svg viewBox="0 0 300 178" role="img" aria-label="Spent each month: Jul ₹44.2k, Aug ₹49k, Sep ₹42.4k, Oct ₹52k, Nov ₹51.3k, Dec ₹36.1k so far" style={{ display: "block", width: "100%", height: "auto", marginTop: "auto", overflow: "visible" }}>
            <line x1="10" x2="290" y1="107.3" y2="107.3" stroke="rgba(255,255,255,.07)" />
            <line x1="10" x2="290" y1="64.7" y2="64.7" stroke="rgba(255,255,255,.07)" />
            <line x1="10" x2="290" y1="22.0" y2="22.0" stroke="rgba(255,255,255,.07)" />
            <rect className="bar" x="10.0" y="55.7" width="30" height="94.3" rx="7" fill="rgba(255,255,255,.18)" />
            <text x="25.0" y="48.7" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.6)">
              ₹44.2k
            </text>
            <text x="25.0" y="168" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,.55)">
              Jul
            </text>
            <rect className="bar" x="60.0" y="45.5" width="30" height="104.5" rx="7" fill="rgba(255,255,255,.18)" />
            <text x="75.0" y="38.5" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.6)">
              ₹49k
            </text>
            <text x="75.0" y="168" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,.55)">
              Aug
            </text>
            <rect className="bar" x="110.0" y="59.5" width="30" height="90.5" rx="7" fill="rgba(255,255,255,.18)" />
            <text x="125.0" y="52.5" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.6)">
              ₹42.4k
            </text>
            <text x="125.0" y="168" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,.55)">
              Sep
            </text>
            <rect className="bar" x="160.0" y="39.1" width="30" height="110.9" rx="7" fill="rgba(255,255,255,.18)" />
            <text x="175.0" y="32.1" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.6)">
              ₹52k
            </text>
            <text x="175.0" y="168" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,.55)">
              Oct
            </text>
            <rect className="bar" x="210.0" y="40.6" width="30" height="109.4" rx="7" fill="rgba(255,255,255,.18)" />
            <text x="225.0" y="33.6" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.6)">
              ₹51.3k
            </text>
            <text x="225.0" y="168" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,.55)">
              Nov
            </text>
            <rect className="bar" x="260.0" y="73.0" width="30" height="77.0" rx="7" fill="#f3b6c4" />
            <rect x="260.0" y="49.7" width="30" height="23.3" rx="7" fill="none" stroke="rgba(255,255,255,.35)" strokeDasharray="3 3" />
            <text x="275.0" y="42.7" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#ffffff">
              ₹36.1k
            </text>
            <text x="275.0" y="168" textAnchor="middle" fontSize="11" fill="#ffffff">
              Dec
            </text>
          </svg>
        </div>
        <div className="asm a3" style={{ borderRadius: "28px", padding: "26px", background: "linear-gradient(160deg, #6a1428, #3e0918)", color: "#ffffff", minHeight: "260px" }}>
          <p style={{ margin: "0 0 18px", fontSize: "13px", color: "rgba(255,255,255,.78)" }}>
            Where it went
          </p>
          <ul style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
            <li>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  Rent
                </span>
                <span>
                  ₹18,000
                </span>
              </div>
              <div style={{ marginTop: "6px", height: "6px", borderRadius: "3px", background: "rgba(255,255,255,.15)" }}>
                <div className="hbar" style={{ width: "100%", height: "100%", borderRadius: "3px", background: "#ffffff" }} />
              </div>
            </li>
            <li>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  Food
                </span>
                <span>
                  ₹9,840
                </span>
              </div>
              <div style={{ marginTop: "6px", height: "6px", borderRadius: "3px", background: "rgba(255,255,255,.15)" }}>
                <div className="hbar" style={{ width: "55%", height: "100%", borderRadius: "3px", background: "#ffffff" }} />
              </div>
            </li>
            <li>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  Shopping
                </span>
                <span>
                  ₹7,450
                </span>
              </div>
              <div style={{ marginTop: "6px", height: "6px", borderRadius: "3px", background: "rgba(255,255,255,.15)" }}>
                <div className="hbar" style={{ width: "41%", height: "100%", borderRadius: "3px", background: "#ffffff" }} />
              </div>
            </li>
            <li>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  Travel
                </span>
                <span>
                  ₹6,210
                </span>
              </div>
              <div style={{ marginTop: "6px", height: "6px", borderRadius: "3px", background: "rgba(255,255,255,.15)" }}>
                <div className="hbar" style={{ width: "35%", height: "100%", borderRadius: "3px", background: "#ffffff" }} />
              </div>
            </li>
          </ul>
        </div>
        <div className="asm a4" style={{ gridColumn: "span 2", borderRadius: "28px", padding: "26px", background: "linear-gradient(160deg, rgba(255,255,255,.07), rgba(255,255,255,.025))", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.09)", minHeight: "240px", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div>
              <p style={{ margin: "0", fontSize: "13px", color: "rgba(255,255,255,.72)" }}>
                Spent so far, December vs November
              </p>
              <p style={{ margin: "8px 0 0", display: "flex", gap: "14px", fontSize: "12px", color: "rgba(255,255,255,.65)" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <i style={{ width: "14px", height: "3px", borderRadius: "2px", background: "#f3b6c4" }} />
                  December
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <i style={{ width: "14px", borderTop: "2px dashed rgba(255,255,255,.5)" }} />
                  November
                </span>
              </p>
            </div>
            <p className="d" style={{ margin: "0", fontSize: "28px", fontWeight: "700" }}>
              ₹36,140
            </p>
          </div>
          <svg viewBox="0 0 640 190" role="img" aria-label="Spent so far: December ₹36,140 by the 17th, ₹2,240 less than November by the same day" style={{ display: "block", width: "100%", height: "auto", marginTop: "auto", overflow: "visible" }}>
            <defs>
              <linearGradient id="aDec" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f3b6c4" stopOpacity=".32" />
                <stop offset="1" stopColor="#f3b6c4" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line x1="46" x2="624" y1="107.3" y2="107.3" stroke="rgba(255,255,255,.07)" />
            <text x="38" y="111.3" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
              ₹20k
            </text>
            <line x1="46" x2="624" y1="56.6" y2="56.6" stroke="rgba(255,255,255,.07)" />
            <text x="38" y="60.6" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
              ₹40k
            </text>
            <line x1="46" x2="624" y1="158" y2="158" stroke="rgba(255,255,255,.14)" />
            <path d="M46.0 111.1 C49.2 110.4 58.8 108.4 65.3 107.1 C71.7 105.9 78.1 104.8 84.5 103.6 C91.0 102.5 97.4 101.5 103.8 100.4 C110.2 99.3 116.6 98.3 123.1 97.2 C129.5 96.2 135.9 95.1 142.3 94.0 C148.8 92.9 155.2 91.8 161.6 90.7 C168.0 89.6 174.4 88.5 180.9 87.4 C187.3 86.4 193.7 85.3 200.1 84.3 C206.6 83.3 213.0 82.3 219.4 81.4 C225.8 80.5 232.2 79.6 238.7 78.7 C245.1 77.8 251.5 76.9 257.9 75.9 C264.4 74.9 270.8 73.9 277.2 72.9 C283.6 71.8 290.0 70.7 296.5 69.6 C302.9 68.5 309.3 67.4 315.7 66.3 C322.2 65.3 328.6 64.2 335.0 63.3 C341.4 62.4 347.8 61.1 354.3 60.7 C360.7 60.3 367.1 61.3 373.5 61.0 C380.0 60.6 386.4 59.4 392.8 58.5 C399.2 57.6 405.6 56.6 412.1 55.6 C418.5 54.6 424.9 53.4 431.3 52.3 C437.8 51.2 444.2 50.1 450.6 49.1 C457.0 48.0 463.4 47.1 469.9 46.2 C476.3 45.3 482.7 44.6 489.1 43.9 C495.6 43.1 502.0 42.5 508.4 41.8 C514.8 41.1 521.2 40.3 527.7 39.5 C534.1 38.6 540.5 37.6 546.9 36.6 C553.4 35.6 559.8 34.4 566.2 33.2 C572.6 32.1 579.0 30.9 585.5 29.9 C591.9 28.8 601.5 27.5 604.7 27.0" fill="none" stroke="rgba(255,255,255,.38)" strokeWidth="2" strokeDasharray="4 6" />
            <path className="count" d="M46.0 109.9 C49.2 109.4 58.8 107.6 65.3 106.5 C71.7 105.5 78.1 104.5 84.5 103.5 C91.0 102.6 97.4 101.6 103.8 100.7 C110.2 99.8 116.6 98.9 123.1 98.0 C129.5 97.1 135.9 96.2 142.3 95.2 C148.8 94.3 155.2 93.3 161.6 92.4 C168.0 91.4 174.4 90.4 180.9 89.5 C187.3 88.6 193.7 87.6 200.1 86.8 C206.6 85.9 213.0 85.1 219.4 84.3 C225.8 83.5 232.2 82.7 238.7 82.0 C245.1 81.2 251.5 80.4 257.9 79.6 C264.4 78.8 270.8 77.9 277.2 77.0 C283.6 76.1 290.0 75.1 296.5 74.1 C302.9 73.1 309.3 72.1 315.7 71.2 C322.2 70.3 328.6 69.4 335.0 68.6 C341.4 67.8 351.1 66.7 354.3 66.4 L354.3 158 L46.0 158 Z" fill="url(#aDec)" />
            <path className="draw" d="M46.0 109.9 C49.2 109.4 58.8 107.6 65.3 106.5 C71.7 105.5 78.1 104.5 84.5 103.5 C91.0 102.6 97.4 101.6 103.8 100.7 C110.2 99.8 116.6 98.9 123.1 98.0 C129.5 97.1 135.9 96.2 142.3 95.2 C148.8 94.3 155.2 93.3 161.6 92.4 C168.0 91.4 174.4 90.4 180.9 89.5 C187.3 88.6 193.7 87.6 200.1 86.8 C206.6 85.9 213.0 85.1 219.4 84.3 C225.8 83.5 232.2 82.7 238.7 82.0 C245.1 81.2 251.5 80.4 257.9 79.6 C264.4 78.8 270.8 77.9 277.2 77.0 C283.6 76.1 290.0 75.1 296.5 74.1 C302.9 73.1 309.3 72.1 315.7 71.2 C322.2 70.3 328.6 69.4 335.0 68.6 C341.4 67.8 351.1 66.7 354.3 66.4" fill="none" stroke="#f3b6c4" strokeWidth="3" strokeLinecap="round" />
            <line x1="354.3" x2="354.3" y1="66.4" y2="158" stroke="rgba(255,255,255,.3)" strokeDasharray="2 3" />
            <circle cx="354.3" cy="66.4" r="5.5" fill="#f3b6c4" stroke="#2a0811" strokeWidth="2" />
            <rect x="366.3" y="36.4" width="118" height="22" rx="11" fill="#f3b6c4" />
            <text x="425.3" y="51.4" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#2a0811">
              ₹2,240 under Nov
            </text>
            <text x="46.0" y="176" textAnchor="middle" fontSize="10.5" fill="rgba(255,255,255,.5)">
              1 Dec
            </text>
            <text x="180.9" y="176" textAnchor="middle" fontSize="10.5" fill="rgba(255,255,255,.5)">
              8 Dec
            </text>
            <text x="315.7" y="176" textAnchor="middle" fontSize="10.5" fill="rgba(255,255,255,.5)">
              15 Dec
            </text>
            <text x="450.6" y="176" textAnchor="middle" fontSize="10.5" fill="rgba(255,255,255,.5)">
              22 Dec
            </text>
            <text x="585.5" y="176" textAnchor="middle" fontSize="10.5" fill="rgba(255,255,255,.5)">
              29 Dec
            </text>
            <text x="354.3" y="176" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#ffffff">
              Today
            </text>
          </svg>
        </div>
        <div className="asm a5" style={{ borderRadius: "28px", padding: "22px", background: "linear-gradient(160deg, #5a1024, #2e0612)", color: "#f7f7f5", minHeight: "240px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <p style={{ margin: "0", alignSelf: "flex-end", padding: "8px 12px", borderRadius: "14px 14px 4px 14px", background: "#7a1830", fontSize: "13px" }}>
            Am I on track?
          </p>
          <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.55", color: "rgba(255,255,255,.85)" }}>
            Yes. You're ₹2,240 ahead of November at this point, and rent is already paid.
          </p>
        </div>
      </div>
    </section>
  );
}
