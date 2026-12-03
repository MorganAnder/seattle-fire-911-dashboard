import React, { useEffect, useRef, useState } from "react";
import Plotly from "plotly.js-dist-min";
import { EvaluationDashboard, models, periods, tooltipFields } from "./components/eval_shared.jsx";

export function plotlyChart(data, design, { max, ticks }) {
  const fields = tooltipFields(design);
  const hovertemplate = fields.map(([, label], index) => `${label}: %{customdata[${index}]}`).join("<br>") + "<extra></extra>";
  const traces = models.map(({ label, color }) => {
    const rows = data.filter(({ model }) => model === label);
    return {
      type: "bar", orientation: "h", name: label, marker: { color },
      x: rows.map(({ gap }) => gap), y: rows.map(({ period }) => period),
      text: rows.map(({ gapText }) => gapText), textposition: "outside", cliponaxis: false,
      customdata: rows.map((row) => fields.map(([key]) => row[key])),
      hovertemplate,
    };
  });
  const layout = {
    barmode: "group", bargap: 0.32, bargroupgap: 0.16, showlegend: false, hovermode: "closest",
    height: 256, margin: { l: 35, r: 58, t: 8, b: 52 },
    font: { color: "#25394e", size: 12 },
    xaxis: {
      title: { text: "Absolute gap (percentage points)" }, range: [0, max], rangemode: "tozero",
      tickvals: ticks, tickformat: ".0f", gridcolor: "#e5ebf0", fixedrange: true,
    },
    yaxis: {
      type: "category", categoryorder: "array", categoryarray: periods, autorange: "reversed", fixedrange: true,
    },
  };
  return { traces, layout };
}

function Chart({ data, design, scale }) {
  const host = useRef(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const node = host.current;
    return () => Plotly.purge(node);
  }, []);
  useEffect(() => {
    const { traces, layout } = plotlyChart(data, design, scale);
    let current = true;
    async function draw() {
      try {
        await Plotly.react(host.current, traces, layout, { responsive: true, displayModeBar: false });
        if (current) setError(false);
      } catch {
        if (current) setError(true);
      }
    }
    void draw();
    return () => { current = false; };
  }, [data, design, scale]);
  return (
    <>
      <div ref={host} style={{ width: "100%", minWidth: 0 }} />
      {error && <p role="alert">The Plotly chart could not render.</p>}
    </>
  );
}

export default function Dashboard(props) {
  return <EvaluationDashboard {...props} Chart={Chart} recommended="context" />;
}
