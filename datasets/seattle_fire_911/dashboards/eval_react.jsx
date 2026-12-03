import React, { useState } from "react";
import { EvaluationDashboard, hoverSentence, periods } from "./components/eval_shared.jsx";

const plot = { display: "grid", gridTemplateColumns: "32px minmax(0, 1fr)", gap: 4, alignItems: "center" };
const track = { position: "relative", minWidth: 0, borderLeft: "1px solid #8794a1" };
const position = (value, max) => `${100 * value / max}%`;

export function ReactChart({ data, design, scale }) {
  const [active, setActive] = useState(null);
  const row = data.find(({ id }) => id === active);

  return (
    <div>
      {periods.map((period) => (
        <div key={period} style={{ ...plot, marginBottom: 10 }}>
          <strong>{period}</strong>
          <div style={{ ...track, display: "grid", gap: 5, padding: "3px 0" }}>
            {scale.ticks.slice(1).map((tick) => (
              <span key={tick} aria-hidden="true" style={{ position: "absolute", insetBlock: 0, left: position(tick, scale.max), borderLeft: "1px solid #e5ebf0" }} />
            ))}
            {data.filter((item) => item.period === period).map((item) => (
              <div key={item.id} style={{ position: "relative", height: 24 }}>
                <button
                  type="button"
                  aria-label={`${item.model}, ${item.period}, gap ${item.gapText}`}
                  aria-describedby="allocation-hover-sentence"
                  onMouseEnter={() => setActive(item.id)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(item.id)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(item.id)}
                  onKeyDown={(event) => { if (event.key === "Escape") setActive(null); }}
                  style={{
                    display: "block", position: "relative", width: position(item.gap, scale.max), minWidth: 3, height: "100%",
                    border: 0, padding: 0, borderRadius: "0 3px 3px 0", cursor: "pointer",
                    background: item.color, boxShadow: active === item.id ? "inset 0 0 0 2px #182a3a" : undefined,
                  }}
                />
                <span aria-hidden="true" style={{ position: "absolute", top: 3, left: position(item.gap, scale.max),
                  transform: item.gap >= scale.max * 0.75 ? "translateX(calc(-100% - 6px))" : "translateX(6px)",
                  color: item.gap >= scale.max * 0.75 ? "#fff" : "#25394e", fontSize: 12, whiteSpace: "nowrap", pointerEvents: "none" }}>
                  {item.gapText}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div style={plot} aria-hidden="true">
        <span />
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #8794a1", paddingTop: 4, fontSize: 12 }}>
          {scale.ticks.map((tick) => <span key={tick}>{tick}</span>)}
        </div>
      </div>
      <p style={{ margin: "8px 0", textAlign: "center", fontSize: 13 }}>Absolute gap (percentage points)</p>
      <p id="allocation-hover-sentence" aria-live="polite" style={{ minHeight: "3em", padding: "10px 12px", background: "#eef4f7", borderRadius: 6 }}>
        {row ? hoverSentence(row, design) : "Hover over or focus a bar to compare its gap with the benchmark."}
      </p>
    </div>
  );
}

export default function Dashboard(props) {
  return <EvaluationDashboard {...props} Chart={ReactChart} recommended="context" />;
}
