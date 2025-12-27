import express from "express";
import cors from "cors";
import { connectDB } from "./config/database.js";
import * as eventController from "./controllers/event.controller.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

app.post("/api/events", eventController.ingestEvent);
app.get("/api/events", eventController.queryEvents);
app.get("/api/aggregations", eventController.queryAggregations);
app.get("/api/failed-events", eventController.queryFailedEvents);
app.get("/api/stats", eventController.queryStats);

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
    console.log(`✓ API available at http://localhost:${PORT}/api`);
  });
});

export default app;
