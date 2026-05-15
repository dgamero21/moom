import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  console.log("Starting server initialization...");
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.post("/api/generate-copy", async (req, res) => {
    try {
      const { prompt } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
      }
      const genAI = new GoogleGenAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      res.json({ text: response.text() });
    } catch (error) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: "Failed to generate copy" });
    }
  });

  // Proxy for Google Sheet data
  app.get("/api/sheet-data", async (req, res) => {
    try {
      const SHEET_URL = "https://docs.google.com/spreadsheets/d/1Sv2c3uMyGhhKEU6yQN8bHNIdvOcqzlflP9Fc8NAFVsU/gviz/tq?tqx=out:csv&sheet=DATOS";
      const response = await fetch(SHEET_URL);
      const text = await response.text();
      res.send(text);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sheet data" });
    }
  });

  // Proxy for Apps Script (Images and Brand)
  app.get("/api/portfolio-data", async (req, res) => {
    try {
      const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx_aK7Gr8Nm7wHNmsT6CeQWOOLHA18n_UWpsNpHZOvC8kFjvVpk0S1sed3Z_MQm7nkFqA/exec";
      
      const response = await fetch(SCRIPT_URL, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "application/json"
        }
      });

      if (!response.ok) {
        console.warn(`Apps Script responded with status: ${response.status}. Using default portfolio.`);
        // Return a mock structure so the frontend doesn't break if script is not working
        return res.json({ 
          error: "Permission Denied", 
          items: null 
        });
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Apps Script Proxy Error:", error);
      res.json({ error: "Fetch error", items: null });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log("Configuring Vite middleware for development...");
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware attached.");
  } else {
    console.log("Configuring static serving for production...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    console.log("Environment:", process.env.NODE_ENV || "development");
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
