"use client";

import { useState } from "react";
import { DemandChart } from "./charts/DemandChart";
import { ScarcityChart } from "./charts/ScarcityChart";
import type { SearchResponse, Venue } from "@/lib/types";

/**
 * Everything the CLI printed to stdout, laid out so it can be read at a glance:
 * the pipeline counters, the booking recommendation, the ranked venues, and the
 * two charts that used to be saved as PNGs.
 */
export function Results({ data }: { data: SearchResponse }) {
  const [showAll, setShowAll] = useState(false);

  const { venues, recommendations, rankingBasis, timeAdvice, params } = data;
  const threshold = params.partySize >= 6 ? 80 : 90;

  const notices = data.notices.length > 0 && (
    <div className="alert is-info">
      <span className="alert-icon" aria-hidden="true">
        !
      </span>
      <div>
        {data.notices.map((n, i) => (
          <div key={i}>{n}</div>
        ))}
      </div>
    </div>
  );

  if (venues.length === 0) {
    return (
      <div className="stack">
        {notices}
        <div className="panel">
          <div className="empty">
            <h3>No venues matched that search</h3>
            <p>
              Try widening the price filter, choosing a different cuisine, or adding more
              zip codes.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const rows = showAll ? venues : recommendations;

  return (
    <div className="stack">
      {notices}

      <div className="stat-row">
        <div className="stat">
          <div className="label">Unique venues</div>
          <div className="value">{venues.length}</div>
          <div className="foot">after deduplication</div>
        </div>
        <div className="stat">
          <div className="label">Records ingested</div>
          <div className="value">{data.rawCount}</div>
          <div className="foot">raw from {params.zips.length} zip queries</div>
        </div>
        <div className="stat">
          <div className="label">Duplicates removed</div>
          <div className="value">{data.duplicatesRemoved}</div>
          <div className="foot">
            {data.rawCount > 0
              ? `${Math.round((data.duplicatesRemoved / data.rawCount) * 100)}% of intake`
              : "—"}
          </div>
        </div>
        <div className="stat">
          <div className="label">Zips covered</div>
          <div className="value">{data.zipCounts.length}</div>
          <div className="foot">with at least one venue</div>
        </div>
      </div>

      {timeAdvice && (
        <div className={`hero${timeAdvice.saturated ? " is-saturated" : ""}`}>
          <div className="hero-figure">{timeAdvice.time}</div>
          <div className="hero-body">
            <div className="label">
              {timeAdvice.saturated ? "Least competitive slot" : "Recommended booking time"}
            </div>
            <p>{timeAdvice.message}</p>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-head">
          <h2>{showAll ? `All ${venues.length} venues` : "Top recommendations"}</h2>
          <p className="sub">
            {rankingBasis === "review_count" ? (
              <>
                Party of {params.partySize} — ranked by review volume as a capacity proxy.
                A high-volume room is far likelier to seat a large group than a small
                high-rated one.
              </>
            ) : (
              <>Party of {params.partySize} — ranked by rating.</>
            )}
          </p>
        </div>
        <div className="panel-body">
          <div className="table-scroll">
            <VenueTable rows={rows} showRank={!showAll} />
          </div>
          {venues.length > recommendations.length && (
            <button className="btn-text" type="button" onClick={() => setShowAll((s) => !s)}>
              {showAll
                ? "Show top 5 only"
                : `Show all ${venues.length} venues in the dataset`}
            </button>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Demand analysis</h2>
          <p className="sub">
            Where the supply is thin, and when the tables actually free up.
          </p>
        </div>
        <div className="panel-body">
          <div className="chart-grid">
            <ScarcityChart data={data.zipCounts} />
            <DemandChart
              data={data.demandCurve}
              threshold={threshold}
              recommendedTime={timeAdvice?.time}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function VenueTable({ rows, showRank }: { rows: Venue[]; showRank: boolean }) {
  return (
    <table>
      <thead>
        <tr>
          {showRank && (
            <th scope="col">
              <span className="visually-hidden">Rank</span>
            </th>
          )}
          <th scope="col">Venue</th>
          <th scope="col" className="num">
            Rating
          </th>
          <th scope="col" className="num">
            Reviews
          </th>
          <th scope="col">Price</th>
          <th scope="col">Zip</th>
          <th scope="col">Categories</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((v, i) => (
          <tr key={v.id}>
            {showRank && (
              <td>
                <span className="rank">{i + 1}</span>
              </td>
            )}
            <td className="name">{v.name}</td>
            <td className="num">
              <span className="stars">{v.rating.toFixed(1)}</span>
            </td>
            <td className="num">{v.reviewCount.toLocaleString()}</td>
            <td>{v.price ? <span className="pill">{v.price}</span> : "—"}</td>
            <td className="num" style={{ textAlign: "left" }}>
              {v.zipCode}
            </td>
            <td>{v.categories || "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
