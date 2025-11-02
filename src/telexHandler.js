// ----------------------------------------------------------
// Telex webhook handler 
// - Imports named exports from src/agent.js (handleMessage)
// - Handles incoming Telex payloads, extracts userId + text
// - Calls handleMessage(userId, text) and returns a Telex-style reply
// ----------------------------------------------------------

import express from "express";
import { handleMessage } from "./agent.js"; // <-- import the named function we actually export

const router = express.Router();

// Parse JSON bodies (if index.js hasn't already applied global app.use(express.json()))
router.use(express.json());

/**
 * POST /telex
 * Expected minimal payload (Telex A2A-ish):
 * {
 *   "event": "message",
 *   "data": {
 *     "userId": "user-123",        // optional but recommended
 *     "user": "Mael",           // alternative to userId
 *     "text": "/interview software engineer",
 *     "channel": "channel-id"     // optional
 *   }
 * }
 */
router.post("/telex", async (req, res) => {
  try {
    const { event, data } = req.body || {};

    // Basic validation
    if (!data || (!data.text && !data.message && !data.body)) {
      console.warn("⚠️ Invalid Telex payload:", JSON.stringify(req.body));
      return res.status(400).json({ error: "Invalid Telex payload: missing data.text" });
    }

    // Normalize message text (different platforms may use different keys)
    const userText = (data.text || data.message || data.body || "").toString().trim();
    const userId = data.userId || data.user || data.from || "anonymous";
    const channel = data.channel || data.room || "default";

    console.log(`📨 Received message from user=${userId} channel=${channel}: "${userText}"`);

    // Health/ping support
    if (userText.toLowerCase() === "ping" || event === "ping") {
      return res.json({
        status: "ok",
        message: "pong",
      });
    }

    // Call the agent's handler (agent.handleMessage expects (userId, messageText))
    const aiReply = await handleMessage(userId, userText);

    // Build Telex-compatible response
    const telexResponse = {
      event: "reply",
      data: {
        channel,
        userId,
        text: aiReply,
        timestamp: new Date().toISOString(),
      },
    };

    console.log("💬 Responding to Telex:", telexResponse.data.text.slice(0, 200)); // log first 200 chars
    return res.status(200).json(telexResponse);
  } catch (err) {
    console.error("❌ Error in /telex handler:", err);
    return res.status(500).json({
      error: "Server error processing Telex message.",
      details: err?.message || String(err),
    });
  }
});

export default router;

