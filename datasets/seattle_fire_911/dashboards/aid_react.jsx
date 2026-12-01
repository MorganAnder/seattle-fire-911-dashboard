import React, { useState } from "react";
import { Controls, useQuery } from "@malloyyo/dashboard";

const differenceFormat = new Intl.NumberFormat("en-US", {
  style: "percent",
  signDisplay: "always",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const countFormat = new Intl.NumberFormat("en-US");

export default function Dashboard({ dashboard, givens }) {
  const { rows, loading } = useQuery({ query: "aid_by_year", givens });
  const [hover, setHover] = useState(undefined);
  const [selectedYear, setSelectedYear] = useState(undefined);
  if (loading) return <p>Loading…</p>;
  const max = Math.max(...rows.map((r) => r.pct_aid_responses));
  return (
    <div style={{ padding: 24 }}>
      <h1>{dashboard.title}</h1>
      <Controls />
      {rows.map((r) => (
        <div key={r.call_year}
             style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0" }}>
          <span style={{ width: 120 }}>{r.call_year}</span>
          <div style={{ position: "relative", width: `${max > 0 ? (r.pct_aid_responses / max) * 60 : 0}%` }}>
            <button
              type="button"
              aria-label={`Year ${r.call_year}, Aid Response ${(r.pct_aid_responses * 100).toFixed(1)}%`}
              aria-pressed={selectedYear === r.call_year}
              onMouseEnter={() => setHover(r.call_year)}
              onMouseLeave={() => setHover(undefined)}
              onFocus={() => setHover(r.call_year)}
              onBlur={() => setHover(undefined)}
              onClick={() => setSelectedYear(r.call_year)}
              onDoubleClick={() => setSelectedYear(undefined)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSelectedYear(undefined);
              }}
              style={{
                display: "block",
                width: "100%",
                height: 18,
                padding: 0,
                border: 0,
                cursor: "pointer",
                background: selectedYear === undefined || selectedYear === r.call_year
                  ? "var(--dash-accent)"
                  : "#9ca3af",
                boxShadow: hover === r.call_year ? "inset 0 0 0 1px currentColor" : undefined,
              }}
            />
            {hover === r.call_year && (
              <div role="tooltip" style={{
                position: "absolute",
                bottom: "100%",
                left: 0,
                zIndex: 1,
                pointerEvents: "none",
                whiteSpace: "nowrap",
                padding: "6px 8px",
                border: "1px solid var(--dash-border)",
                borderRadius: "var(--dash-radius)",
                background: "var(--dash-bg)",
                color: "var(--dash-fg)",
                fontSize: 12,
              }}>
                <div>Year: {r.call_year}</div>
                <div>Aid Response: {(r.pct_aid_responses * 100).toFixed(1)}%</div>
                <div>vs. all years: {differenceFormat.format(r.vs_average)}</div>
                <div>Total calls: {countFormat.format(r.total_calls)}</div>
              </div>
            )}
          </div>
          <span>{(r.pct_aid_responses * 100).toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}
