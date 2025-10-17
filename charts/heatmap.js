// charts/heatmap.js
import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import { Chart, registerables } from "chart.js";
import pool from "../db/index.js";

// Register default Chart.js controllers/elements
Chart.register(...registerables);

const width = 1000;
const height = 480;
const canvasRender = new ChartJSNodeCanvas({ width, height });

/**
 * generateScatterHeatmapPNG
 * - Builds a 7x24 engagement heatmap (day-of-week vs hour-of-day)
 * - Uses scatter plot instead of matrix plugin
 * - Returns a PNG Buffer
 */
export async function generateScatterHeatmapPNG({ since = "2025-08-01" } = {}) {
  try {
    // 1️⃣ Query DB
    const sql = `
      SELECT
        EXTRACT(DOW FROM engaged_timestamp)::int AS dow,
        EXTRACT(HOUR FROM engaged_timestamp)::int AS hour,
        COUNT(*) AS cnt
      FROM engagements
      WHERE engaged_timestamp >= $1
      GROUP BY dow, hour
      ORDER BY dow, hour;
    `;
    const { rows } = await pool.query(sql, [since]);

    if (!rows || rows.length === 0) {
      console.warn(
        "No engagement data found for the given date. Returning empty heatmap."
      );
    }

    // 2️⃣ Convert rows to scatter points
    const dataPoints = rows.map((r) => ({
      x: parseInt(r.hour, 10),
      y: parseInt(r.dow, 10),
      r: Math.sqrt(parseInt(r.cnt, 10)) * 4, // scale radius
      v: parseInt(r.cnt, 10),
    }));

    const maxVal = Math.max(...dataPoints.map((d) => d.v), 1);

    // 3️⃣ Chart configuration
    const config = {
      type: "scatter",
      data: {
        datasets: [
          {
            label: "Engagement heatmap",
            data: dataPoints,
            backgroundColor: (ctx) => {
              const intensity = ctx.raw.v / maxVal;
              const hue = 220; // blue
              const lightness = 90 - Math.round(intensity * 60);
              return `hsl(${hue}, 70%, ${lightness}%)`;
            },
          },
        ],
      },
      options: {
        responsive: false,
        plugins: {
          title: {
            display: true,
            text: "Engagement Heatmap (Scatter) — Day of Week vs Hour",
          },
          tooltip: {
            callbacks: {
              title: () => "",
              label: (ctx) => {
                const dowNames = [
                  "Sun",
                  "Mon",
                  "Tue",
                  "Wed",
                  "Thu",
                  "Fri",
                  "Sat",
                ];
                const { x, y, v } = ctx.raw;
                return `${dowNames[y]} ${String(x).padStart(
                  2,
                  "0"
                )}:00 — ${v} engagements`;
              },
            },
          },
        },
        scales: {
          x: {
            type: "linear",
            min: 0,
            max: 23,
            ticks: {
              stepSize: 1,
              callback: (val) => String(val).padStart(2, "0"),
            },
            title: { display: true, text: "Hour of Day (0-23)" },
          },
          y: {
            type: "linear",
            min: 0,
            max: 6,
            ticks: {
              stepSize: 1,
              callback: (val) =>
                ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][val] || val,
            },
            title: { display: true, text: "Day of Week" },
          },
        },
        layout: { padding: 10 },
      },
    };

    // 4️⃣ Render PNG
    const buffer = await canvasRender.renderToBuffer(config);
    return buffer;
  } catch (err) {
    console.error("Scatter heatmap generation failed:", err);
    throw new Error("Scatter heatmap generation failed");
  }
}
