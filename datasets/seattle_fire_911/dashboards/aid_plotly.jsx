import React, { useEffect, useRef } from "react";
import Plotly from "plotly.js-dist-min";
import { Controls, useQuery } from "@malloyyo/dashboard";

export default function Dashboard({ dashboard, givens }) {
  const { rows } = useQuery({ query: "aid_by_year", givens });
  const ref = useRef(null);
  useEffect(() => {
    if (!rows || !ref.current) return;
    Plotly.react(ref.current, [{
      type: "bar", orientation: "h",
      y: rows.map((r) => String(r.call_year)),
      x: rows.map((r) => r.pct_aid_responses),
      customdata: rows.map((r) => [r.total_calls, r.vs_average]),
      hovertemplate: "<b>%{y}</b><br>%{x:.1%} Aid Response<br>%{customdata[0]:,} calls · %{customdata[1]:+.1%} vs. all years<extra></extra>",
    }], { xaxis: { tickformat: ".0%" }, yaxis: { autorange: "reversed", type: "category" }, margin: { l: 120 } },
    { displaylogo: false, responsive: true });
  }, [rows]);
  return (
    <div style={{ padding: 24 }}>
      <h1>{dashboard.title}</h1>
      <Controls />
      <div ref={ref} />
    </div>
  );
}
