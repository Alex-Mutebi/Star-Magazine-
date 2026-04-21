import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Proxy for Google Apps Script (to avoid CORS issues if needed, 
  // though GAS supports CORS for web apps)
  // This server can also serve as a central point for local-to-remote sync if requested.
  app.post("/api/vote", async (req, res) => {
    const gasUrl = process.env.VITE_GOOGLE_APPS_SCRIPT_URL;
    if (!gasUrl) {
      return res.status(500).json({ error: "GAS URL not configured" });
    }

    try {
      const response = await fetch(gasUrl, {
        method: "POST",
        body: JSON.stringify(req.body),
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Error proxying vote to GAS:", error);
      res.status(500).json({ error: "Failed to submit vote to backend" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
