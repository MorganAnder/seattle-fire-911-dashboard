import React from "react";
import { Controls, Given, Select, VegaChart, filters, useQuery } from "@malloyyo/dashboard";
import { ReactChart } from "./eval_react.jsx";
import { chartRows as gapRows, chartScale } from "./components/eval_shared.jsx";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const monthOptions = [
  { value: "", text: "All 12 months" },
  ...months.map((month) => ({ value: filters.oneOf(month), text: month })),
];
const percent = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const decimal = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const unsignedDecimal = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "never" });
const integer = new Intl.NumberFormat("en-US");
const format = (formatter, value) => value == null ? "—" : formatter.format(value);
const points = (value) => value == null ? "—" : `${decimal.format(value)} pp`;
const ratioAsPoints = (value) => value == null ? "—" : percent.format(value).replace("%", " pp");
const count = (value) => format(integer, value);
const share = (value) => format(percent, value);

const benchmark = "Model A";
const historical = "Model B";
const observed = "Observed demand";
const colors = { [benchmark]: "#737982", [historical]: "#007e78", [observed]: "#25394e" };

const frame = {
  border: "1px solid var(--dash-border, #dce3ea)",
  borderRadius: 12,
  background: "#fff",
  color: "#182a3a",
};
const tileGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",
  gap: 12,
};
const chartGrid = {
  ...tileGrid,
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 430px), 1fr))",
  gap: 16,
};
const muted = { color: "#465b6e", fontSize: 14 };
const number = { fontSize: 30, fontWeight: 700, fontVariantNumeric: "tabular-nums" };

function Card({ title, value, children }) {
  return (
    <div style={{ ...frame, padding: 16 }}>
      <h2 style={{ fontSize: 15, margin: "0 0 6px" }}>{title}</h2>
      <div style={number}>{value}</div>
      <div style={{ ...muted, marginTop: 6 }}>{children}</div>
    </div>
  );
}

const tooltipFields = [
  ["period", "Period"], ["series", "Series"], ["allocationLabel", "Allocation"],
  ["demandLabel", "Observed demand"], ["gapLabel", "Absolute allocation gap"],
  ["periodCountLabel", "Evaluation calls in period"],
  ["evaluationCountLabel", "Evaluation calls across AM and PM"],
  ["historicalCountLabel", "Historical baseline calls"],
];

const allocationSeries = [benchmark, historical, observed];
const gapSeries = [benchmark, historical];
const allocationPeriods = ["AM", "PM"];

const allocationSpec = {
  width: "container",
  height: 195,
  autosize: { type: "fit", contains: "padding" },
  mark: { type: "bar" },
  encoding: {
    y: { field: "series", type: "nominal", sort: allocationSeries, axis: { title: null } },
    x: {
      field: "share", type: "quantitative", stack: "zero", scale: { zero: true, domain: [0, 1] },
      axis: { title: "Share of resources or calls", format: ".0%" },
    },
    order: { field: "period", sort: "ascending" },
    color: {
      field: "series",
      scale: { domain: allocationSeries, range: allocationSeries.map((name) => colors[name]) },
      legend: null,
    },
    opacity: {
      field: "period", type: "ordinal",
      scale: { domain: allocationPeriods, range: [0.5, 1] },
      legend: { title: "Time of day", orient: "top" },
    },
    tooltip: tooltipFields.map(([field, title]) => ({ field, title, type: "nominal" })),
  },
  config: { view: { stroke: null }, axis: { labelFontSize: 12, titleFontSize: 12, gridColor: "#e5ebf0" } },
};

function Legend({ series }) {
  return (
    <div style={{ ...muted, display: "flex", flexWrap: "wrap", gap: "4px 14px", marginBottom: 8 }}>
      {series.map((name) => (
        <span key={name}>
          <span aria-hidden="true" style={{ background: colors[name], display: "inline-block", width: 10, height: 10, marginRight: 5 }} />
          {name === benchmark ? "Model A · benchmark" : name}
        </span>
      ))}
    </div>
  );
}

function ChartPanel({ title, series, children }) {
  return (
    <section style={{ ...frame, minWidth: 0, padding: 16 }}>
      <h2 style={{ fontSize: 18, margin: "0 0 12px" }}>{title}</h2>
      <Legend series={series} />
      {children}
    </section>
  );
}

function chartRows(summary, evaluation) {
  return allocationPeriods.flatMap((period) => {
    const key = period.toLowerCase();
    const demand = evaluation[`evaluation_${key}_demand_share`];
    const context = {
      period,
      demandLabel: share(demand),
      periodCountLabel: count(evaluation[`evaluation_${key}_calls`]),
      evaluationCountLabel: count(evaluation.evaluation_valid_timestamp_calls),
    };
    return [
      {
        ...context,
        series: benchmark,
        share: summary[`model_a_${key}_allocation`],
        allocationLabel: share(summary[`model_a_${key}_allocation`]),
        gapLabel: points(evaluation[`model_a_${key}_gap_pp`]),
        historicalCountLabel: "—",
      },
      {
        ...context,
        series: historical,
        share: summary[`model_b_${key}_allocation`],
        allocationLabel: share(summary[`model_b_${key}_allocation`]),
        gapLabel: points(evaluation[`model_b_${key}_gap_pp`]),
        historicalCountLabel: count(summary.historical_valid_timestamp_calls),
      },
      {
        ...context,
        series: observed,
        share: demand,
        allocationLabel: "—",
        gapLabel: "—",
        historicalCountLabel: "—",
      },
    ];
  });
}

