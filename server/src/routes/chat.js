import { Router } from "express";
import {
  getInitialState,
  processMessage
} from "../services/conversationEngine.js";

const router = Router();

router.post("/", (req, res) => {
  const { message, state } = req.body ?? {};

  if (typeof message !== "string" ||
      !message.trim() ||
      message.length > 500) {
    return res.status(400).json({
      error: "Please enter a message of 1–500 characters."
    });
  }

  const result = processMessage(
    message,
    state ?? getInitialState()
  );

  res.json(result);
});

export default router;
