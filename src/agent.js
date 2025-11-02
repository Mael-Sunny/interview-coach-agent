// src/agent.js
// ----------------------------------------------------------
// INTERVIEW COACH AI AGENT
// Handles user interview sessions, tracks progress, and
// uses Gemini via gemini.js to ask questions and analyze answers.
// ----------------------------------------------------------

import {
  getInterviewQuestion,
  evaluateAnswer,
  summarizeSession,
} from "./gemini.js";

// ----------------------------------------------------------
// 🧠 In-memory session store
// Stores active interview sessions per user
// ----------------------------------------------------------
const sessions = {}; 
// Structure: { userId: { role, currentQuestion, questionCount, feedbackList } }

// ----------------------------------------------------------
// 🎯 Start a new interview session
// ----------------------------------------------------------
export async function startInterview(userId, role = "general") {
  try {
    // Create a new session
    sessions[userId] = {
      role,
      currentQuestion: null,
      questionCount: 0,
      feedbackList: [],
    };

    // Generate the first question
    const firstQuestion = await getInterviewQuestion(role);

    sessions[userId].currentQuestion = firstQuestion;
    sessions[userId].questionCount = 1;

    return `🎯 Let's begin your ${role} interview!\n\nQuestion 1: ${firstQuestion}`;
  } catch (error) {
    console.error("❌ Error starting interview:", error.message);
    return "⚠️ Sorry, I couldn’t start your interview right now. Please try again later.";
  }
}

// ----------------------------------------------------------
// 🧩 Handle a user's answer
// ----------------------------------------------------------
export async function handleAnswer(userId, answer) {
  try {
    const session = sessions[userId];

    if (!session) {
      return "⚠️ You don’t have an active interview session. Type `/interview <role>` to start one.";
    }

    const { currentQuestion, role, questionCount } = session;

    // Evaluate answer with Gemini
    const feedback = await evaluateAnswer(currentQuestion, answer);
    session.feedbackList.push(feedback);

    // If 5 questions have been answered → end session
    if (questionCount >= 5) {
      const summary = await summarizeSession(role, session.feedbackList);
      delete sessions[userId];
      return `✅ Interview Complete!\n\n${summary}`;
    }

    // Otherwise, move to next question
    const nextQuestion = await getInterviewQuestion(role);
    session.currentQuestion = nextQuestion;
    session.questionCount += 1;

    return `${feedback}\n\nNext Question (${session.questionCount}): ${nextQuestion}`;
  } catch (error) {
    console.error("❌ Error handling answer:", error.message);
    return "⚠️ Something went wrong while evaluating your answer. Please try again.";
  }
}

// ----------------------------------------------------------
// ⚙️ Handle general user messages
// ----------------------------------------------------------
export async function handleMessage(userId, messageText) {
  try {
    const lowerText = messageText.toLowerCase().trim();

    // Start new interview session
    if (lowerText.startsWith("/interview")) {
      const parts = messageText.split(" ");
      const role = parts.slice(1).join(" ") || "general";
      return await startInterview(userId, role);
    }

    // End current session
    if (["/end", "end", "quit"].includes(lowerText)) {
      const session = sessions[userId];
      if (!session) return "⚠️ You don’t have an active session to end.";

      const { role, feedbackList } = session;
      const summary = await summarizeSession(role, feedbackList);
      delete sessions[userId];
      return `🛑 Session Ended Early.\n\n${summary}`;
    }

    // Handle ongoing interview answers
    return await handleAnswer(userId, messageText);
  } catch (error) {
    console.error("❌ Error in handleMessage():", error.message);
    return "⚠️ Oops! Something went wrong processing your message.";
  }
}
