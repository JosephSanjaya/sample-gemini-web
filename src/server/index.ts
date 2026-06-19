import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import uploadRouter from "./routes/upload.js";
import analyzeRouter from "./routes/analyze.js";

const app = express();
const PORT = Number(process.env["PORT"] ?? 3001);

// Middleware
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "10mb" }));

// API routes — all Gemini calls go through here, never client-side
app.use("/api/upload", uploadRouter);
app.use("/api/analyze", analyzeRouter);

// Serve built frontend in production
if (process.env["NODE_ENV"] === "production") {
  const clientDist = path.join(process.cwd(), "dist/client");
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`[server] Running on http://localhost:${PORT}`);
  if (!process.env["GEMINI_API_KEY"]) {
    console.warn("[server] ⚠  GEMINI_API_KEY is not set — add it to .env");
  }
});
