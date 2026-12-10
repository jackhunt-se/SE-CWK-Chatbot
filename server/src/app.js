
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import express from "express";
import cors from "cors";
import chatRouter from "./routes/chat.js";

const app = express();
const PORT = 3001;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));

app.use("/api/chat", chatRouter);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Che Guevara chatbot backend is running.",
  });
});

/**
 * Returns consistent JSON errors without exposing internal details.
 */
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({
      error: "Invalid JSON request body.",
    });
  }

  if (error.status === 413) {
    return res.status(413).json({
      error: "Request body is too large.",
    });
  }

  console.error("Backend request failed:", error);

  return res.status(500).json({
    error: "Unable to process the request.",
  });
});

export default app;

// Importing the app for testing must not start another server.
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  app.listen(PORT, () => {
    console.log(
      `Backend is running at http://localhost:${PORT}`
    );
  });
}