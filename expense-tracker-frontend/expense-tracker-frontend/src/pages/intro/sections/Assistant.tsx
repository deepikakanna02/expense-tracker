// Generated from docs/design/kosh-intro.html, then wired up by hand. Sample figures only.
import { useState } from 'react';

const ITEMS: { text: string; meta: string; head: string; body: string; splitTitle: string; split: [string, number, string][]; facts: [string, string][] }[] = [
  { text: 'Where did my money go in November?', meta: 'Read 214 November payments', head: 'Rent and food took 57% of it.', body: 'Food ran ₹2,140 above your usual, almost all of it weekend delivery. Everything else stayed close to normal.', splitTitle: 'November, by category', split: [['Rent', 35, '#f3b6c4'], ['Food', 22, '#c9768b'], ['Shopping', 14, '#e9d6a8'], ['Bills', 11, '#8e3b52'], ['Other', 18, 'rgba(255,255,255,.28)']], facts: [['Spent', '₹51,300'], ['Food', '₹11,460'], ['Saved', '₹33,200']] },
  { text: 'Can I afford a ₹25,000 trip in January?', meta: 'Checked 6 months of spending', head: 'Yes, if food stays near ₹9,000.', body: 'You would still save about ₹18,000 that month. Booking before the 10th keeps it clear of rent.', splitTitle: 'January with the trip, share of income', split: [['Trip', 29, '#f3b6c4'], ['Rent', 28, '#8e3b52'], ['Saved', 21, '#9be3b8'], ['Food', 10, '#c9768b'], ['Other', 12, 'rgba(255,255,255,.28)']], facts: [['Trip', '₹25,000'], ['Left after', '₹18,000'], ['Food cap', '₹9,000']] },
  { text: "What's left to spend this month?", meta: 'Read 98 December payments', head: '₹14,620, or ₹1,040 a day.', body: 'That is after rent and bills, with 14 days to go. You are ₹2,240 ahead of where November was by now.', splitTitle: 'December budget so far', split: [['Rent and bills', 44, '#8e3b52'], ['Spent', 31, '#c9768b'], ['Left', 25, '#f3b6c4']], facts: [['Left', '₹14,620'], ['Per day', '₹1,040'], ['Days left', '14']] },
];

