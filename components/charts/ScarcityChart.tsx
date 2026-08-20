"use client";

import { useState } from "react";
import type { ZipCount } from "@/lib/types";
import { columnPath, niceTicks, toPercent } from "./chart-utils";

const W = 520;
const H = 300;
const M = { top: 26, right: 14, bottom: 42, left: 38 };
const INNER_W = W - M.left - M.right;
const INNER_H = H - M.top - M.bottom;
const MAX_BAR = 24;

/**
 * Venue count per zip code — the web replacement for
 * visualize_scarcity_by_zip()'s matplotlib bar chart.
 *
 * Single series, so no legend: the caption says what is plotted. Every column
 * carries its value on the cap, which is the secondary encoding that keeps the
 * chart readable without relying on the fill color.
 */
export function ScarcityChart({ data }: { data: ZipCount[] }) {
  const [hover, setHover] = useState<number | null>(null);

  if (data.length === 0) return null;

  const max = Math.max(...data.map((d) => d.count));
  const ticks = niceTicks(max);
  const scaleMax = ticks[ticks.length - 1] || 1;

  const band = INNER_W / data.length;
  const barW = Math.min(MAX_BAR, band * 0.55);

  const y = (v: number) => M.top + INNER_H - (v / scaleMax) * INNER_H;

  const scarcest = data.reduce((a, b) => (a.count <= b.count ? a : b));
  const active = hover !== null ? data[hover] : null;

  return (
    <figure className="chart-figure">
      <div className="chart-wrap">
        <svg
          className="chart-svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Bar chart of available venues per zip code. ${data
            .map((d) => `${d.zipCode}: ${d.count}`)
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
              {t}
            </text>
          ))}

          <line
            className="axis-line"
            x1={M.left}
            x2={M.left + INNER_W}
            y1={M.top + INNER_H}
            y2={M.top + INNER_H}
          />

          {data.map((d, i) => {
            const cx = M.left + band * i + band / 2;
            const barX = cx - barW / 2;
            const barY = y(d.count);
            const barH = M.top + INNER_H - barY;
            const dimmed = hover !== null && hover !== i;

            return (
              <g key={d.zipCode}>
                <path
                  className={`bar${dimmed ? " dim" : ""}`}
                  d={columnPath(barX, barY, barW, barH)}
                />
                <text className="direct-label" x={cx} y={barY - 8} textAnchor="middle">
                  {d.count}
                </text>
                <text className="tick" x={cx} y={M.top + INNER_H + 18} textAnchor="middle">
                  {d.zipCode}
                </text>
                {/* Hit target spans the full band so hovering never misses a thin bar. */}
                <rect
                  className="hit"
                  x={M.left + band * i}
                  y={M.top}
                  width={band}
                  height={INNER_H}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                />
              </g>
            );
          })}
        </svg>

        {active && (
          <div
            className="tooltip"
            style={{
              left: toPercent(M.left + band * hover! + band / 2, W),
              top: toPercent(y(active.count), H),
            }}
          >
            <div className="t-title">{active.zipCode}</div>
            <div className="t-row">
              <span className="swatch" />
              {active.count} venue{active.count === 1 ? "" : "s"}
            </div>
          </div>
        )}
      </div>

      <figcaption>
        Available venues by zip code.{" "}
        {data.length > 1 && (
          <>
            <strong>{scarcest.zipCode}</strong> is the scarcest at {scarcest.count} venue
            {scarcest.count === 1 ? "" : "s"} — expect the tightest availability there.
          </>
        )}
      </figcaption>
    </figure>
  );
}
