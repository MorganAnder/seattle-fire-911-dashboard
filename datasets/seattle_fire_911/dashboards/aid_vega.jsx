import React, { useState } from "react";
import { Controls, VegaChart } from "@malloyyo/dashboard";

const spec = {
  mark: { type: "bar", tooltip: true },
  params: [
    { name: "selectedYear", select: { type: "point", fields: ["call_year"], toggle: false } },
  ],
  encoding: {
    y: { field: "call_year", type: "nominal", sort: "-x", title: null },
    x: { field: "pct_aid_responses", type: "quantitative", title: "% of calls classified as Aid Response", axis: { format: ".0%" } },
    color: { condition: { param: "selectedYear", value: "#4c78a8" }, value: "#9ca3af" },
    tooltip: [
      { field: "call_year", title: "Year" },
      { field: "pct_aid_responses", title: "Aid Response", format: ".1%" },
      { field: "vs_average", title: "vs. all years", format: "+.1%" },
      { field: "total_calls", title: "Total calls", format: "," },
    ],
  },
};

export default function Dashboard({ dashboard, givens }) {
  const [tooltip, setTooltip] = useState(null);

  function showTooltip(event) {
    const bar = event.target.closest('[aria-roledescription="bar"]');
    // Vega writes its formatted tooltip to the chart container's title.
    const chart = bar?.closest(".aid-vega-chart > div[title]");
    const text = chart?.getAttribute("title");
    chart?.removeAttribute("title");
    if (!text) {
      setTooltip(null);
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    setTooltip({
      text,
      left: Math.min(event.clientX - bounds.left + 12, bounds.width - 150),
      top: event.clientY - bounds.top,
    });
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>{dashboard.title}</h1>
      <Controls />
      <div
        className="aid-vega-chart"
        style={{ position: "relative" }}
        onPointerMove={showTooltip}
        onPointerLeave={() => setTooltip(null)}
      >
        <style>{`
          .aid-vega-chart [aria-roledescription="bar"]:hover {
            stroke: currentColor;
            stroke-opacity: 0.4;
          }
        `}</style>
        <VegaChart spec={spec} query="aid_by_year" givens={givens} />
        {tooltip && (
          <div role="tooltip" style={{
            position: "absolute",
            left: Math.max(0, tooltip.left),
            top: tooltip.top,
            transform: "translateY(-100%)",
            pointerEvents: "none",
            whiteSpace: "pre-line",
            padding: "6px 8px",
            border: "1px solid var(--dash-border)",
            borderRadius: "var(--dash-radius)",
            background: "var(--dash-bg)",
            color: "var(--dash-fg)",
            fontSize: 12,
          }}>
            {tooltip.text}
          </div>
        )}
      </div>
    </div>
  );
}
