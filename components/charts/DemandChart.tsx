"use client";

import { useState } from "react";
import type { DemandPoint } from "@/lib/types";
import { niceTicks, toPercent } from "./chart-utils";

const W = 520;
const H = 300;
const M = { top: 26, right: 20, bottom: 42, left: 40 };
const INNER_W = W - M.left - M.right;
const INNER_H = H - M.top - M.bottom;

type Props = {
  data: DemandPoint[];
  /** Occupancy ceiling above which a slot is unbookable for this party size. */
  threshold: number;
  /** The slot suggest_optimal_time() picked, direct-labelled on the line. */
  recommendedTime?: string;
};

/**
 * Hourly reservation demand for the selected cuisine — the web replacement for
 * visualize_peak_demand()'s matplotlib line chart.
 *
 * The reference line is the party-size threshold (80% for groups of 6+, 90%
 * otherwise), so the reader can see *why* a slot was recommended rather than
 * taking the recommendation on faith.
 */
export function DemandChart({ data, threshold, recommendedTime }: Props) {
  const [hover, setHover] = useState<number | null>(null);

  if (data.length === 0) return null;

  const ticks = niceTicks(100, 4);
  const x = (i: number) =>
    data.length === 1 ? M.left + INNER_W / 2 : M.left + (i / (data.length - 1)) * INNER_W;
  const y = (v: number) => M.top + INNER_H - (v / 100) * INNER_H;

  const linePath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(d.occupancy)}`).join(" ");
  const areaPath =
    `${linePath} L ${x(data.length - 1)} ${M.top + INNER_H} L ${x(0)} ${M.top + INNER_H} Z`;

  const recIndex = recommendedTime ? data.findIndex((d) => d.time === recommendedTime) : -1;
  const active = hover !== null ? data[hover] : null;

  return (
    <figure className="chart-figure">
      <div className="chart-wrap">
        <svg
          className="chart-svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Line chart of estimated occupancy by time slot. ${data
            .map((d) => `${d.time}: ${Math.round(d.occupancy)} percent`)
            .join(", ")}.`}
        >
          {ticks.map((t) => (
            <line
              key={t}
              className="grid-line"
              x1={M.left}
              x2={M.left + INNER_W}
              y1={y(t)}
              y2={y(t)}
            />
          ))}

          {ticks.map((t) => (
            <text key={t} className="tick" x={M.left - 9} y={y(t) + 4} textAnchor="end">
              {t}%
            </text>
          ))}

          <path className="series-area" d={areaPath} />

          {/* Party-size availability threshold. */}
          <line
            className="ref-line"
            x1={M.left}
            x2={M.left + INNER_W}
            y1={y(threshold)}
            y2={y(threshold)}
          />
          <text className="ref-label" x={M.left + INNER_W} y={y(threshold) - 6} textAnchor="end">
            {threshold}% booking threshold
          </text>

          <path className="series-line" d={linePath} />

          {hover !== null && (
            <line
              className="crosshair"
              x1={x(hover)}
              x2={x(hover)}
              y1={M.top}
              y2={M.top + INNER_H}
            />
          )}

          {data.map((d, i) => (
            <circle
              key={d.time}
              className="marker"
              cx={x(i)}
              cy={y(d.occupancy)}
              r={hover === i || recIndex === i ? 5.5 : 4}
            />
          ))}

          {recIndex >= 0 && (
            <text
              className="direct-label"
              x={x(recIndex)}
              y={y(data[recIndex].occupancy) - 14}
              textAnchor={recIndex === data.length - 1 ? "end" : "middle"}
            >
              Best · {Math.round(data[recIndex].occupancy)}%
            </text>
          )}

          {data.map((d, i) => (
            <text key={d.time} className="tick" x={x(i)} y={M.top + INNER_H + 18} textAnchor="middle">
              {d.time}
            </text>
          ))}

          {/* Full-height hit bands: markers alone are too small to hover reliably. */}
          {data.map((d, i) => {
            const bandW = INNER_W / data.length;
            return (
              <rect
                key={`hit-${d.time}`}
                className="hit"
                x={M.left + bandW * i}
                y={M.top}
                width={bandW}
                height={INNER_H}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            );
          })}
        </svg>

        {active && (
          <div
            className="tooltip"
            style={{ left: toPercent(x(hover!), W), top: toPercent(y(active.occupancy), H) }}
          >
            <div className="t-title">{active.time}</div>
            <div className="t-row">
              <span className="swatch" />
              {Math.round(active.occupancy)}% booked
            </div>
            <div className="t-row" style={{ color: "var(--text-muted)" }}>
              {active.occupancy < threshold ? "Within your threshold" : "Above your threshold"}
            </div>
          </div>
        )}
      </div>

      <figcaption>
        Estimated occupancy by time slot. Points below the dashed line still have real
        availability for your party size.
      </figcaption>
    </figure>
  );
}
