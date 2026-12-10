import type { SparkPoint } from "@/lib/types";

export function Sparkline({
  points,
  className = "",
}: {
  points: SparkPoint[];
  className?: string;
}) {
  if (points.length < 2) return null;

  const w = 320;
  const h = 72;
  const pad = 2;
  const xs = points.map((p) => p.t);
  const ys = points.flatMap((p) => [p.you, p.twin]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const dx = maxX - minX || 1;
  const dy = maxY - minY || 1;

  const toX = (t: number) => pad + ((t - minX) / dx) * (w - pad * 2);
  const toY = (v: number) => h - pad - ((v - minY) / dy) * (h - pad * 2);

  const path = (key: "you" | "twin") =>
    points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${toX(p.t).toFixed(1)} ${toY(p[key]).toFixed(1)}`)
      .join(" ");

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      aria-hidden
      role="img"
    >
      <path d={path("twin")} fill="none" stroke="#7a7368" strokeWidth="1.2" />
      <path d={path("you")} fill="none" stroke="#14120f" strokeWidth="1.6" />
    </svg>
  );
}
