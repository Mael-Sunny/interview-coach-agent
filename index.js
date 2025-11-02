// index.js
// ----------------------------------------------------------
// Main server entry point for the Interview Coach Agent
// Connects Telex.im to the AI agent via Express server.
// ----------------------------------------------------------

import express from "express";
import dotenv from "dotenv";
import telexHandler from "./src/telexHandler.js";

// ✅ Load environment variables from .env
dotenv.config();

// ✅ Initialize Express app
const app = express();

// ✅ Middleware for parsing JSON (in case Telex sends raw JSON)
app.use(express.json());

// ✅ Base route to check server status
app.get("/", (req, res) => {
  res.json({
    message: "🤖 Interview Coach Agent is running successfully!",
    status: "active",
  });
});

// ✅ Mount Telex handler route
app.use("/", telexHandler);

// ✅ Define server port
const PORT = process.env.PORT || 5000;

// ✅ Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔗 Ready to receive Telex messages at /telex`);
});

