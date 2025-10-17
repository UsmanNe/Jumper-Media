import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import pool from "../db/index.js";

const width = 900;
const height = 500;
const canvasRender = new ChartJSNodeCanvas({ width, height });

/**
 * generateScatterPNG
 * - X axis: posts per author (count)
 * - Y axis: average engagement per post (avg)
 * - Each point labeled with author name
 */
export async function generateScatterPNG() {
  // The SQL query has been rewritten to correctly calculate the total engagements
  // and the average engagement per post, avoiding an incorrect count for posts
  // with zero engagements.
  const sql = `
    WITH author_total_eng AS (
      -- 1. Calculate the sum of engagements for all posts belonging to an author.
      --    COUNT(e.engagement_id) correctly handles posts with zero engagements (count = 0).
      SELECT
        p.author_id,
        COUNT(e.engagement_id) AS total_engagements
      FROM posts p
      LEFT JOIN engagements e ON p.post_id = e.post_id
      GROUP BY p.author_id
    ),
    posts_ct AS (
      -- 2. Calculate the total number of posts for each author.
      SELECT author_id, COUNT(*) AS post_count
      FROM posts
      GROUP BY author_id
    )
    -- 3. Final join and calculation
    SELECT
      a.author_id,
      a.name,
      COALESCE(pc.post_count, 0) AS post_count,
      COALESCE(ate.total_engagements, 0) AS total_engagements,
      CASE
        -- Calculate avg_eng_per_post (Total Engagements / Total Posts).
        -- We explicitly handle division by zero (post_count = 0) by setting the average to 0.
        WHEN pc.post_count IS NULL OR pc.post_count = 0 THEN 0
        ELSE ate.total_engagements / pc.post_count :: numeric
      END AS avg_eng_per_post
    FROM authors a
    LEFT JOIN posts_ct pc ON a.author_id = pc.author_id
    LEFT JOIN author_total_eng ate ON a.author_id = ate.author_id
    ORDER BY a.author_id;
  `;

  const { rows } = await pool.query(sql);

  // Prepare chart data
  const labels = rows.map((r) => r.name);
  const points = rows.map((r) => ({
    x: Number(r.post_count),
    y: Number(r.avg_eng_per_post),
    label: r.name,
    total: Number(r.total_engagements),
  }));

  // auto-scale axes
  const maxX = Math.max(...points.map((p) => p.x), 1);
  const maxY = Math.max(...points.map((p) => p.y), 1);

  const config = {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Author performance",
          data: points,
          pointRadius: 6,
          showLine: false,
          // color left unspecified; chartjs will pick default palette
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: "Posts per Author vs Avg Engagement per Post",
        },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const p = ctx.raw;
              return `${p.label}: posts=${p.x}, avg_eng=${p.y.toFixed(
                2
              )}, total=${p.total}`;
            },
          },
        },
        legend: { display: false },
      },
      scales: {
        x: {
          title: { display: true, text: "Posts per Author" },
          ticks: { precision: 0 },
          min: 0,
          max: Math.ceil(maxX * 1.2),
        },
        y: {
          title: { display: true, text: "Avg Engagement per Post" },
          min: 0,
          max: Math.ceil(maxY * 1.2),
        },
      },
    },
  };

  // render chart
  const buffer = await canvasRender.renderToBuffer(config);

  return buffer;
}
