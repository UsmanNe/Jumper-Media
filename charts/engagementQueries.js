import pool from "../db/index.js";

/**
 * Top authors by engagement over the last X days
 */
export async function topAuthors(days = 30) {
  const sql = `
    SELECT a.name, COUNT(e.engagement_id) AS total_engagements
    FROM authors a
    JOIN posts p ON a.author_id = p.author_id
    JOIN engagements e ON p.post_id = e.post_id
    WHERE e.engaged_timestamp >= NOW() - INTERVAL '${days} days'
    GROUP BY a.name
    ORDER BY total_engagements DESC
    LIMIT 10;
  `;
  const { rows } = await pool.query(sql);
  return rows;
}

/**
 * Top categories by engagement over the last X days
 */
export async function topCategories(days = 30) {
  const sql = `
    SELECT p.category, COUNT(e.engagement_id) AS total_engagements
    FROM posts p
    JOIN engagements e ON p.post_id = e.post_id
    WHERE e.engaged_timestamp >= NOW() - INTERVAL '${days} days'
    GROUP BY p.category
    ORDER BY total_engagements DESC;
  `;
  const { rows } = await pool.query(sql);
  return rows;
}

/**
 * High volume, low engagement posts
 */
export async function underperformingPosts() {
  const sql = `
    SELECT p.title, COUNT(e.engagement_id)::float / COUNT(p.post_id) AS avg_engagement_per_post, COUNT(p.post_id) AS post_count
    FROM posts p
    LEFT JOIN engagements e ON p.post_id = e.post_id
    GROUP BY p.title
    HAVING COUNT(p.post_id) > 1
    ORDER BY avg_engagement_per_post ASC
    LIMIT 10;
  `;
  const { rows } = await pool.query(sql);
  return rows;
}
