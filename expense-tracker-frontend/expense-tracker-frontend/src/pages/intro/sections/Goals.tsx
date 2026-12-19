// Generated from docs/design/kosh-intro.html, then wired up by hand. Sample figures only.
import { Link } from 'react-router-dom';

export default function Goals({ cta }: { cta: string }) {
  return (
    <section id="plan" className="tx" aria-labelledby="gl" style={{ position: "relative", overflow: "hidden", marginTop: "12px", borderRadius: "36px", padding: "clamp(56px, 7vw, 96px) clamp(16px, 3.5vw, 48px)", background: "radial-gradient(90% 90% at 15% 0%, #330a18 0%, #22060e 55%, #150309 100%), #150309" }}>
      <div className="gglow" aria-hidden="true" />
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "40px", alignItems: "flex-end" }}>
        <h2 id="gl" className="d" style={{ margin: "0", fontSize: "clamp(48px, 6vw, 84px)", fontWeight: "700", lineHeight: ".92" }}>
          Plan for what
          <br />
          <span className="it">
            comes next.
          </span>
        </h2>
        <p style={{ margin: "0", maxWidth: "340px", lineHeight: "1.6", color: "rgba(255,255,255,.82)" }}>
          Set a goal and Kosh tells you each week if you're on pace, and what to change if you're not.
        </p>
      </div>
      <div style={{ marginTop: "56px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: "16px", alignItems: "stretch" }}>
        <div className="gl gup" style={{ "--x": "-140px", "--y": "110px", "--r": "-5deg", "--i": "0", borderRadius: "30px", padding: "26px 28px 20px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "12px" }}>
            <div>
              <p style={{ margin: "0", fontSize: "13px", color: "rgba(255,255,255,.7)" }}>
                Saved across 3 goals
              </p>
              <p className="d" style={{ margin: "6px 0 0", fontSize: "48px", fontWeight: "700", lineHeight: "1" }}>
                ₹1,48,600
              </p>
            </div>
            <div style={{ display: "flex", gap: "14px", fontSize: "12px", color: "rgba(255,255,255,.7)" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <i style={{ width: "14px", height: "3px", borderRadius: "2px", background: "#f3b6c4" }} />
                Saved
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <i style={{ width: "14px", height: "0", borderTop: "2px dashed #e9d6a8" }} />
                Forecast
              </span>
            </div>
          </div>
          <svg viewBox="0 0 600 248" role="img" aria-label="Savings across your goals, sample data: ₹1,48,600 saved by December, on course for ₹2,20,000 by June" style={{ display: "block", width: "100%", height: "auto", marginTop: "18px", fontFamily: "inherit" }}>
            <defs>
              <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f3b6c4" stopOpacity=".38" />
                <stop offset="1" stopColor="#f3b6c4" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="gProj" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#e9d6a8" stopOpacity=".14" />
                <stop offset="1" stopColor="#e9d6a8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line x1="44" x2="560" y1="174.8" y2="174.8" stroke="rgba(255,255,255,.07)" />
            <text x="34" y="178.8" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
              ₹60k
            </text>
            <line x1="44" x2="560" y1="129.5" y2="129.5" stroke="rgba(255,255,255,.07)" />
            <text x="34" y="133.5" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
              ₹120k
            </text>
            <line x1="44" x2="560" y1="84.3" y2="84.3" stroke="rgba(255,255,255,.07)" />
            <text x="34" y="88.3" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
              ₹180k
            </text>
            <line x1="44" x2="560" y1="39.1" y2="39.1" stroke="rgba(255,255,255,.07)" />
            <text x="34" y="43.1" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
              ₹240k
            </text>
            <path className="count" d="M278.5 108.0 C286.4 105.9 309.8 99.4 325.5 95.6 C341.1 91.8 356.7 88.5 372.4 85.1 C388.0 81.7 403.6 78.3 419.3 75.3 C434.9 72.2 450.5 69.5 466.2 67.0 C481.8 64.5 497.5 62.3 513.1 60.2 C528.7 58.0 552.2 55.2 560.0 54.2 L560.0 220 L278.5 220 Z" fill="url(#gProj)" />
            <path className="count" d="M44.0 189.8 C51.8 187.6 75.3 180.7 90.9 176.3 C106.5 171.9 122.2 168.5 137.8 163.5 C153.5 158.4 169.1 151.9 184.7 146.1 C200.4 140.3 216.0 135.1 231.6 128.8 C247.3 122.4 270.7 111.4 278.5 108.0 L278.5 220 L44.0 220 Z" fill="url(#gArea)" />
            <path className="draw" d="M278.5 108.0 C286.4 105.9 309.8 99.4 325.5 95.6 C341.1 91.8 356.7 88.5 372.4 85.1 C388.0 81.7 403.6 78.3 419.3 75.3 C434.9 72.2 450.5 69.5 466.2 67.0 C481.8 64.5 497.5 62.3 513.1 60.2 C528.7 58.0 552.2 55.2 560.0 54.2" fill="none" stroke="#e9d6a8" strokeWidth="2" strokeDasharray="5 6" opacity=".85" />
            <path className="draw" d="M44.0 189.8 C51.8 187.6 75.3 180.7 90.9 176.3 C106.5 171.9 122.2 168.5 137.8 163.5 C153.5 158.4 169.1 151.9 184.7 146.1 C200.4 140.3 216.0 135.1 231.6 128.8 C247.3 122.4 270.7 111.4 278.5 108.0" fill="none" stroke="#f3b6c4" strokeWidth="3" strokeLinecap="round" />
            <line x1="278.5" x2="278.5" y1="24" y2="220" stroke="rgba(255,255,255,.22)" />
            <g className="ms" style={{ "--i": "0" }}>
              <circle cx="466.2" cy="67.0" r="4.5" fill="#1a050b" stroke="#e9d6a8" strokeWidth="2" />
              <rect x="439.2" y="79.0" width="54" height="20" rx="10" fill="#3a1a14" stroke="rgba(233,214,168,.55)" />
              <text x="466.2" y="93.0" textAnchor="middle" fontSize="10" fontWeight="600" fill="#f1e2bb">
                Laptop
              </text>
            </g>
            <g className="ms" style={{ "--i": "1" }}>
              <circle cx="513.1" cy="60.2" r="4.5" fill="#1a050b" stroke="#e9d6a8" strokeWidth="2" />
              <rect x="486.1" y="26.2" width="54" height="20" rx="10" fill="#3a1a14" stroke="rgba(233,214,168,.55)" />
              <text x="513.1" y="40.2" textAnchor="middle" fontSize="10" fontWeight="600" fill="#f1e2bb">
                Goa
              </text>
            </g>
            <g className="ms" style={{ "--i": "2" }}>
              <circle cx="560.0" cy="54.2" r="4.5" fill="#1a050b" stroke="#e9d6a8" strokeWidth="2" />
              <rect x="533.0" y="66.2" width="54" height="20" rx="10" fill="#3a1a14" stroke="rgba(233,214,168,.55)" />
              <text x="560.0" y="80.2" textAnchor="middle" fontSize="10" fontWeight="600" fill="#f1e2bb">
                Emergency
              </text>
            </g>
            <circle className="pulse" cx="278.5" cy="108.0" r="5" fill="#f3b6c4" opacity=".5" />
            <circle cx="278.5" cy="108.0" r="5" fill="#f3b6c4" stroke="#1a050b" strokeWidth="2" />
            <rect x="256.5" y="22" width="44" height="18" rx="9" fill="#ffffff" />
            <text x="278.5" y="35" textAnchor="middle" fontSize="10" fontWeight="600" fill="#2a0811">
              Today
            </text>
            <text x="44.0" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Jul
            </text>
            <text x="90.9" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Aug
            </text>
            <text x="137.8" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Sep
            </text>
            <text x="184.7" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Oct
            </text>
            <text x="231.6" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Nov
            </text>
            <text x="278.5" y="238" textAnchor="middle" fontSize="10" fill="#ffffff">
              Dec
            </text>
            <text x="325.5" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Jan
            </text>
            <text x="372.4" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Feb
            </text>
            <text x="419.3" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Mar
            </text>
            <text x="466.2" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Apr
            </text>
            <text x="513.1" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              May
            </text>
            <text x="560.0" y="238" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
              Jun
            </text>
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <ul style={{ margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
            <li className="gl gup" style={{ "--x": "140px", "--y": "60px", "--r": "7deg", "--i": "0", listStyle: "none", borderRadius: "24px", padding: "16px 18px", display: "flex", alignItems: "center", gap: "16px" }}>
              <svg viewBox="0 0 76 76" aria-hidden="true" style={{ width: "76px", height: "76px", flex: "none" }}>
                <circle cx="38" cy="38" r="30" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="7" />
                <circle className="ring" cx="38" cy="38" r="30" fill="none" stroke="#f3b6c4" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 38 38)" style={{ "--p": "0.690" }} />
                <text x="38" y="43" textAnchor="middle" fontSize="15" fontWeight="600" fill="#ffffff">
                  69%
                </text>
              </svg>
              <div style={{ minWidth: "0", flex: "1" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px" }}>
                  <p style={{ margin: "0", fontSize: "15px", fontWeight: "600" }}>
                    Laptop fund
                  </p>
                  <span style={{ padding: "4px 10px", borderRadius: "999px", background: "rgba(155,227,184,.14)", color: "#9be3b8", fontSize: "11px", fontWeight: "600", whiteSpace: "nowrap" }}>
                    On pace for April
                  </span>
                </div>
                <p style={{ margin: "6px 0 0" }}>
                  <span className="d" style={{ fontSize: "26px", fontWeight: "600" }}>
                    ₹62,400
                  </span>
                  {" "}
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,.6)" }}>
                    of ₹90,000
                  </span>
                </p>
              </div>
            </li>
            <li className="gl gup" style={{ "--x": "90px", "--y": "130px", "--r": "-6deg", "--i": "1", listStyle: "none", borderRadius: "24px", padding: "16px 18px", display: "flex", alignItems: "center", gap: "16px" }}>
              <svg viewBox="0 0 76 76" aria-hidden="true" style={{ width: "76px", height: "76px", flex: "none" }}>
                <circle cx="38" cy="38" r="30" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="7" />
                <circle className="ring" cx="38" cy="38" r="30" fill="none" stroke="#e9d6a8" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 38 38)" style={{ "--p": "0.420" }} />
                <text x="38" y="43" textAnchor="middle" fontSize="15" fontWeight="600" fill="#ffffff">
                  42%
                </text>
              </svg>
              <div style={{ minWidth: "0", flex: "1" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px" }}>
                  <p style={{ margin: "0", fontSize: "15px", fontWeight: "600" }}>
                    Goa trip
                  </p>
                  <span style={{ padding: "4px 10px", borderRadius: "999px", background: "rgba(246,208,138,.14)", color: "#f6d08a", fontSize: "11px", fontWeight: "600", whiteSpace: "nowrap" }}>
                    ₹1,500 behind, May
                  </span>
                </div>
                <p style={{ margin: "6px 0 0" }}>
                  <span className="d" style={{ fontSize: "26px", fontWeight: "600" }}>
                    ₹21,000
                  </span>
                  {" "}
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,.6)" }}>
                    of ₹50,000
                  </span>
                </p>
              </div>
            </li>
            <li className="gl gup" style={{ "--x": "150px", "--y": "100px", "--r": "5deg", "--i": "2", listStyle: "none", borderRadius: "24px", padding: "16px 18px", display: "flex", alignItems: "center", gap: "16px" }}>
              <svg viewBox="0 0 76 76" aria-hidden="true" style={{ width: "76px", height: "76px", flex: "none" }}>
                <circle cx="38" cy="38" r="30" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="7" />
                <circle className="ring" cx="38" cy="38" r="30" fill="none" stroke="#c9768b" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 38 38)" style={{ "--p": "0.810" }} />
                <text x="38" y="43" textAnchor="middle" fontSize="15" fontWeight="600" fill="#ffffff">
                  81%
                </text>
              </svg>
              <div style={{ minWidth: "0", flex: "1" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px" }}>
                  <p style={{ margin: "0", fontSize: "15px", fontWeight: "600" }}>
                    Emergency fund
                  </p>
                  <span style={{ padding: "4px 10px", borderRadius: "999px", background: "rgba(155,227,184,.14)", color: "#9be3b8", fontSize: "11px", fontWeight: "600", whiteSpace: "nowrap" }}>
                    Ahead, June
                  </span>
                </div>
                <p style={{ margin: "6px 0 0" }}>
                  <span className="d" style={{ fontSize: "26px", fontWeight: "600" }}>
                    ₹65,200
                  </span>
                  {" "}
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,.6)" }}>
                    of ₹80,000
                  </span>
                </p>
              </div>
            </li>
          </ul>
          <div className="gup nudge" style={{ "--x": "-60px", "--y": "150px", "--r": "-4deg", "--i": "3", borderRadius: "24px", padding: "18px 20px", display: "flex", gap: "14px", alignItems: "center" }}>
            <span className="av" aria-hidden="true" style={{ flex: "none" }} />
            <p style={{ margin: "0", flex: "1", fontSize: "14px", lineHeight: "1.5", color: "rgba(255,255,255,.88)" }}>
              <b style={{ fontWeight: "600", color: "#ffffff" }}>
                This week:
              </b>
              {" move ₹1,500 from eating out to the Goa trip and you're back on pace for May."}
            </p>
            <Link to={cta} className="cap press wbtn" style={{ flex: "none", minHeight: "40px", padding: "0 18px", border: "0", background: "#f7f7f5", color: "#2a0811", font: "inherit", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>Set a goal</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
