"use client";

import { useState } from "react";
import { PRICE_LABELS, SUPPORTED_CUISINES } from "@/lib/demand";
import { SAMPLE_ZIPS } from "@/lib/sample-data";
import type { Cuisine, SearchParams, TimeWindow } from "@/lib/types";

type Props = {
  onSearch: (params: SearchParams) => void;
  loading: boolean;
};

const WINDOWS: { value: TimeWindow; label: string }[] = [
  { value: "all", label: "All day" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
];

const PRICES: { value: string | null; label: string }[] = [
  { value: null, label: "Any" },
  { value: "1", label: PRICE_LABELS["1"] },
  { value: "2", label: PRICE_LABELS["2"] },
  { value: "3", label: PRICE_LABELS["3"] },
  { value: "4", label: PRICE_LABELS["4"] },
];

/**
 * The GUI equivalent of get_user_inputs() — the same five parameters the CLI
 * prompted for, but all visible at once and validated as you type instead of
 * one blocking prompt at a time.
 */
export function SearchForm({ onSearch, loading }: Props) {
  const [zips, setZips] = useState<string[]>([...SAMPLE_ZIPS]);
  const [zipDraft, setZipDraft] = useState("");
  const [cuisine, setCuisine] = useState<Cuisine>("sushi");
  const [partySize, setPartySize] = useState(6);
  const [price, setPrice] = useState<string | null>(null);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("all");
  const [zipError, setZipError] = useState<string | null>(null);

  function commitZips(text: string): string[] {
    const candidates = text
      .split(/[,\s]+/)
      .map((z) => z.trim())
      .filter(Boolean);
    const valid: string[] = [];
    let sawInvalid = false;

    for (const c of candidates) {
      if (/^\d{5}$/.test(c)) valid.push(c);
      else sawInvalid = true;
    }
    setZipError(sawInvalid ? "Zip codes must be exactly 5 digits." : null);
    return valid;
  }

  function addFromDraft() {
    if (!zipDraft.trim()) return;
    const added = commitZips(zipDraft);
    if (added.length > 0) {
      setZips((prev) => [...new Set([...prev, ...added])].slice(0, 12));
      setZipDraft("");
    }
  }

  function handleZipKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === "," || e.key === " ") {
      e.preventDefault();
      addFromDraft();
    } else if (e.key === "Backspace" && zipDraft === "" && zips.length > 0) {
      setZips((prev) => prev.slice(0, -1));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Fold in anything still sitting in the draft box so a user who typed a zip
    // and hit Search without pressing Enter doesn't silently lose it.
    const pending = zipDraft.trim() ? commitZips(zipDraft) : [];
    const finalZips = [...new Set([...zips, ...pending])];

    if (finalZips.length === 0) {
      setZipError("Enter at least one zip code.");
      return;
    }
    setZips(finalZips);
    setZipDraft("");
    onSearch({ zips: finalZips, cuisine, partySize, price, timeWindow });
  }

  const isLargeGroup = partySize >= 6;

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <div className="panel-head">
        <h2>Search parameters</h2>
        <p className="sub">
          Aggregates venue availability across zip codes, then ranks by what actually
          matters for your party size.
        </p>
      </div>

      <div className="panel-body">
        <div className="form-grid">
          <div className="field span-6">
            <label htmlFor="zip-input">Zip codes</label>
            <input
              id="zip-input"
              className="input"
              value={zipDraft}
              onChange={(e) => setZipDraft(e.target.value)}
              onKeyDown={handleZipKeyDown}
              onBlur={addFromDraft}
              placeholder="Type a 5-digit zip, then Enter"
              inputMode="numeric"
              autoComplete="off"
            />
            {zips.length > 0 && (
              <div className="chips">
                {zips.map((z) => (
                  <span className="chip" key={z}>
                    {z}
                    <button
                      type="button"
                      onClick={() => setZips((prev) => prev.filter((p) => p !== z))}
                      aria-label={`Remove zip ${z}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
            <span className="hint">
              {zipError ? (
                <span role="alert" style={{ color: "var(--critical)" }}>
                  {zipError}
                </span>
              ) : (
                <>Sample data covers {SAMPLE_ZIPS.join(", ")}. Up to 12 zips per search.</>
              )}
            </span>
          </div>

          <div className="field span-3">
            <label htmlFor="cuisine">Cuisine</label>
            <select
              id="cuisine"
              className="select"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value as Cuisine)}
            >
              {SUPPORTED_CUISINES.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="field span-3">
            <label htmlFor="party">Party size</label>
            <input
              id="party"
              className="input"
              type="number"
              min={1}
              max={100}
              value={partySize}
              onChange={(e) => setPartySize(Math.max(1, Number(e.target.value) || 1))}
            />
            <span className="hint">
              {isLargeGroup
                ? "Large group — ranking by capacity."
                : "Small group — ranking by rating."}
            </span>
          </div>

          <div className="field span-6">
            <label id="price-label">Price</label>
            <div className="segmented" role="group" aria-labelledby="price-label">
              {PRICES.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  aria-pressed={price === p.value}
                  onClick={() => setPrice(p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field span-6">
            <label id="window-label">Dining window</label>
            <div className="segmented" role="group" aria-labelledby="window-label">
              {WINDOWS.map((w) => (
                <button
                  key={w.value}
                  type="button"
                  aria-pressed={timeWindow === w.value}
                  onClick={() => setTimeWindow(w.value)}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="actions">
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading && <span className="spinner" aria-hidden="true" />}
            {loading ? "Analyzing…" : "Run analysis"}
          </button>
          <span className="hint">
            {zips.length} zip{zips.length === 1 ? "" : "s"} · party of {partySize} ·{" "}
            {cuisine}
            {price ? ` · ${PRICE_LABELS[price]}` : ""}
          </span>
        </div>
      </div>
    </form>
  );
}
