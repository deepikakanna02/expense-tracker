// Generated from docs/design/kosh-intro.html, then wired up by hand. Sample figures only.
import { Link } from 'react-router-dom';

export default function Hero({ cta, ctaLabel }: { cta: string; ctaLabel: string }) {
  return (
    <section className="tx" aria-labelledby="h" style={{ position: "relative", overflow: "hidden", borderRadius: "36px", minHeight: "880px", padding: "20px clamp(16px, 3.5vw, 48px) 32px", boxSizing: "border-box", display: "flex", flexDirection: "column", background: "linear-gradient(180deg, rgba(13,2,5,0) 62%, #0d0205 100%), radial-gradient(90% 90% at 70% 30%, #33091a 0%, #290712 55%, #1d050c 100%), #1d050c" }}>
      <p aria-hidden="true" className="d" style={{ position: "absolute", left: "-0.04em", right: "0", bottom: "-0.2em", margin: "0", fontSize: "clamp(200px, 27vw, 400px)", fontWeight: "700", lineHeight: ".8", color: "rgba(255,255,255,.055)", whiteSpace: "nowrap", pointerEvents: "none" }}>
        KOSH
      </p>
      <header className="gl rf cap" style={{ position: "relative", zIndex: "2", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", padding: "8px 8px 8px 20px" }}>
        <Link to="/" className="d" style={{ textDecoration: "none", fontSize: "20px", fontWeight: "700", letterSpacing: "-0.03em" }}>
          Kosh
        </Link>
        <nav className="links" aria-label="Main" style={{ display: "flex", flexWrap: "wrap", gap: "clamp(14px, 2.4vw, 32px)", fontSize: "14px" }}>
          <a href="#month">How it works</a>
          <a href="#assistant">Assistant</a>
          <a href="#plan">Plan ahead</a>
          <Link to="/login">Log in</Link>
        </nav>
        <Link to={cta} className="cap press wbtn" style={{ minHeight: "40px", padding: "0 20px", border: "0", background: "#f7f7f5", color: "#2a0811", font: "inherit", fontSize: "14px", fontWeight: "600", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>{ctaLabel}</Link>
      </header>
      <div style={{ position: "relative", zIndex: "1", flex: "1", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "40px", paddingTop: "56px" }}>
        <div style={{ flex: "1 1 520px", minWidth: "0" }}>
          <p style={{ margin: "0 0 24px", fontSize: "13px", fontWeight: "500", color: "#f3b6c4" }}>
            Personal finance, with an assistant
          </p>
          <h1 id="h" className="d" style={{ margin: "0", fontSize: "clamp(64px, 8.4vw, 124px)", fontWeight: "700", lineHeight: ".9" }}>
            <span className="ln">
              <span>
                Every rupee.
              </span>
            </span>
            <span className="ln">
              <span className="it" style={{ animationDelay: ".12s" }}>
                Explained.
              </span>
            </span>
          </h1>
          <div className="fade" style={{ marginTop: "36px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "24px" }}>
            <Link to={cta} className="cap press wbtn" style={{ minHeight: "52px", padding: "0 28px", border: "0", background: "#f7f7f5", color: "#2a0811", font: "inherit", fontSize: "15px", fontWeight: "600", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>{ctaLabel === "Get started" ? "Start for free" : ctaLabel}</Link>
            <p style={{ margin: "0", maxWidth: "300px", fontSize: "15px", lineHeight: "1.55", color: "rgba(255,255,255,.8)" }}>
              Kosh tracks your spending and answers in plain words, with the numbers behind every answer.
            </p>
          </div>
        </div>
        <div aria-hidden="true" style={{ flex: "1 1 460px", minWidth: "0", position: "relative", height: "560px" }}>
          <div className="gl rf in1" style={{ position: "absolute", right: "0", top: "0", width: "min(100%, 440px)", borderRadius: "28px", padding: "20px 20px 14px", boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
              <div>
                <p style={{ margin: "0", fontSize: "12px", letterSpacing: ".04em", color: "rgba(255,255,255,.6)" }}>
                  NIFTY 50 · sample
                </p>
                <p className="d" style={{ margin: "4px 0 0", fontSize: "34px", fontWeight: "700", lineHeight: "1" }}>
                  {"25,391.44 "}
                  <span style={{ fontFamily: "inherit", fontSize: "15px", color: "#9be3b8" }}>
                    ▲ 5.97%
                  </span>
                </p>
              </div>
              <div style={{ display: "flex", gap: "2px", padding: "3px", borderRadius: "999px", background: "rgba(255,255,255,.07)", fontSize: "11px" }}>
                <span style={{ padding: "5px 9px", borderRadius: "999px", background: "rgba(255,255,255,.9)", color: "#2a0811", fontWeight: "600" }}>
                  1D
                </span>
                <span style={{ padding: "5px 9px", color: "rgba(255,255,255,.6)" }}>
                  1W
                </span>
                <span style={{ padding: "5px 9px", color: "rgba(255,255,255,.6)" }}>
                  1M
                </span>
                <span style={{ padding: "5px 9px", color: "rgba(255,255,255,.6)" }}>
                  1Y
                </span>
              </div>
            </div>
            <svg className="ff" viewBox="0 0 400 232" style={{ display: "block", width: "100%", height: "auto", marginTop: "14px" }}>
              <line x1="8" x2="342" y1="164.6" y2="164.6" stroke="rgba(255,255,255,.07)" />
              <text x="396" y="168.1" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
                23,874
              </text>
              <line x1="8" x2="342" y1="129.8" y2="129.8" stroke="rgba(255,255,255,.07)" />
              <text x="396" y="133.3" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
                24,244
              </text>
              <line x1="8" x2="342" y1="95.0" y2="95.0" stroke="rgba(255,255,255,.07)" />
              <text x="396" y="98.5" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
                24,613
              </text>
              <line x1="8" x2="342" y1="60.2" y2="60.2" stroke="rgba(255,255,255,.07)" />
              <text x="396" y="63.7" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
                24,983
              </text>
              <line x1="8" x2="342" y1="25.4" y2="25.4" stroke="rgba(255,255,255,.07)" />
              <text x="396" y="28.9" textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">
                25,352
              </text>
              <g className="cd" style={{ "--i": "0" }}>
                <line x1="12.9" x2="12.9" y1="155.7" y2="163.3" stroke="#ff9aa8" strokeWidth="1" />
                <rect x="10.1" y="156.5" width="5.7" height="4.7" rx="1" fill="#ff9aa8" />
              </g>
              <rect className="vb" style={{ "--i": "0" }} x="10.1" y="207.7" width="5.7" height="22.3" fill="rgba(255,154,168,.26)" />
              <g className="cd" style={{ "--i": "1" }}>
                <line x1="22.7" x2="22.7" y1="160.1" y2="163.1" stroke="#ff9aa8" strokeWidth="1" />
                <rect x="19.8" y="161.2" width="5.7" height="1.2" rx="1" fill="#ff9aa8" />
              </g>
              <rect className="vb" style={{ "--i": "1" }} x="19.8" y="207.6" width="5.7" height="22.4" fill="rgba(255,154,168,.26)" />
              <g className="cd" style={{ "--i": "2" }}>
                <line x1="32.6" x2="32.6" y1="159.7" y2="168.5" stroke="#ff9aa8" strokeWidth="1" />
                <rect x="29.8" y="162.4" width="5.7" height="4.6" rx="1" fill="#ff9aa8" />
              </g>
              <rect className="vb" style={{ "--i": "2" }} x="29.8" y="217.6" width="5.7" height="12.4" fill="rgba(255,154,168,.26)" />
              <g className="cd" style={{ "--i": "3" }}>
                <line x1="42.4" x2="42.4" y1="162.2" y2="170.0" stroke="#9be3b8" strokeWidth="1" />
                <rect x="39.5" y="163.4" width="5.7" height="3.6" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "3" }} x="39.5" y="218.8" width="5.7" height="11.2" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "4" }}>
                <line x1="52.2" x2="52.2" y1="148.9" y2="165.0" stroke="#9be3b8" strokeWidth="1" />
                <rect x="49.4" y="149.5" width="5.7" height="13.9" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "4" }} x="49.4" y="216.1" width="5.7" height="13.9" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "5" }}>
                <line x1="62.0" x2="62.0" y1="147.0" y2="154.0" stroke="#ff9aa8" strokeWidth="1" />
                <rect x="59.1" y="149.5" width="5.7" height="4.2" rx="1" fill="#ff9aa8" />
              </g>
              <rect className="vb" style={{ "--i": "5" }} x="59.1" y="218.4" width="5.7" height="11.6" fill="rgba(255,154,168,.26)" />
              <g className="cd" style={{ "--i": "6" }}>
                <line x1="71.9" x2="71.9" y1="149.7" y2="156.0" stroke="#9be3b8" strokeWidth="1" />
                <rect x="69.1" y="151.1" width="5.7" height="2.6" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "6" }} x="69.1" y="209.3" width="5.7" height="20.7" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "7" }}>
                <line x1="81.7" x2="81.7" y1="147.4" y2="153.2" stroke="#9be3b8" strokeWidth="1" />
                <rect x="78.9" y="148.7" width="5.7" height="2.4" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "7" }} x="78.9" y="204.6" width="5.7" height="25.4" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "8" }}>
                <line x1="91.5" x2="91.5" y1="148.7" y2="156.3" stroke="#ff9aa8" strokeWidth="1" />
                <rect x="88.7" y="148.7" width="5.7" height="5.9" rx="1" fill="#ff9aa8" />
              </g>
              <rect className="vb" style={{ "--i": "8" }} x="88.7" y="196.1" width="5.7" height="33.9" fill="rgba(255,154,168,.26)" />
              <g className="cd" style={{ "--i": "9" }}>
                <line x1="101.3" x2="101.3" y1="148.3" y2="154.7" stroke="#9be3b8" strokeWidth="1" />
                <rect x="98.5" y="152.3" width="5.7" height="2.3" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "9" }} x="98.5" y="203.0" width="5.7" height="27.0" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "10" }}>
                <line x1="111.1" x2="111.1" y1="150.9" y2="152.6" stroke="#ff9aa8" strokeWidth="1" />
                <rect x="108.2" y="152.3" width="5.7" height="1.2" rx="1" fill="#ff9aa8" />
              </g>
              <rect className="vb" style={{ "--i": "10" }} x="108.2" y="201.6" width="5.7" height="28.4" fill="rgba(255,154,168,.26)" />
              <g className="cd" style={{ "--i": "11" }}>
                <line x1="121.0" x2="121.0" y1="146.0" y2="154.7" stroke="#9be3b8" strokeWidth="1" />
                <rect x="118.2" y="149.2" width="5.7" height="3.2" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "11" }} x="118.2" y="210.6" width="5.7" height="19.4" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "12" }}>
                <line x1="130.8" x2="130.8" y1="137.7" y2="150.7" stroke="#9be3b8" strokeWidth="1" />
                <rect x="128.0" y="138.8" width="5.7" height="10.4" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "12" }} x="128.0" y="198.1" width="5.7" height="31.9" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "13" }}>
                <line x1="140.6" x2="140.6" y1="131.7" y2="139.8" stroke="#9be3b8" strokeWidth="1" />
                <rect x="137.8" y="137.4" width="5.7" height="1.4" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "13" }} x="137.8" y="210.3" width="5.7" height="19.7" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "14" }}>
                <line x1="150.4" x2="150.4" y1="128.6" y2="137.7" stroke="#9be3b8" strokeWidth="1" />
                <rect x="147.6" y="129.9" width="5.7" height="7.5" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "14" }} x="147.6" y="217.7" width="5.7" height="12.3" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "15" }}>
                <line x1="160.3" x2="160.3" y1="127.3" y2="137.1" stroke="#ff9aa8" strokeWidth="1" />
                <rect x="157.5" y="129.9" width="5.7" height="2.5" rx="1" fill="#ff9aa8" />
              </g>
              <rect className="vb" style={{ "--i": "15" }} x="157.5" y="201.8" width="5.7" height="28.2" fill="rgba(255,154,168,.26)" />
              <g className="cd" style={{ "--i": "16" }}>
                <line x1="170.1" x2="170.1" y1="127.3" y2="133.0" stroke="#9be3b8" strokeWidth="1" />
                <rect x="167.2" y="128.4" width="5.7" height="4.0" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "16" }} x="167.2" y="200.8" width="5.7" height="29.2" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "17" }}>
                <line x1="179.9" x2="179.9" y1="124.9" y2="130.8" stroke="#9be3b8" strokeWidth="1" />
                <rect x="177.1" y="126.0" width="5.7" height="2.4" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "17" }} x="177.1" y="209.2" width="5.7" height="20.8" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "18" }}>
                <line x1="189.7" x2="189.7" y1="118.7" y2="128.1" stroke="#9be3b8" strokeWidth="1" />
                <rect x="186.8" y="121.8" width="5.7" height="4.2" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "18" }} x="186.8" y="217.0" width="5.7" height="13.0" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "19" }}>
                <line x1="199.6" x2="199.6" y1="114.1" y2="122.5" stroke="#9be3b8" strokeWidth="1" />
                <rect x="196.8" y="115.4" width="5.7" height="6.4" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "19" }} x="196.8" y="213.4" width="5.7" height="16.6" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "20" }}>
                <line x1="209.4" x2="209.4" y1="104.7" y2="116.8" stroke="#9be3b8" strokeWidth="1" />
                <rect x="206.6" y="105.3" width="5.7" height="10.1" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "20" }} x="206.6" y="214.8" width="5.7" height="15.2" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "21" }}>
                <line x1="219.2" x2="219.2" y1="91.2" y2="107.9" stroke="#9be3b8" strokeWidth="1" />
                <rect x="216.3" y="94.4" width="5.7" height="10.9" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "21" }} x="216.3" y="204.5" width="5.7" height="25.5" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "22" }}>
                <line x1="229.0" x2="229.0" y1="77.5" y2="94.8" stroke="#9be3b8" strokeWidth="1" />
                <rect x="226.2" y="81.2" width="5.7" height="13.2" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "22" }} x="226.2" y="201.4" width="5.7" height="28.6" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "23" }}>
                <line x1="238.9" x2="238.9" y1="75.4" y2="82.7" stroke="#9be3b8" strokeWidth="1" />
                <rect x="236.1" y="76.2" width="5.7" height="5.0" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "23" }} x="236.1" y="218.1" width="5.7" height="11.9" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "24" }}>
                <line x1="248.7" x2="248.7" y1="67.9" y2="76.3" stroke="#9be3b8" strokeWidth="1" />
                <rect x="245.8" y="69.4" width="5.7" height="6.8" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "24" }} x="245.8" y="211.0" width="5.7" height="19.0" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "25" }}>
                <line x1="258.5" x2="258.5" y1="56.4" y2="70.9" stroke="#9be3b8" strokeWidth="1" />
                <rect x="255.7" y="61.5" width="5.7" height="7.9" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "25" }} x="255.7" y="208.3" width="5.7" height="21.7" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "26" }}>
                <line x1="268.3" x2="268.3" y1="59.6" y2="69.4" stroke="#ff9aa8" strokeWidth="1" />
                <rect x="265.4" y="61.5" width="5.7" height="7.4" rx="1" fill="#ff9aa8" />
              </g>
              <rect className="vb" style={{ "--i": "26" }} x="265.4" y="198.2" width="5.7" height="31.8" fill="rgba(255,154,168,.26)" />
              <g className="cd" style={{ "--i": "27" }}>
                <line x1="278.1" x2="278.1" y1="64.4" y2="70.3" stroke="#9be3b8" strokeWidth="1" />
                <rect x="275.2" y="65.0" width="5.7" height="3.9" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "27" }} x="275.2" y="215.3" width="5.7" height="14.7" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "28" }}>
                <line x1="288.0" x2="288.0" y1="59.5" y2="66.7" stroke="#9be3b8" strokeWidth="1" />
                <rect x="285.1" y="64.5" width="5.7" height="1.2" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "28" }} x="285.1" y="198.8" width="5.7" height="31.2" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "29" }}>
                <line x1="297.8" x2="297.8" y1="50.1" y2="65.8" stroke="#9be3b8" strokeWidth="1" />
                <rect x="294.9" y="51.8" width="5.7" height="12.7" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "29" }} x="294.9" y="217.3" width="5.7" height="12.7" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "30" }}>
                <line x1="307.6" x2="307.6" y1="37.0" y2="52.0" stroke="#9be3b8" strokeWidth="1" />
                <rect x="304.8" y="38.3" width="5.7" height="13.5" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "30" }} x="304.8" y="213.7" width="5.7" height="16.3" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "31" }}>
                <line x1="317.4" x2="317.4" y1="28.1" y2="40.8" stroke="#9be3b8" strokeWidth="1" />
                <rect x="314.5" y="29.4" width="5.7" height="8.9" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "31" }} x="314.5" y="212.8" width="5.7" height="17.2" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "32" }}>
                <line x1="327.3" x2="327.3" y1="21.6" y2="30.7" stroke="#9be3b8" strokeWidth="1" />
                <rect x="324.4" y="24.5" width="5.7" height="4.9" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "32" }} x="324.4" y="206.5" width="5.7" height="23.5" fill="rgba(155,227,184,.28)" />
              <g className="cd" style={{ "--i": "33" }}>
                <line x1="337.1" x2="337.1" y1="20.0" y2="26.8" stroke="#9be3b8" strokeWidth="1" />
                <rect x="334.2" y="21.7" width="5.7" height="2.8" rx="1" fill="#9be3b8" />
              </g>
              <rect className="vb" style={{ "--i": "33" }} x="334.2" y="213.1" width="5.7" height="16.9" fill="rgba(155,227,184,.28)" />
              <polyline className="ma" points="12.9,161.2 22.7,161.8 32.6,163.5 42.4,163.5 52.2,160.7 62.0,159.5 71.9,157.9 81.7,155.6 91.5,153.5 101.3,151.7 111.1,152.1 121.0,151.4 130.8,149.3 140.6,147.4 150.4,143.3 160.3,140.0 170.1,136.0 179.9,132.2 189.7,129.3 199.6,125.7 209.4,121.6 219.2,115.2 229.0,107.4 238.9,99.1 248.7,90.3 258.5,81.3 268.3,75.3 278.1,70.4 288.0,67.6 297.8,63.5 307.6,58.3 317.4,53.0 327.3,45.6 337.1,38.4" fill="none" stroke="#f3b6c4" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
              <line x1="8" x2="344" y1="21.7" y2="21.7" stroke="rgba(155,227,184,.6)" strokeDasharray="3 4" />
              <rect x="346" y="12.7" width="52" height="18" rx="5" fill="#9be3b8" />
              <text x="372" y="25.2" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0d2a1a">
                25,391
              </text>
              <circle className="pulse" cx="337.1" cy="21.7" r="3" fill="#9be3b8" />
            </svg>
          </div>
          <div className="wal in2" style={{ position: "absolute", left: "-146px", bottom: "-32px", width: "316px", height: "200px" }}>
            <div className="wc wc3" style={{ transform: "translate(34px, -46px) rotate(9deg)" }}>
              <span className="d" style={{ position: "absolute", left: "20px", top: "16px", fontSize: "18px", fontWeight: "700", color: "#3a2410" }}>
                Kosh
              </span>
            </div>
            <div className="wc wc2" style={{ transform: "translate(16px, -22px) rotate(4deg)" }}>
              <span className="d" style={{ position: "absolute", left: "20px", top: "16px", fontSize: "18px", fontWeight: "700" }}>
                Kosh
              </span>
            </div>
            <div className="wc wc1 wsheen" style={{ transform: "rotate(-3deg)" }}>
              <span className="d" style={{ position: "absolute", left: "22px", top: "18px", fontSize: "22px", fontWeight: "700", letterSpacing: "-0.02em" }}>
                Kosh
              </span>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="1.6" strokeLinecap="round" style={{ position: "absolute", right: "22px", top: "22px" }}>
                <path d="M8 7.5a6 6 0 0 1 0 9" />
                <path d="M11.5 5a9.5 9.5 0 0 1 0 14" />
                <path d="M15 2.8a12.8 12.8 0 0 1 0 18.4" />
              </svg>
              <span className="chipm" />
              <span style={{ position: "absolute", left: "22px", bottom: "44px", fontSize: "15px", letterSpacing: ".14em", color: "rgba(255,255,255,.88)" }}>
                •••• •••• •••• 4821
              </span>
              <span style={{ position: "absolute", left: "22px", bottom: "18px", fontSize: "10px", letterSpacing: ".12em", color: "rgba(255,255,255,.6)" }}>
                DEBIT · 12/29
              </span>
              <span style={{ position: "absolute", right: "22px", bottom: "16px", fontSize: "11px", fontWeight: "600", letterSpacing: ".18em", color: "rgba(255,255,255,.75)" }}>
                RESERVE
              </span>
            </div>
          </div>
          <div className="in3" style={{ position: "absolute", right: "0", bottom: "0", width: "250px", borderRadius: "24px", padding: "18px 20px", boxSizing: "border-box", background: "#f7f7f5", color: "#0c0a0b", boxShadow: "0 30px 60px -20px rgba(0,0,0,.55)" }}>
            <p style={{ margin: "0 0 10px", display: "inline-block", padding: "7px 12px", borderRadius: "14px 14px 4px 14px", background: "#4a0f1f", color: "#ffffff", fontSize: "12px" }}>
              Where did I overspend?
            </p>
            <p style={{ margin: "0", fontSize: "13px", lineHeight: "1.55", color: "#302628" }}>
              {"Food, at "}
              <b>
                ₹11,460
              </b>
              . That's ₹2,140 over your usual, mostly weekend delivery.
            </p>
          </div>
        </div>
      </div>
      <div style={{ position: "relative", zIndex: "1", marginTop: "40px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px", borderTop: "1px solid rgba(255,255,255,.16)", paddingTop: "18px", fontSize: "14px", color: "rgba(255,255,255,.85)" }}>
        <p style={{ margin: "0" }}>
          <span style={{ color: "#f3b6c4", marginRight: "8px" }}>
            01
          </span>
          Track every rupee
        </p>
        <p style={{ margin: "0" }}>
          <span style={{ color: "#f3b6c4", marginRight: "8px" }}>
            02
          </span>
          Ask in plain words
        </p>
        <p style={{ margin: "0" }}>
          <span style={{ color: "#f3b6c4", marginRight: "8px" }}>
            03
          </span>
          Plan the month ahead
        </p>
        <p style={{ margin: "0" }}>
          <span style={{ color: "#f3b6c4", marginRight: "8px" }}>
            04
          </span>
          Private by default
        </p>
      </div>
    </section>
  );
}
