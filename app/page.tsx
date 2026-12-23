"use client";

import { useEffect, useState } from "react";
import { Results } from "@/components/Results";
import { SearchForm } from "@/components/SearchForm";
import { SAMPLE_ZIPS } from "@/lib/sample-data";
import type { SearchParams, SearchResponse } from "@/lib/types";

const REPO_URL = "https://github.com/Tristan-Lowe/ResPredict";

export default function Home() {
  const [data, setData] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ranOnce, setRanOnce] = useState(false);

  async function runSearch(params: SearchParams) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body?.error ?? "Search failed. Please try again.");
        setData(null);
      } else {
        setData(body as SearchResponse);
      }
    } catch {
      setError("Could not reach the analysis endpoint. Check your connection and retry.");
      setData(null);
    } finally {
      setLoading(false);
      setRanOnce(true);
    }
  }

  // Run once on load so the page never opens on an empty state — a visitor
  // sees the tool working before touching a single control.
  useEffect(() => {
    runSearch({
      zips: [...SAMPLE_ZIPS],
      cuisine: "sushi",
      partySize: 6,
      price: null,
      timeWindow: "all",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="page">
      <header className="masthead">
        <div>
          <h1>ResPredict</h1>
          <p>
            Aggregates restaurant availability across zip codes, finds where supply is
            scarcest, and recommends when to book — tuned to your party size.
          </p>
        </div>
        <div className="masthead-links">
          {data && <ModeBadge mode={data.mode} />}
          <a className="ghost-link" href={REPO_URL} target="_blank" rel="noreferrer">
            Source
          </a>
        </div>
      </header>

      <div className="stack">
        <SearchForm onSearch={runSearch} loading={loading} />

        {error && (
          <div className="alert is-error" role="alert">
            <span className="alert-icon" aria-hidden="true">
              !
            </span>
            <div>{error}</div>
          </div>
        )}

        {data && !error && <Results data={data} />}

        {!data && !error && ranOnce && (
          <div className="panel">
            <div className="empty">
              <h3>No results yet</h3>
              <p>Set your parameters above and run the analysis.</p>
            </div>
          </div>
        )}
      </div>

      <footer className="footer">
        <span>
          Web GUI for{" "}
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            ResPredict
          </a>
          , originally a Python CLI. Built by Tristan Lowe.
        </span>
        <span>
          Time-slot demand is simulated, standing in for a live reservations API.
        </span>
      </footer>
    </main>
  );
}

function ModeBadge({ mode }: { mode: "live" | "demo" }) {
  const isLive = mode === "live";
  return (
    <span
      className={`badge ${isLive ? "is-live" : "is-demo"}`}
      title={
        isLive
          ? "Venue data is coming from the live Yelp Fusion API."
          : "No Yelp API key configured — running on a bundled sample dataset of fictional venues."
      }
    >
      <span className="dot" aria-hidden="true" />
      {isLive ? "Live Yelp data" : "Demo data"}
    </span>
  );
}
