import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import pool from "../db/index.js";

const width = 800,
  height = 400;
const chart = new ChartJSNodeCanvas({ width, height });

export async function generateEngagementTrend() {
  const { rows } = await pool.query(`
    SELECT DATE_TRUNC('day', engaged_timestamp) AS day, COUNT(*) AS engagements
    FROM engagements
    GROUP BY 1
    ORDER BY 1;
  `);

  const labels = rows.map((r) => r.day.toISOString().slice(0, 10));
  const data = rows.map((r) => parseInt(r.engagements));

  const config = {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Engagements per Day",
          data,
          borderColor: "blue",
          fill: false,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: { title: { display: true, text: "Daily Engagement Trend" } },
    },
  };

  return await chart.renderToBuffer(config);
}
