// src/gemini.js
// ----------------------------------------------------------
// Handles all Gemini API interactions for InterviewCoach.
// Includes functions to:
//  - Generate interview questions
//  - Evaluate candidate answers
//  - Summarize entire interview sessions
// ----------------------------------------------------------

import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

// ----------------------------------------------------------
// 1️⃣ Configure the Gemini API
// ----------------------------------------------------------
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.error("❌ Missing GEMINI_API_KEY in .env file.");
}

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";


// ✅ Reusable Axios instance
const geminiClient = axios.create({
  baseURL: GEMINI_API_URL,
  params: { key: GEMINI_API_KEY },
  headers: { "Content-Type": "application/json" },
});

// ----------------------------------------------------------
// 2️⃣ Generate Interview Questions
// ----------------------------------------------------------
export async function getInterviewQuestion(role = "general", difficulty = "beginner") {
  try {
    const prompt = `
    Generate one realistic and challenging interview question
    for a ${role} role at ${difficulty} level.
    Only return the question text — no answers or explanations.
    `;

    const response = await geminiClient.post("", {
      contents: [{ parts: [{ text: prompt }] }],
    });

    // ✅ Debug log for transparency
    console.log("🔍 Gemini raw response:", JSON.stringify(response.data, null, 2));

    // Gemini responses can vary; handle both new and old structures
    const question =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      response.data?.candidates?.[0]?.content?.text?.trim() ||
      "What motivated you to choose this career path?";

    return question;
  } catch (error) {
    console.error("❌ Error generating interview question:", error.response?.data || error.message);
    return "Sorry, I couldn't generate a question right now. Please try again.";
  }
}

// ----------------------------------------------------------
// 3️⃣ Evaluate User Answers
// ----------------------------------------------------------
export async function evaluateAnswer(question, answer) {
  const prompt = `
  You are an experienced interviewer. Evaluate the following candidate's response:

  Question: ${question}
  Candidate Answer: ${answer}

  Give:
  1. A short feedback (2-3 sentences)
  2. A rating from 1-5
  3. A one-sentence improvement tip
  Format your response exactly like this:

  Feedback: ...
  Rating: ...
  Tip: ...
  `;

  try {
    const response = await geminiClient.post("", {
      contents: [{ parts: [{ text: prompt }] }],
    });

    const feedback =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "Feedback: Good effort! Try being more specific.\nRating: 3/5\nTip: Provide clearer examples next time.";

    return feedback;
  } catch (error) {
    console.error("❌ [Gemini] Error evaluating answer:", error.message);
    return "Feedback: Sorry, I couldn't evaluate that answer. Try again.\nRating: N/A\nTip: Try rephrasing your response.";
  }
}

// ----------------------------------------------------------
// 4️⃣ Summarize Interview Session
// ----------------------------------------------------------
export async function summarizeSession(role, feedbackList = []) {
  const prompt = `
  Summarize this interview session for a ${role} role.

  Candidate feedback from previous questions:
  ${feedbackList.join("\n\n")}

  Provide:
  - Overall performance summary
  - Strengths
  - Areas for improvement
  - Final encouragement message
  Keep it within 5 concise sentences.
  `;

  try {
    const response = await geminiClient.post("", {
      contents: [{ parts: [{ text: prompt }] }],
    });

    const summary =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "Great performance overall! You demonstrated strong understanding and enthusiasm throughout the interview.";

    return summary;
  } catch (error) {
    console.error("❌ [Gemini] Error summarizing session:", error.message);
    return "Sorry, I couldn't summarize the session right now.";
  }
}









// Temporary test (optional)
if (process.env.NODE_ENV !== "production") {
  (async () => {
    console.log("🚀 Testing Gemini API connection...");
    try {
      const response = await geminiClient.post("", {
        contents: [{ parts: [{ text: "Hello Gemini, are you alive?" }] }],
      });
      console.log("✅ Gemini API test success!");
      console.log(response.data);
    } catch (error) {
      console.error("❌ Gemini API test failed!");
      console.error(error.response?.data || error.message);
    }
  })();
}
