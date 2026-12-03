import React from "react";
import { VegaChart } from "@malloyyo/dashboard";
import { EvaluationDashboard, models, periods, tooltipFields } from "./components/eval_shared.jsx";

export function vegaSpec(design, { max, ticks }) {
  const names = models.map(({ label }) => label);
  return {
    width: "container",
    height: 176,
    padding: { left: 6, right: 58, top: 8, bottom: 4 },
    autosize: { type: "fit", contains: "padding" },
    encoding: {
      y: { field: "period", type: "nominal", sort: periods, axis: { title: null, labelAngle: 0 } },
      yOffset: { field: "model", sort: names },
      x: {
        field: "gap", type: "quantitative", scale: { domain: [0, max], zero: true, nice: false },
        axis: { title: "Absolute gap (percentage points)", values: ticks, format: ".0f" },
      },
      tooltip: tooltipFields(design).map(([field, title]) => ({ field, title, type: "nominal" })),
    },
    layer: [
      {
        mark: { type: "bar", size: 19, cornerRadiusEnd: 3 },
        encoding: {
          color: { field: "model", scale: { domain: names, range: models.map(({ color }) => color) }, legend: null },
        },
      },
      {
        mark: { type: "text", align: "left", dx: 5, color: "#25394e" },
        encoding: { text: { field: "gapText" } },
      },
    ],
    config: { view: { stroke: null }, axis: { gridColor: "#e5ebf0", labelFontSize: 12, titleFontSize: 12 } },
  };
}

function Chart({ data, design, scale }) {
  return <VegaChart data={data} spec={vegaSpec(design, scale)} />;
}

export default function Dashboard(props) {
  return <EvaluationDashboard {...props} Chart={Chart} recommended="numerical" />;
}
