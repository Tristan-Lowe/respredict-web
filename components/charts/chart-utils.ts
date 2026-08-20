/**
 * Small helpers shared by the hand-rolled SVG charts.
 *
 * These charts are drawn directly rather than through a chart library so the
 * mark specs (24px bar cap, 4px rounded data-end square at the baseline, 2px
 * line, 2px surface ring on markers) are exact rather than approximated.
 */

/**
 * A column with a rounded top and square corners at the baseline — the data-end
 * is rounded, the baseline end is not, so the bar visibly grows from the axis.
 */
export function columnPath(x: number, y: number, w: number, h: number, r = 4): string {
  if (h <= 0) return "";
  const radius = Math.min(r, w / 2, h);
  return [
    `M ${x} ${y + h}`,
    `L ${x} ${y + radius}`,
    `Q ${x} ${y} ${x + radius} ${y}`,
    `L ${x + w - radius} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + radius}`,
    `L ${x + w} ${y + h}`,
    "Z",
  ].join(" ");
}

/** Axis ticks rounded to clean numbers, always including zero. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0];
  const rawStep = max / count;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const ticks: number[] = [];
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(Math.round(v * 100) / 100);
  return ticks;
}

/** Converts a point in viewBox space to a percentage offset for HTML overlays. */
export function toPercent(value: number, extent: number): string {
  return `${(value / extent) * 100}%`;
}
