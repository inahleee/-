import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Crucial: parse JSON body up to 50MB for base64 images
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API endpoints
  const DATA_FILE = path.join(process.cwd(), 'src', 'data', 'customData.json');

  app.get("/api/site-data", async (req, res) => {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = await fs.promises.readFile(DATA_FILE, 'utf-8');
        res.json(JSON.parse(raw));
      } else {
        res.json({});
      }
    } catch (error) {
      console.error('Failed to read site data:', error);
      res.status(500).json({ error: 'Failed to read site data' });
    }
  });

  app.post("/api/site-data", async (req, res) => {
    try {
      const data = req.body;
      // Ensure the directory exists
      const dir = path.dirname(DATA_FILE);
      if (!fs.existsSync(dir)) {
        await fs.promises.mkdir(dir, { recursive: true });
      }
      await fs.promises.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
      res.json({ success: true });
    } catch (error) {
      console.error('Failed to save site data:', error);
      res.status(500).json({ error: 'Failed to save site data' });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
