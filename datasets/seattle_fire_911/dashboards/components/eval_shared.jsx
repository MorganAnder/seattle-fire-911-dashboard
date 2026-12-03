import React, { useState } from "react";
import { Controls, Given, Select, filters, useQuery } from "@malloyyo/dashboard";

export const periods = ["AM", "PM"];
export const models = [
  { key: "a", label: "Model A", color: "#737982" },
  { key: "b", label: "Model B", color: "#007e78" },
];
const months = [
  "January", "February", "March", "April", "May", "June", "July", "August",
  "September", "October", "November", "December",
];
const monthOptions = [
  { value: "", text: "All 12 months" },
  ...months.map((month) => ({ value: filters.oneOf(month), text: month })),
];
const integer = new Intl.NumberFormat("en-US");
const decimal = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const signed = new Intl.NumberFormat("en-US", { signDisplay: "exceptZero", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const format = (value, formatter) => value == null ? "—" : formatter.format(value);
const points = (value, formatter = decimal) => value == null ? "—" : `${format(value, formatter)} pp`;
const count = (value) => format(value, integer);

function interpretation(model, delta) {
  if (model === "a") return "Use the equal split as the comparison benchmark.";
  if (delta == null) return "The benchmark comparison is unavailable.";
  if (delta < 0) return "Historical allocation is closer to observed demand.";
  if (delta > 0) return "Equal allocation is closer to observed demand.";
  return "Both allocations are equally close to observed demand.";
}

function chartTitle(evaluation) {
  const { am_gap_vs_benchmark_pp: am, pm_gap_vs_benchmark_pp: pm } = evaluation;
  if (am < 0 && pm < 0) return "Model B reduces allocation gaps in both periods";
  if (am > 0 && pm > 0) return "Model A has smaller allocation gaps in both periods";
  if (am === 0 && pm === 0) return "Both models have equal allocation gaps";
  return "Compare allocation gaps across AM and PM";
}

export function chartRows(summary, evaluation) {
  return periods.flatMap((period) => {
    const part = period.toLowerCase();
    return models.map(({ key, label, color }) => {
      const gap = evaluation[`model_${key}_${part}_gap_pp`];
      const delta = evaluation[`${part}_gap_vs_benchmark_pp`];
      return {
        id: `${period}-${key}`, period, model: label, color, gap,
        allocation: format(summary[`model_${key}_${part}_allocation`], percent),
        demand: format(evaluation[`evaluation_${part}_demand_share`], percent),
        gapText: points(gap),
        benchmark: key === "a" ? "0.00 pp · benchmark" : points(delta, signed),
        sample: `${count(evaluation[`evaluation_${part}_calls`])} in period / ${count(evaluation.evaluation_valid_timestamp_calls)} total`,
        baseline: count(summary.historical_valid_timestamp_calls),
        interpretation: interpretation(key, delta),
      };
    });
  });
}

export function tooltipFields(design) {
  const identity = [["model", "Model"], ["period", "Period"]];
  const comparison = [["gapText", "Absolute gap"], ["benchmark", "Gap vs. Model A"], ["sample", "2025 valid calls"]];
  return design === "context"
    ? [...identity, ["allocation", "Allocation"], ["demand", "Observed demand"], ...comparison,
        ["baseline", "2003–2024 baseline calls"], ["interpretation", "What this means"]]
    : [...identity, ...comparison];
}

export function hoverSentence(row, design) {
  const comparison = `The gap is ${row.gapText}; the difference from Model A is ${row.benchmark}, using ${row.sample} valid 2025 calls.`;
  return design === "context"
    ? `${row.model} in ${row.period} allocates ${row.allocation} against ${row.demand} observed demand. ${comparison} The historical baseline has ${row.baseline} calls. ${row.interpretation}`
    : `${row.model} in ${row.period}. ${comparison}`;
}

// Round the display axis to five intervals. The gaps themselves come from Malloy.
export function chartScale(data) {
  const step = Math.max(1, Math.ceil(Math.max(...data.map((row) => row.gap)) / 5));
  const ticks = [0, 1, 2, 3, 4, 5].map((index) => index * step);
  return { max: ticks[5], ticks };
}

export function EvaluationDashboard({ dashboard, givens, Chart, recommended }) {
  const [design, setDesign] = useState(recommended);
  const { rows, loading, error } = useQuery({ query: "resource_allocation", givens });
  const summary = rows?.[0];
  const evaluation = summary?.evaluation;
  const valid = evaluation?.evaluation_valid_timestamp_calls ?? 0;
  const data = valid > 0 ? chartRows(summary, evaluation) : [];
  const improvement = evaluation?.allocation_improvement;
  const muted = { color: "#465b6e", fontSize: 14 };

  return (
    <main style={{ maxWidth: 920, padding: "clamp(12px, 3vw, 28px)", margin: "0 auto", background: "#f5f8fa", color: "#182a3a" }}>
      <h1 style={{ marginTop: 0 }}>{dashboard.title}</h1>
      <Controls>
        <Given name="ALLOCATION_INCIDENT_TYPE" />
        <Select given="EVALUATION_MONTH" options={monthOptions} />
      </Controls>
      {loading ? <p role="status">Loading allocation gaps…</p> : error ? (
        <p role="alert">The allocation comparison could not load. Try changing or clearing a filter.</p>
      ) : (
        <section style={{ marginTop: 16, padding: "clamp(12px, 3vw, 20px)", background: "#fff", border: "1px solid #dce3ea", borderRadius: 12 }}>
          <h2 style={{ marginTop: 0 }}>{data.length ? chartTitle(evaluation) : "Compare allocation gaps across AM and PM"}</h2>
          <p style={muted}>{count(valid)} valid 2025 calls · {count(summary?.historical_valid_timestamp_calls)} valid historical calls, 2003–2024</p>
          <p style={muted}>PP means Percentage Points, which is the difference between two percentages.</p>
          {data.length ? (
            <>
              <p style={muted}>
                {improvement == null && evaluation.model_a_mismatch === 0
                  ? "Relative improvement is unavailable because benchmark mismatch is zero."
                  : `Relative improvement vs. Model A: ${format(improvement, percent)}.`}
              </p>
              <div style={{ ...muted, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px", marginBottom: 12 }}>
                {models.map(({ key, label, color }) => (
                  <span key={key}><span aria-hidden="true" style={{ display: "inline-block", background: color, width: 10, height: 10, marginRight: 5 }} />{label}{key === "a" ? " · benchmark" : ""}</span>
                ))}
                <label>Hover details{" "}
                  <select value={design} onChange={(event) => setDesign(event.target.value)}>
                    <option value="numerical">Numerical comparison</option>
                    <option value="context">Decision context</option>
                  </select>
                </label>
              </div>
              <Chart key={JSON.stringify(data)} data={data} design={design} scale={chartScale(data)} />
            </>
          ) : <p role="status">No valid 2025 calls match these filters. The historical baseline is fixed.</p>}
        </section>
      )}
      <p style={muted}>Call volume is a proxy for resource demand. It does not directly establish staffing requirements, response-time improvements, or cost savings.</p>
    </main>
  );
}