function comparisonTitle(reduction) {
  if (reduction == null) return "Compare allocations with observed demand";
  if (reduction > 0) return "Historical allocation more closely matches observed demand";
  if (reduction < 0) return "Equal allocation more closely matches observed demand";
  return "Both allocations match observed demand equally closely";
}

function gapTitle(am, pm) {
  if (am < 0 && pm < 0) return "Model B reduces allocation gaps in both periods";
  if (am > 0 && pm > 0) return "Model A has smaller allocation gaps in both periods";
  if (am === 0 && pm === 0) return "Both models have equal gaps in AM and PM";
  return "Compare allocation gaps for AM and PM";
}

function reductionLabel(reduction) {
  if (reduction == null) return "Change vs. Model A unavailable";
  if (reduction > 0) return `${points(reduction)} less mismatch vs. Model A`;
  if (reduction < 0) return `${unsignedDecimal.format(reduction)} pp more mismatch vs. Model A`;
  return "Same mismatch as Model A";
}

export default function Dashboard({ dashboard, givens }) {
  const { rows, loading, error } = useQuery({ query: "resource_allocation", givens });
  const summary = rows?.[0];
  const evaluation = summary?.evaluation;
  const validCalls = evaluation?.evaluation_valid_timestamp_calls ?? 0;
  const sample = `${count(validCalls)} valid 2025 calls`;
  const reduction = evaluation?.mismatch_reduction_pp;
  const chartData = validCalls > 0 && evaluation ? chartRows(summary, evaluation) : [];
  const gaps = chartData.length ? gapRows(summary, evaluation) : [];

  return (
    <main style={{ maxWidth: 1320, padding: "clamp(12px, 3vw, 28px)", margin: "0 auto", color: "#182a3a", background: "#f5f8fa" }}>
      <h1 style={{ margin: "0 0 6px", fontSize: "clamp(24px, 4vw, 34px)" }}>{dashboard.title}</h1>
      <p style={{ ...muted, margin: "0 0 6px" }}>
        Compare a hypothetical 50/50 split and pooled 2003–2024 demand with observed 2025 calls.
      </p>
      <p style={{ ...muted, fontSize: 13, margin: "0 0 16px" }}>
        Aid Response(s) is the type of aid that was provided following a 911 call, if any response was needed.
      </p>
      <p style={{ ...muted, margin: "0 0 16px" }}>
        PP means Percentage Points, which is the difference between two percentages.
      </p>
      <Controls>
        <Given name="ALLOCATION_INCIDENT_TYPE" />
        <Select given="EVALUATION_MONTH" options={monthOptions} />
      </Controls>
      {loading ? <p role="status">Loading allocation comparison…</p> : error ? (
        <p role="alert">The allocation comparison could not load. Try changing or clearing a filter.</p>
      ) : (
        <>
          <section aria-label="Allocation KPIs" style={{ ...tileGrid, margin: "18px 0" }}>
            <Card title="Model A mismatch · benchmark" value={ratioAsPoints(evaluation?.model_a_mismatch)}>
              {sample}
            </Card>
            <Card title="Model B mismatch" value={ratioAsPoints(evaluation?.model_b_mismatch)}>
              {reductionLabel(reduction)}<br />{sample}
            </Card>
            <Card title="Relative improvement vs. Model A" value={share(evaluation?.allocation_improvement)}>
              {evaluation?.allocation_improvement < 0 && <>Model B has greater mismatch.<br /></>}
              {validCalls > 0 && evaluation?.model_a_mismatch === 0 && <>Benchmark mismatch is zero.<br /></>}
              {sample}
            </Card>
            <Card title="Valid evaluation calls" value={count(validCalls)}>
              {count(summary?.historical_valid_timestamp_calls)} valid historical calls, 2003–2024
            </Card>
          </section>
          {chartData.length ? (
            <div style={chartGrid}>
              <ChartPanel title={comparisonTitle(reduction)} series={allocationSeries}>
                <VegaChart spec={allocationSpec} data={chartData} />
              </ChartPanel>
              <ChartPanel title={gapTitle(evaluation.am_gap_vs_benchmark_pp, evaluation.pm_gap_vs_benchmark_pp)} series={gapSeries}>
                <ReactChart key={JSON.stringify(gaps)} data={gaps} design="context" scale={chartScale(gaps)} />
              </ChartPanel>
            </div>
          ) : <p role="status">No valid 2025 calls match these filters. The historical baseline is fixed.</p>}
        </>
      )}
      <p style={{ ...muted, margin: "18px 0 0" }}>
        Call volume is a proxy for resource demand. It does not directly establish staffing requirements,
        response-time improvements, or cost savings.
      </p>
    </main>
  );
}