export default function Assistant() {
  const [current, setCurrent] = useState(0);
  const it = ITEMS[current];
  return (
    <section id="assistant" className="tx" aria-labelledby="ask" style={{ position: "relative", overflow: "hidden", marginTop: "12px", borderRadius: "36px", padding: "clamp(56px, 7vw, 96px) clamp(16px, 3.5vw, 48px)", background: "radial-gradient(90% 90% at 85% 10%, #3a0c19 0%, #2a0811 55%, #1f070d 100%), #1f070d" }}>
      <div className="orb" aria-hidden="true">
        <div className="orbr" />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "56px", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 380px", minWidth: "0" }}>
          <p style={{ margin: "0 0 18px", fontSize: "13px", fontWeight: "500", color: "rgba(255,255,255,.7)" }}>
            The assistant
          </p>
          <h2 id="ask" className="d" style={{ margin: "0", fontSize: "clamp(48px, 6vw, 84px)", fontWeight: "700", lineHeight: ".92" }}>
            Ask it like
            <br />
            <span className="it">
              a friend.
            </span>
          </h2>
          <p style={{ margin: "22px 0 0", maxWidth: "360px", lineHeight: "1.6", color: "rgba(255,255,255,.82)" }}>
            Pick a question to see the kind of answer you get, with the numbers it used.
          </p>
          <ul style={{ margin: "40px 0 0", padding: "0", listStyle: "none", display: "flex", flexDirection: "column", gap: "18px", maxWidth: "380px" }}>
            <li className="gup" style={{ "--x": "-140px", "--y": "50px", "--r": "-7deg", "--i": "0", display: "flex", gap: "14px", alignItems: "flex-start" }}>
              <span className="gl ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 7h16M4 12h16M4 17h10" />
                </svg>
              </span>
              <span>
                <b style={{ display: "block", fontWeight: "600" }}>
                  Reads every payment
                </b>
                <span style={{ fontSize: "14px", color: "rgba(255,255,255,.68)" }}>
                  UPI, card and bank, sorted on its own.
                </span>
              </span>
            </li>
            <li className="gup" style={{ "--x": "-90px", "--y": "110px", "--r": "5deg", "--i": "1", display: "flex", gap: "14px", alignItems: "flex-start" }}>
              <span className="gl ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 19V10M12 19V5M19 19v-6" />
                </svg>
              </span>
              <span>
                <b style={{ display: "block", fontWeight: "600" }}>
                  Shows its working
                </b>
                <span style={{ fontSize: "14px", color: "rgba(255,255,255,.68)" }}>
                  Every answer lists the numbers behind it.
                </span>
              </span>
            </li>
            <li className="gup" style={{ "--x": "-150px", "--y": "90px", "--r": "-4deg", "--i": "2", display: "flex", gap: "14px", alignItems: "flex-start" }}>
              <span className="gl ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              </span>
              <span>
                <b style={{ display: "block", fontWeight: "600" }}>
                  Never moves money
                </b>
                <span style={{ fontSize: "14px", color: "rgba(255,255,255,.68)" }}>
                  It reads and advises. You decide.
                </span>
              </span>
            </li>
          </ul>
        </div>
        <div style={{ flex: "1 1 500px", minWidth: "0", display: "flex", flexDirection: "column", gap: "14px" }}>
          <div role="group" aria-label="Example questions" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {ITEMS.map((x, i) => (
              <button key={x.text} type="button" className="chip cap" aria-pressed={i === current} onClick={() => setCurrent(i)} style={{ minHeight: "40px", padding: "0 16px", border: "0", color: i === current ? "#1f070d" : "#ffffff", background: i === current ? "#ffffff" : "rgba(255,255,255,.1)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.2)", font: "inherit", fontSize: "14px", cursor: "pointer" }}>
                {x.text}
              </button>
            ))}
          </div>
          <div className="gl chatw" style={{ borderRadius: "30px", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderBottom: "1px solid rgba(255,255,255,.1)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span className="av avm" aria-hidden="true" />
                <span style={{ fontSize: "14px", fontWeight: "600" }}>
                  Kosh
                </span>
                <span style={{ fontSize: "12px", color: "#9be3b8" }}>
                  ● online
                </span>
              </div>
              <span style={{ fontSize: "12px", color: "rgba(255,255,255,.55)" }}>
                Sample answers
              </span>
            </div>
            <div aria-live="polite" style={{ padding: "22px 26px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>
              <p style={{ margin: "0", alignSelf: "flex-end", maxWidth: "80%", padding: "11px 16px", borderRadius: "20px 20px 6px 20px", background: "#ffffff", color: "#2a0811", fontSize: "14px", fontWeight: "500" }}>{it.text}</p>
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <span className="av avm" aria-hidden="true" style={{ marginTop: "4px" }} />
                <div style={{ flex: "1", minWidth: "0" }}>
                  <p style={{ margin: "0 0 8px", fontSize: "12px", color: "rgba(255,255,255,.55)" }}>{it.meta}</p>
                  <p className="d" style={{ margin: "0", fontSize: "32px", fontWeight: "700", lineHeight: "1.08", letterSpacing: "-0.03em" }}>{it.head}</p>
                  <p style={{ margin: "10px 0 0", lineHeight: "1.6", color: "rgba(255,255,255,.85)" }}>{it.body}</p>
                  <p style={{ margin: "20px 0 8px", fontSize: "12px", color: "rgba(255,255,255,.6)" }}>{it.splitTitle}</p>
                  <div role="img" aria-label={`${it.splitTitle}: ${it.split.map((g) => `${g[0]} ${g[1]}%`).join(", ")}`} style={{ display: "flex", height: "12px", borderRadius: "6px", overflow: "hidden", gap: "2px" }}>
                    {it.split.map((g) => <div key={g[0]} className="seg" style={{ flex: `${g[1]} 1 0`, background: g[2] }} />)}
                  </div>
                  <div aria-hidden="true" style={{ marginTop: "10px", display: "flex", flexWrap: "wrap", gap: "6px 14px", fontSize: "12px", color: "rgba(255,255,255,.75)" }} >
                    {it.split.map((g) => (
                      <span key={g[0]} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <i style={{ width: "8px", height: "8px", borderRadius: "2px", background: g[2] }} />
                        {g[0]} {g[1]}%
                      </span>
                    ))}
                  </div>
                  <div style={{ marginTop: "18px", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }} >
                    {it.facts.map((f) => (
                      <div key={f[0]} style={{ padding: "12px 14px", borderRadius: "16px", background: "rgba(255,255,255,.06)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}>
                        <p style={{ margin: "0", fontSize: "12px", color: "rgba(255,255,255,.65)" }}>{f[0]}</p>
                        <p className="d" style={{ margin: "4px 0 0", fontSize: "22px", fontWeight: "700" }}>{f[1]}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div aria-hidden="true" style={{ margin: "0 18px 18px", display: "flex", alignItems: "center", gap: "10px", padding: "8px 8px 8px 18px", borderRadius: "999px", background: "rgba(0,0,0,.22)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.1)" }}>
              <span style={{ flex: "1", fontSize: "14px", color: "rgba(255,255,255,.45)" }}>
                Ask about your money
                <span className="caret" />
              </span>
              <span style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#ffffff", display: "grid", placeItems: "center" }}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#2a0811" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
