import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import { Chart, registerables } from "chart.js";
import pool from "../db/index.js";

Chart.register(...registerables);

const width = 1000;
const height = 480;
const canvasRender = new ChartJSNodeCanvas({ width, height });

export async function generateVolumeVsEngagementPNG() {
 
  const sql = ` 
    SELECT p.title, COUNT(e.engagement_id) AS total_engagements, COUNT(p.post_id) AS post_count
    FROM posts p
    LEFT JOIN engagements e ON p.post_id = e.post_id
    GROUP BY p.title;
  `;
  const { rows } = await pool.query(sql);

  const dataPoints = rows.map((r) => ({
    x: parseInt(r.post_count, 10),
    y: parseInt(r.total_engagements, 10),
  }));

  const config = {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Volume vs Engagement per Post",
          data: dataPoints,
          backgroundColor: "rgba(54, 162, 235, 0.7)",
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: "Post Volume vs Engagement Scatter",
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `Posts: ${ctx.raw.x}, Engagements: ${ctx.raw.y}`,
          },
        },
      },
      scales: {
        x: {
          title: { display: true, text: "Post Count" },
          beginAtZero: true,
        },
        y: {
          title: { display: true, text: "Total Engagements" },
          beginAtZero: true,
        },
      },
    },
  };

  const buffer = await canvasRender.renderToBuffer(config);
  return buffer;
}
