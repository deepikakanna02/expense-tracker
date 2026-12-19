import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import api, { errorMessage } from '../lib/api';
import {
  DEFAULT_INPUTS,
  accumulate,
  buildPlan,
  earliestRetirementAge,
  monteCarlo,
  monthlyForConfidence,
  suggestBuckets,
  validate,
  type FireInputs,
} from '../lib/fire';
import { inr, inrShort, pct } from '../lib/format';
import LineChart from '../components/LineChart';
import PeriodSwitch from '../components/PeriodSwitch';

interface Averages {
  monthsCounted: number;
  income: number;
  expense: number;
}

type Basis = 'steady' | 'confident';

function NumField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  step = 1,
  hint,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}) {
  return (
    <label className="k-field">
      <span>{label}</span>
      <span className="k-input-wrap">
        {prefix && <span className="k-affix">{prefix}</span>}
        <input
          className="k-input"
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : ''}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
          style={suffix ? { paddingRight: 34 } : undefined}
        />
        {suffix && <span className="k-suffix">{suffix}</span>}
      </span>
      {hint && <small>{hint}</small>}
    </label>
  );
}

export default function FirePlanner() {
  const [inputs, setInputs] = useState<FireInputs>(DEFAULT_INPUTS);
  const [averages, setAverages] = useState<Averages | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [basis, setBasis] = useState<Basis>('confident');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    api
      .get<{ inputs: Partial<FireInputs> | null; averages: Averages }>('/fire')
      .then((r) => {
        setAverages(r.data.averages);
        if (r.data.inputs) {
          setInputs({ ...DEFAULT_INPUTS, ...r.data.inputs });
        } else if (r.data.averages.monthsCounted > 0) {
          // First visit: start from what the user's own transactions say.
          setInputs((i) => ({
            ...i,
            monthlyExpense: Math.round(r.data.averages.expense / 100) * 100 || i.monthlyExpense,
            monthlyIncome: Math.round(r.data.averages.income / 100) * 100,
          }));
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const set = (k: keyof FireInputs) => (n: number) => setInputs((i) => ({ ...i, [k]: n }));
  const deferred = useDeferredValue(inputs);
  const problem = validate(deferred);

  const results = useMemo(() => {
    if (problem) return null;
    const plan = buildPlan(deferred);
    if (!Number.isFinite(plan.monthlyInvestment)) return null;
    const steadyMc = monteCarlo(deferred, plan.monthlyInvestment);
    const confident = monthlyForConfidence(deferred, 0.85);
    return { plan, steadyMc, confident };
  }, [deferred, problem]);

  const chosenMonthly = results ? (basis === 'confident' && results.confident !== null ? results.confident : results.plan.monthlyInvestment) : 0;

  const view = useMemo(() => {
    if (!results) return null;
    const mc = monteCarlo(deferred, chosenMonthly);
    const acc = accumulate(deferred, chosenMonthly);
    const rows = acc.rows.map((r) => ({ ...r, progress: r.corpusEnd / results.plan.target.fireNumber }));
    return { mc, rows, totalInvested: acc.totalInvested };
  }, [results, deferred, chosenMonthly]);

  const currentSaving = averages && averages.monthsCounted > 0 ? averages.income - averages.expense : null;
  const retireAtCurrent = useMemo(
    () => (currentSaving !== null && !problem ? earliestRetirementAge(deferred, Math.max(currentSaving, 0)) : null),
    [currentSaving, deferred, problem],
  );

  const save = async () => {
    setSaving(true);
    setStatus(null);
    try {
      await api.put('/fire', inputs);
      setStatus({ kind: 'ok', text: 'Plan saved.' });
    } catch (err) {
      setStatus({ kind: 'error', text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const t = results?.plan.target;
  const firstYear = view?.rows[0];
  const buckets = firstYear ? suggestBuckets(firstYear.monthlyInvestment, firstYear.equityPct) : [];
  const visibleRows = view ? (showAll ? view.rows : view.rows.slice(0, 8)) : [];

  return (
    <main className="k-main" id="main">
      <div className="k-head">
        <div>
          <p className="k-eyebrow">Plan · Financial independence</p>
          <h1 className="k-h1">
            Your <span className="k-it">FIRE number</span>
          </h1>
          <p className="k-lead">
            How much you need to stop working at the age you choose, how much to invest each month to get there, and how likely the plan is to hold up
            when markets don't behave.
          </p>
        </div>
        <div className="k-glass k-rf k-cap k-toolbar">
          <button type="button" className="k-btn k-btn-primary k-press" onClick={save} disabled={saving || !!validate(inputs)}>
            {saving ? 'Saving…' : 'Save plan'}
          </button>
        </div>
      </div>

      {status && (
        <p className={`k-alert ${status.kind === 'ok' ? 'k-alert-ok' : 'k-alert-error'}`} role="status">
          {status.text}
        </p>
      )}

      <div className="k-row">
        {/* ---------- Inputs ---------- */}
        <section className="k-mat k-card" aria-labelledby="fire-in" style={{ flex: '1 1 300px', maxWidth: 420, minWidth: 0 }}>
          <h2 id="fire-in" className="k-h2" style={{ marginBottom: 16 }}>
            About you
          </h2>
          <div className="k-grid-form" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))' }}>
            <NumField label="Your age" value={inputs.currentAge} onChange={set('currentAge')} min={15} max={80} />
            <NumField label="Retire at" value={inputs.retirementAge} onChange={set('retirementAge')} min={20} max={85} />
            <NumField label="Plan until age" value={inputs.lifeExpectancy} onChange={set('lifeExpectancy')} min={50} max={110} />
          </div>
          <div className="k-grid-form" style={{ marginTop: 14, gridTemplateColumns: '1fr' }}>
            <NumField
              label="Monthly spending today"
              prefix="₹"
              value={inputs.monthlyExpense}
              onChange={set('monthlyExpense')}
              step={1000}
              hint={averages?.monthsCounted ? `Your average over ${averages.monthsCounted} month${averages.monthsCounted === 1 ? '' : 's'}: ${inr(averages.expense)}` : 'What you spend in a normal month, rent included.'}
            />
            <NumField label="Already saved for retirement" prefix="₹" value={inputs.currentCorpus} onChange={set('currentCorpus')} step={10000} hint="Mutual funds, stocks, EPF, PPF, NPS. Leave out your house and emergency fund." />
            <NumField
              label="Monthly take-home pay (optional)"
              prefix="₹"
              value={inputs.monthlyIncome}
              onChange={set('monthlyIncome')}
              step={1000}
              hint="Used only to show what share of your pay the plan needs."
            />
          </div>

          <h3 className="k-h2" style={{ fontSize: 19, margin: '24px 0 4px' }}>
            Assumptions
          </h3>
          <p style={{ margin: '0 0 14px', fontSize: 12.5, color: 'var(--k-muted)', lineHeight: 1.5 }}>
            Long-run averages, not predictions. The defaults are conservative for India: equity near the Nifty 50's long-term average, inflation at 6%.
          </p>
          <div className="k-grid-form" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))' }}>
            <NumField label="Inflation" suffix="%" value={inputs.inflation} onChange={set('inflation')} step={0.5} max={20} />
            <NumField label="Equity return" suffix="%" value={inputs.equityReturn} onChange={set('equityReturn')} step={0.5} max={30} />
            <NumField label="Debt return" suffix="%" value={inputs.debtReturn} onChange={set('debtReturn')} step={0.5} max={20} />
            <NumField label="Equity share now" suffix="%" value={inputs.equityNow} onChange={set('equityNow')} step={5} max={100} />
            <NumField label="Equity at retirement" suffix="%" value={inputs.equityAtRetirement} onChange={set('equityAtRetirement')} step={5} max={100} />
            <NumField label="Return after retiring" suffix="%" value={inputs.postRetirementReturn} onChange={set('postRetirementReturn')} step={0.5} max={20} />
            <NumField label="Raise SIP each year" suffix="%" value={inputs.stepUp} onChange={set('stepUp')} step={1} max={30} />
          </div>
          {!loaded && <p className="k-answer-meta">Loading your numbers…</p>}
        </section>

        {/* ---------- Results ---------- */}
        <div style={{ flex: '3 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {problem && (
            <p className="k-alert k-alert-error" role="alert">
              {problem}
            </p>
          )}
          {!problem && !results && (
            <p className="k-alert k-alert-error" role="alert">
              With these assumptions no monthly amount reaches the target. Try a later retirement age or lower spending.
            </p>
          )}

          {results && t && view && (
            <>
              <div className="k-mat k-kpis" aria-live="polite">
                <div className="k-kpi">
                  <p className="k-kpi-label">FIRE number at {inputs.retirementAge}</p>
                  <p className="k-kpi-value">{inrShort(t.fireNumber)}</p>
                  <p className="k-kpi-note">{inrShort(t.fireNumberToday)} in today's money</p>
                </div>
                <div className="k-kpi">
                  <p className="k-kpi-label">Spending in year one</p>
                  <p className="k-kpi-value">{inrShort(t.annualExpenseAtRetirement / 12)}</p>
                  <p className="k-kpi-note">a month, after {t.yearsToRetire} years of inflation</p>
                </div>
                <div className="k-kpi">
                  <p className="k-kpi-label">Years to go</p>
                  <p className="k-kpi-value">{t.yearsToRetire}</p>
                  <p className="k-kpi-note">then {t.yearsInRetirement} years of withdrawals</p>
                </div>
              </div>

              <section className="k-mat k-card" aria-labelledby="sip-h">
                <div className="k-card-head">
                  <h2 id="sip-h" className="k-h2">
                    Invest each month
                  </h2>
                  <PeriodSwitch
                    label="Plan to show"
                    options={[
                      { value: 'steady' as Basis, label: 'Avg' },
                      { value: 'confident' as Basis, label: '85%' },
                    ]}
                    value={basis}
                    onChange={setBasis}
                  />
                </div>
                <div className="k-kpis" style={{ margin: '0 -20px' }}>
                  <div className="k-kpi" style={{ opacity: basis === 'steady' ? 1 : 0.6 }}>
                    <p className="k-kpi-label">If markets paid the average every year</p>
                    <p className="k-kpi-value">{results.plan.alreadyThere ? '₹0' : inr(results.plan.monthlyInvestment)}</p>
                    <p className="k-kpi-note">
                      Lasts to {inputs.lifeExpectancy} in <strong className={results.steadyMc.successRate >= 0.8 ? 'k-good' : 'k-bad'}>{pct(results.steadyMc.successRate, 0)}</strong> of 1,000 simulated markets
                    </p>
                  </div>
                  <div className="k-kpi" style={{ opacity: basis === 'confident' ? 1 : 0.6 }}>
                    <p className="k-kpi-label">To be 85% confident</p>
                    <p className="k-kpi-value">{results.confident === null ? 'Out of reach' : inr(results.confident)}</p>
                    <p className="k-kpi-note">Survives most bad stretches, including a crash just before you retire</p>
                  </div>
                </div>
                <p style={{ margin: '14px 0 0', fontSize: 13, lineHeight: 1.55, color: 'var(--k-ink-3)' }}>
                  Start with <strong>{inr(chosenMonthly)}</strong> a month and raise it by {inputs.stepUp}% every year
                  {view.rows.length > 0 && <> (about {inr(view.rows[view.rows.length - 1].monthlyInvestment)} a month in your final year)</>}. You'd put in{' '}
                  {inrShort(view.totalInvested)} in total; growth does the rest.
                  {inputs.monthlyIncome > 0 && chosenMonthly > 0 && <> That's {pct(chosenMonthly / inputs.monthlyIncome, 0)} of your take-home pay today.</>}
                </p>
                {currentSaving !== null && (
                  <p className="k-alert k-alert-info" style={{ margin: '14px 0 0' }}>
                    {currentSaving > 0 ? (
                      <span>
                        Your transactions show you keep about <strong>{inr(currentSaving)}</strong> a month.{' '}
                        {retireAtCurrent
                          ? retireAtCurrent <= inputs.retirementAge
                            ? `Invested this way, you could retire at ${retireAtCurrent}.`
                            : `Invested this way, you could retire at about ${retireAtCurrent}, not ${inputs.retirementAge}.`
                          : 'At that rate, financial independence is out of reach before 75.'}
                      </span>
                    ) : (
                      <span>Your recent transactions show you spending as much as you earn, so there is nothing left to invest yet.</span>
                    )}
                  </p>
                )}
              </section>

              <section className="k-mat k-card" aria-labelledby="path-h">
                <div className="k-card-head">
                  <h2 id="path-h" className="k-h2">
                    Your money over time
                  </h2>
                  <span className="k-legend" aria-hidden="true">
                    <span>
                      <span className="k-dot" style={{ background: 'var(--k-c1)' }} />
                      Average returns
                    </span>
                    <span>
                      <span className="k-dot" style={{ background: 'rgba(176,100,116,.35)' }} />
                      8 in 10 markets
                    </span>
                  </span>
                </div>
                <LineChart
                  xs={view.mc.bands.map((b) => b.age)}
                  band={{ lower: view.mc.bands.map((b) => b.p10), upper: view.mc.bands.map((b) => b.p90), color: 'rgba(176,100,116,.18)', label: '10th–90th percentile' }}
                  series={[
                    {
                      key: 'steady',
                      label: 'Average returns',
                      color: 'var(--k-c1)',
                      width: 2.5,
                      values: (() => {
                        const acc = accumulate(deferred, chosenMonthly);
                        const vals: number[] = [deferred.currentCorpus, ...acc.rows.map((r) => r.corpusEnd)];
                        let c = acc.corpus;
                        let spend = t.annualExpenseAtRetirement;
                        for (let a = deferred.retirementAge; a < deferred.lifeExpectancy; a++) {
                          c = Math.max(c - spend, 0) * (1 + deferred.postRetirementReturn / 100);
                          spend *= 1 + deferred.inflation / 100;
                          vals.push(c);
                        }
                        return vals;
                      })(),
                    },
                    { key: 'median', label: 'Middle market', color: 'var(--k-c2)', dashed: true, values: view.mc.bands.map((b) => b.p50) },
                  ]}
                  target={{ value: t.fireNumber, label: `FIRE number ${inrShort(t.fireNumber)}`, color: 'var(--k-c-gold)' }}
                  marker={{ x: deferred.retirementAge, label: `Retire at ${deferred.retirementAge}` }}
                  formatX={(a) => String(a)}
                  formatY={inrShort}
                  yMin={0}
                  ariaLabel={`Projected savings by age. With average returns, savings reach ${inrShort(t.fireNumber)} at ${deferred.retirementAge} and run down to zero by ${deferred.lifeExpectancy}. In simulated markets the plan lasts in ${pct(view.mc.successRate, 0)} of cases.`}
                  tooltip={(k) => {
                    const b = view.mc.bands[k];
                    return (
                      <>
                        <p className="k-tip-title">Age {b.age}</p>
                        <p>
                          <span>Bad markets (1 in 10)</span>
                          <span>{inrShort(b.p10)}</span>
                        </p>
                        <p>
                          <span>Middle market</span>
                          <span>{inrShort(b.p50)}</span>
                        </p>
                        <p>
                          <span>Good markets (1 in 10)</span>
                          <span>{inrShort(b.p90)}</span>
                        </p>
                      </>
                    );
                  }}
                />
                <p style={{ margin: '10px 0 0', fontSize: 12.5, color: 'var(--k-muted)', lineHeight: 1.5 }}>
                  With this plan your money lasts to {inputs.lifeExpectancy} in <strong>{pct(view.mc.successRate, 0)}</strong> of 1,000 simulated markets
                  {view.mc.medianDepletionAge && view.mc.successRate < 1 && <>; when it doesn't, it typically runs out around {view.mc.medianDepletionAge}</>}. The shaded band is
                  where 8 in 10 of those markets ended up.
                </p>
              </section>

              <section className="k-mat" aria-labelledby="yy-h" style={{ overflow: 'hidden' }}>
                <div className="k-card-head" style={{ padding: '20px 24px 0', marginBottom: 12 }}>
                  <h2 id="yy-h" className="k-h2">
                    Year by year
                  </h2>
                  <span className="k-pill k-pill-gold">{basis === 'confident' ? '85% plan' : 'Average-returns plan'}</span>
                </div>
                <div className="k-table-wrap">
                  <table className="k-table" style={{ minWidth: 720 }}>
                    <thead>
                      <tr>
                        <th scope="col">Age</th>
                        <th scope="col" className="k-num">
                          Invest / month
                        </th>
                        <th scope="col" className="k-num">
                          Equity
                        </th>
                        <th scope="col" className="k-num">
                          Debt
                        </th>
                        <th scope="col" className="k-num">
                          Expected return
                        </th>
                        <th scope="col" className="k-num">
                          Corpus at year end
                        </th>
                        <th scope="col" style={{ width: 130 }}>
                          Progress
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRows.map((r) => (
                        <tr key={r.year}>
                          <th scope="row">{r.age}</th>
                          <td className="k-num">{inr(r.monthlyInvestment)}</td>
                          <td className="k-num">
                            {inr(r.equityMonthly)} <span style={{ color: 'var(--k-faint)', fontSize: 12 }}>{Math.round(r.equityPct)}%</span>
                          </td>
                          <td className="k-num">{inr(r.debtMonthly)}</td>
                          <td className="k-num">{r.expectedReturn.toFixed(1)}%</td>
                          <td className="k-num">{inrShort(r.corpusEnd)}</td>
                          <td>
                            <div className="k-track" role="img" aria-label={`${Math.round(r.progress * 100)}% of the FIRE number`}>
                              <div style={{ width: `${Math.min(r.progress, 1) * 100}%` }} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {view.rows.length > 8 && (
                  <div style={{ padding: '12px 24px 18px' }}>
                    <button type="button" className="k-link-btn" onClick={() => setShowAll((s) => !s)} aria-expanded={showAll}>
                      {showAll ? 'Show fewer years' : `Show all ${view.rows.length} years`}
                    </button>
                  </div>
                )}
              </section>

              <div className="k-row">
                <section className="k-mat k-card" aria-labelledby="where-h" style={{ flex: '1 1 320px', minWidth: 0 }}>
                  <h2 id="where-h" className="k-h2" style={{ marginBottom: 6 }}>
                    Where this year's money could go
                  </h2>
                  <p style={{ margin: '0 0 16px', fontSize: 12.5, color: 'var(--k-muted)', lineHeight: 1.5 }}>
                    An example split of {inr(firstYear?.monthlyInvestment ?? 0)} a month. Educational, not a recommendation of specific funds.
                  </p>
                  <ul className="k-bars">
                    {buckets.map((b) => (
                      <li key={b.name}>
                        <div className="k-bars-row">
                          <span>{b.name}</span>
                          <span>{inr(b.monthly)}</span>
                        </div>
                        <div className="k-track" aria-hidden="true">
                          <div style={{ width: `${(b.monthly / (firstYear?.monthlyInvestment || 1)) * 100}%` }} />
                        </div>
                        <small style={{ color: 'var(--k-muted)', fontSize: 12 }}>{b.note}</small>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="k-mat k-card" aria-labelledby="first-h" style={{ flex: '1 1 260px', minWidth: 0 }}>
                  <h2 id="first-h" className="k-h2" style={{ marginBottom: 12 }}>
                    Before you start
                  </h2>
                  <ol style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6, fontSize: 13.5, color: 'var(--k-ink-2)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <li>
                      Keep an emergency fund of about <strong>{inr(inputs.monthlyExpense * 6)}</strong> (6 months of spending) in a savings account or liquid fund.
                    </li>
                    <li>Get term life cover if anyone depends on you, and health insurance that does not rely only on your employer.</li>
                    <li>Clear high-interest debt such as credit cards and personal loans first; no investment reliably beats 36% interest.</li>
                    <li>Automate the SIP for the day after payday, and raise it when your salary goes up.</li>
                  </ol>
                </section>
              </div>

              <section className="k-mat k-card" aria-labelledby="why-h">
                <h2 id="why-h" className="k-h2" style={{ marginBottom: 10 }}>
                  Can anyone predict the market for 20 years?
                </h2>
                <div style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--k-ink-2)', display: 'grid', gap: 10, maxWidth: 760 }}>
                  <p style={{ margin: 0 }}>
                    No. Nobody can say what the Nifty will do next year, let alone over 20. A fixed yearly return is a useful planning tool, but real returns
                    swing: Indian equities have had years of +70% and −50%. What matters most is the <em>order</em> of those years. A crash just before or
                    just after you retire hurts far more than the same crash early on.
                  </p>
                  <p style={{ margin: 0 }}>
                    That is why this planner shows two numbers. The <strong>average</strong> plan assumes the same return every year. The <strong>85%</strong>{' '}
                    plan runs your plan through 1,000 random market histories (equity swinging about 18% a year around its average) and finds the monthly
                    amount that still lasts in 85% of them.
                  </p>
                  <p style={{ margin: 0 }}>
                    Treat it as a compass, not a GPS: revisit it every year with your real numbers, and cut spending or work a little longer if markets have
                    been poor. Kosh is not a SEBI-registered adviser, and nothing here is investment advice.
                  </p>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
