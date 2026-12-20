// Generated from docs/design/kosh-intro.html, then wired up by hand. Sample figures only.
import { useEffect, useRef, useState, type CSSProperties } from "react";

// Where each falling note lands on the pile: x, y (px) and its turn (deg). One lands every 0.8 s.
const DROPS: [number, number, number][] = [
  [-4, 14, 11.2],
  [5, -2, 1],
  [-5, 0, -16.5],
  [-17, 8, -0.1],
  [5, -3, 9.2],
  [15, -3, 5.4],
  [14, 10, 12.2],
  [14, -12, 10.7],
  [15, 11, -1.8],
  [-11, 3, -6],
  [-17, -11, -2.5],
  [15, -4, -13.3],
];
// Four glide patterns (see intro.css), so neighbouring notes never fall the same way.
const SWING = ["A", "B", "C", "D"];

export default function CashScene() {
  const ctr = useRef<HTMLParagraphElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    // The total counts up once, when the number itself is in view. (The paper loop is paused offscreen by IntroPage.)
    const count = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); count.disconnect(); } }, { threshold: 0.6 });
    if (ctr.current) count.observe(ctr.current);
    return () => count.disconnect();
  }, []);
  return (
    <section className={`scene tx${seen ? " seen" : ""}`} aria-labelledby="ct" style={{ position: "relative" }}>
      <div style={{ position: "relative", isolation: "isolate", minHeight: "820px", overflow: "hidden", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "40px", padding: "56px clamp(16px, 3.5vw, 48px)", boxSizing: "border-box" }}>
        <div className="glow" aria-hidden="true" />
        <div style={{ flex: "1 1 420px", minWidth: "0" }}>
          <p style={{ margin: "0 0 18px", fontSize: "13px", fontWeight: "500", color: "#f3b6c4" }}>
            Counted for you
          </p>
          <h2 id="ct" className="d" style={{ margin: "0", fontSize: "clamp(48px, 6vw, 84px)", fontWeight: "700", lineHeight: ".92" }}>
            Every note,
            <br />
            <span className="it">
              accounted for.
            </span>
          </h2>
          <p ref={ctr} className="d" style={{ margin: "36px 0 0", fontSize: "clamp(64px, 8vw, 120px)", fontWeight: "700", lineHeight: "1", letterSpacing: "-0.02em" }}>
            {/* The visible total is drawn by CSS as it counts up; screen readers get the final figure once. */}
            <span className="ctr" aria-hidden="true" />
            <span className="k-sr">₹84,000 counted this month</span>
          </p>
          <p style={{ margin: "14px 0 0", maxWidth: "380px", lineHeight: "1.6", color: "rgba(255,255,255,.78)" }}>
            Salary, stipend, refunds and cash in hand, added up as they arrive, so the number at the top is always the real one.
          </p>
        </div>
        <div aria-hidden="true" style={{ flex: "1 1 460px", minWidth: "0", height: "640px", perspective: "1800px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="stage">
            <div className="nshadow" />
            <div className="nb" style={{ transform: "translate3d(-0.8px, -1.0px, 0.00px)" }} />
            <div className="nb" style={{ transform: "translate3d(-0.3px, -0.8px, 1.05px)" }} />
            <div className="nb" style={{ transform: "translate3d(-1.3px, -0.2px, 2.10px)" }} />
            <div className="nb" style={{ transform: "translate3d(1.3px, 0.7px, 3.15px)" }} />
            <div className="nb" style={{ transform: "translate3d(0.8px, -0.7px, 4.20px)" }} />
            <div className="nb" style={{ transform: "translate3d(0.1px, -0.5px, 5.25px)" }} />
            <div className="nb" style={{ transform: "translate3d(-1.0px, -0.9px, 6.30px)" }} />
            <div className="nb" style={{ transform: "translate3d(-0.9px, 1.0px, 7.35px)" }} />
            <div className="nb" style={{ transform: "translate3d(1.0px, 0.7px, 8.40px)" }} />
            <div className="nb" style={{ transform: "translate3d(0.9px, -0.7px, 9.45px)" }} />
            <div className="band" style={{ transform: "translateZ(10.6px)" }}>
              <span>
                ₹10,000
              </span>
            </div>
            {DROPS.map(([x, y, r], i) => (
              <div key={i} className="nf" style={{ "--d": `${(-i * 0.8).toFixed(1)}s`, transform: `translate3d(${x}px, ${y}px, 24px) rotateZ(${r}deg)` } as CSSProperties}>
                <div className="ns" />
                <div className="fz">
                  <div className="fs" style={{ animationName: `sw${SWING[i % 4]}` }}>
                    <div className="ft" style={{ animationName: `tl${SWING[i % 4]}` }}>
                      <div className="sg s1"><div className="sg s2"><div className="sg s3"><div className="sg s4" /></div></div></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
