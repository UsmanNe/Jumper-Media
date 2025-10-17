import express from "express";
import { generateScatterHeatmapPNG } from "./charts/heatmap.js";
import { generateVolumeVsEngagementPNG } from "./charts/volumeVsEngagement.js";
import {
  topAuthors,
  topCategories,
  underperformingPosts,
} from "./charts/engagementQueries.js";

const app = express();

app.get("/chart/heatmap", async (req, res) => {
  try {
    const buffer = await generateScatterHeatmapPNG();
    res.set("Content-Type", "image/png");
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed to generate heatmap" });
  }
});

app.get("/chart/volume-engagement", async (req, res) => {
  try {
    const buffer = await generateVolumeVsEngagementPNG();
    res.set("Content-Type", "image/png");
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed to generate scatter chart" });
  }
});

app.get("/analytics/top-authors", async (req, res) => {
  try {
    const rows = await topAuthors();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed to fetch top authors" });
  }
});

app.get("/analytics/top-categories", async (req, res) => {
  try {
    const rows = await topCategories();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed to fetch top categories" });
  }
});

app.get("/analytics/underperforming-posts", async (req, res) => {
  try {
    const rows = await underperformingPosts();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed to fetch underperforming posts" });
  }
});

app.listen(4000, () => console.log("Server running at http://localhost:4000"));
