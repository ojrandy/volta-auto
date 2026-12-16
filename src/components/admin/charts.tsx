import type { Point } from "@/lib/admin-stats";

/** Dependency-free SVG charts, rendered on the server. Every chart has a text alternative. */

export function AreaChart({ data, label }: { data: Point[]; label: string }) {
  const W = 640, H = 250, L = 34, R = 10, T = 14, B = 28;
  const n = data.length;
  const max = Math.max(...data.map((d) => d.value));
  const top = Math.max(4, Math.ceil(max / 4) * 4);
  const x = (i: number) => L + (i * (W - L - R)) / Math.max(1, n - 1);
  const y = (v: number) => T + (H - T - B) * (1 - v / top);
  const pts = data.map((d, i) => [x(i), y(d.value)] as const);
  // Horizontal-tangent cubic segments: smooth without overshooting the data.
  const line = pts.map(([px, py], i) => (i === 0 ? `M${px},${py}` : `C${(pts[i - 1][0] + px) / 2},${pts[i - 1][1]} ${(pts[i - 1][0] + px) / 2},${py} ${px},${py}`)).join(" ");
  const area = `${line} L${x(n - 1)},${H - B} L${x(0)},${H - B} Z`;
  const ticks = [0, 1, 2, 3, 4].map((k) => (top / 4) * k);
  const labelAt = [0, Math.round((n - 1) / 3), Math.round(((n - 1) * 2) / 3), n - 1];
  const total = data.reduce((a, b) => a + b.value, 0);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}: ${total} in the last ${n} days`} className="h-auto w-full">
      <defs>
        <linearGradient id="admin-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--admin-chart-1)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--admin-chart-1)" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray={t === 0 ? undefined : "3 4"} />
          <text x={L - 8} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t}</text>
        </g>
      ))}
      <path d={area} fill="url(#admin-area)" />
      <path d={line} fill="none" stroke="var(--admin-chart-1)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {labelAt.map((i) => (
        <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} className="fill-muted-foreground text-[10px]">{data[i].label}</text>
      ))}
      {pts.map(([px, py], i) => (
        <g key={i}>
          <circle cx={px} cy={py} r="9" fill="transparent"><title>{`${data[i].label}: ${data[i].value}`}</title></circle>
          {i === n - 1 && <circle cx={px} cy={py} r="4" fill="var(--card)" stroke="var(--admin-chart-1)" strokeWidth="2.5" />}
        </g>
      ))}
    </svg>
  );
}

const BAR_COLORS = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-1/60"];

export function BarList({ items }: { items: Point[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-4">
      {items.map((it, i) => (
        <li key={it.label}>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-medium capitalize">{it.label.toLowerCase()}</span>
            <span className="tabular-nums text-muted-foreground">{it.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted" role="presentation">
            <div className={`h-full rounded-full ${BAR_COLORS[i % BAR_COLORS.length]}`} style={{ width: `${(it.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

const SEGMENT_STROKES = ["var(--admin-chart-1)", "var(--admin-chart-2)", "var(--admin-chart-3)", "var(--admin-chart-4)"];

export function Donut({ items, centerLabel }: { items: Point[]; centerLabel: string }) {
  const R = 52, C = 2 * Math.PI * R;
  const total = items.reduce((a, b) => a + b.value, 0);
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 140 140" role="img" aria-label={`${centerLabel}: ${items.map((i) => `${i.label} ${i.value}`).join(", ")}`} className="size-36 shrink-0">
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--muted)" strokeWidth="16" />
        {total > 0 &&
          items.map((it, i) => {
            const len = (it.value / total) * C;
            const seg = <circle key={it.label} cx="70" cy="70" r={R} fill="none" stroke={SEGMENT_STROKES[i % 4]} strokeWidth="16" strokeDasharray={`${Math.max(0, len - 2)} ${C - Math.max(0, len - 2)}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)" />;
            offset += len;
            return seg;
          })}
        <text x="70" y="68" textAnchor="middle" className="fill-foreground text-[22px] font-semibold">{total}</text>
        <text x="70" y="84" textAnchor="middle" className="fill-muted-foreground text-[9px]">{centerLabel}</text>
      </svg>
      <ul className="min-w-32 flex-1 space-y-2.5 text-sm">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 capitalize"><span className="size-2.5 rounded-full" style={{ background: SEGMENT_STROKES[i % 4] }} />{it.label.toLowerCase()}</span>
            <span className="tabular-nums text-muted-foreground">{it.value}{total ? ` · ${Math.round((it.value / total) * 100)}%` : ""}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
