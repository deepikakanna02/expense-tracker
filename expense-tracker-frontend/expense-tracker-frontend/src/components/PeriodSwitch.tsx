interface Props<T extends string | number> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}

/** Segmented control with a sliding glass lens. */
export default function PeriodSwitch<T extends string | number>({ options, value, onChange, label }: Props<T>) {
  const idx = Math.max(options.findIndex((o) => o.value === value), 0);
  return (
    <div role="group" aria-label={label} className="k-seg">
      <span aria-hidden="true" className="k-seg-lens" style={{ transform: `translateX(${idx * 100}%)` }} />
      {options.map((o) => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
