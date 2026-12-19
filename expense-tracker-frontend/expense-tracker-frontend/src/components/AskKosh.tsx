import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../lib/api';
import type { AssistantAnswer } from '../lib/types';
import { ArrowUpIcon } from './Icons';

const STARTERS = ['Where did I overspend this month?', "What's left to spend this month?", 'How much did I save last month?'];
const SPLIT_COLORS = [1, 2, 3, 4, 5].map((i) => `var(--k-split-${i})`);

/** "Ask Kosh": rule-based answers computed from the user's own transactions. */
export default function AskKosh({ refreshKey }: { refreshKey: number }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const [answeredFor, setAnsweredFor] = useState(refreshKey);

  // Clear a stale answer when the data underneath it changes.
  if (answeredFor !== refreshKey) {
    setAnsweredFor(refreshKey);
    setAnswer(null);
  }

  const ask = async (q: string) => {
    if (!q.trim()) return;
    setAsking(true);
    setError('');
    try {
      const res = await api.post<AssistantAnswer>('/assistant/ask', { question: q });
      setAnswer(res.data);
      setQuestion('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setAsking(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(question);
  };

  return (
    <aside className="k-aside k-glass k-rf" aria-labelledby="ask-h">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <h2 id="ask-h" className="k-h2">
          Ask Kosh
        </h2>
        <span className="k-pill">Beta</span>
      </div>

      <div aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {!answer && !asking && (
          <>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--k-ink-3)' }}>
              Ask about your money in plain words. Every answer is worked out from your own transactions, with the numbers shown.
            </p>
            <div className="k-chips" role="group" aria-label="Example questions">
              {STARTERS.map((s) => (
                <button key={s} type="button" className="k-chip k-press" onClick={() => ask(s)}>
                  {s}
                </button>
              ))}
            </div>
          </>
        )}
        {asking && <p className="k-answer-meta">Working it out…</p>}
        {error && (
          <p className="k-alert k-alert-error" role="alert" style={{ margin: 0 }}>
            {error}
          </p>
        )}
        {answer && !asking && (
          <>
            <p className="k-bubble-q">{answer.question}</p>
            <div className="k-answer">
              <p className="k-answer-meta">{answer.meta}</p>
              <p className="k-answer-head">{answer.head}</p>
              <p style={{ margin: 0 }}>{answer.body}</p>
              {answer.split && (
                <div>
                  <p className="k-answer-meta" style={{ marginBottom: 8 }}>
                    {answer.split.title}
                  </p>
                  <div
                    className="k-split"
                    role="img"
                    aria-label={`${answer.split.title}: ${answer.split.parts.map((p) => `${p.label} ${p.pct}%`).join(', ')}`}
                  >
                    {answer.split.parts.map((p, i) => (
                      <div key={p.label} style={{ flex: `${p.pct} 1 0`, background: SPLIT_COLORS[i] }} />
                    ))}
                  </div>
                  <div aria-hidden="true" style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: 12, color: 'var(--k-muted)' }}>
                    {answer.split.parts.map((p, i) => (
                      <span key={p.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <i style={{ width: 8, height: 8, borderRadius: 2, background: SPLIT_COLORS[i] }} />
                        {p.label} {p.pct}%
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {answer.facts.length > 0 && (
                <div className="k-facts">
                  {answer.facts.map((f) => (
                    <p key={f.label}>
                      <span>{f.label}</span>
                      <span>{f.value}</span>
                    </p>
                  ))}
                </div>
              )}
              <div className="k-chips">
                {answer.intent === 'overspend' && answer.facts[0] && (
                  <Link className="k-chip k-press" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }} to={`/app/transactions?search=${encodeURIComponent(answer.facts[0].label)}`}>
                    Show all {answer.facts[0].label.toLowerCase()}
                  </Link>
                )}
                {answer.suggestions
                  .filter((s) => s !== answer.question)
                  .slice(0, 2)
                  .map((s) => (
                    <button key={s} type="button" className="k-chip k-press" onClick={() => ask(s)}>
                      {s}
                    </button>
                  ))}
              </div>
            </div>
          </>
        )}
      </div>

      <form className="k-ask-input" onSubmit={submit}>
        <label htmlFor="ask-q" className="k-sr">
          Ask about your money
        </label>
        <input id="ask-q" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about your money…" maxLength={300} />
        <button type="submit" aria-label="Send" className="k-send k-press" disabled={asking || !question.trim()}>
          <ArrowUpIcon />
        </button>
      </form>
    </aside>
  );
}
