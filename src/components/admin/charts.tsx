"use client";

import { useEffect, useRef } from "react";
import { ArcElement, BarController, BarElement, CategoryScale, Chart, DoughnutController, Filler, Legend, LinearScale, LineController, LineElement, PointElement, Tooltip, type ChartConfiguration } from "chart.js";
import type { Point } from "@/lib/admin-stats";

Chart.register(ArcElement, BarController, BarElement, CategoryScale, DoughnutController, Filler, Legend, LinearScale, LineController, LineElement, PointElement, Tooltip);

export type ChartKind = "line" | "bar" | "doughnut";

/** Chart.js chart in the theme's colours. The same numbers are listed for screen readers. */
export function AdminChart({ kind, data, label }: { kind: ChartKind; data: Point[]; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const css = getComputedStyle(canvas);
    const color = (name: string) => css.getPropertyValue(name).trim();
    const palette = [1, 2, 3, 4].map((n) => color(`--admin-chart-${n}`));
    const red = palette[0];
    const grid = { color: color("--border") };
    const ticks = { color: color("--muted-foreground"), precision: 0 };
    const labels = data.map((d) => d.label);
    const values = data.map((d) => d.value);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const common = { responsive: true, maintainAspectRatio: false, ...(still && { animation: false as const }) };
    const horizontal = kind === "bar";

    const config: ChartConfiguration =
      kind === "doughnut"
        ? { type: "doughnut", data: { labels, datasets: [{ data: values, backgroundColor: palette, borderColor: color("--card"), borderWidth: 2 }] }, options: { ...common, plugins: { legend: { position: "right", labels: { color: ticks.color, usePointStyle: true } } } } }
        : {
            type: kind,
            data: {
              labels,
              datasets: [{ label, data: values, borderColor: red, backgroundColor: kind === "line" ? `${red}22` : red, fill: kind === "line", tension: 0.3, cubicInterpolationMode: "monotone", pointRadius: 0, pointHoverRadius: 5, borderWidth: kind === "line" ? 2.5 : 0 }],
            },
            options: {
              ...common,
              indexAxis: horizontal ? "y" : "x",
              interaction: { mode: "index", intersect: false, axis: horizontal ? "y" : "x" },
              plugins: { legend: { display: false } },
              scales: {
                x: { beginAtZero: true, grid: horizontal ? grid : { display: false }, ticks: horizontal ? ticks : { ...ticks, maxTicksLimit: 6, maxRotation: 0 } },
                y: { beginAtZero: true, grid: horizontal ? { display: false } : grid, ticks: horizontal ? { color: ticks.color, autoSkip: false } : ticks },
              },
            },
          };

    const chart = new Chart(canvas, config);
    return () => chart.destroy();
  }, [kind, data, label]);

  return (
    <div className="relative h-60">
      <canvas ref={ref} role="img" aria-label={label} />
      <ul className="sr-only">
        {data.map((d) => <li key={d.label}>{d.label}: {d.value}</li>)}
      </ul>
    </div>
  );
}
