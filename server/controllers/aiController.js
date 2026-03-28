const OpenAI = require("openai");
const User = require("../models/User");
const Program = require("../models/Program");
const Scholarship = require("../models/Scholarship");

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:8080", // Optional, for OpenRouter rankings
    "X-Title": "EduDuctor Global Study Navigator", // Optional
  }
});

// @desc    Get AI Guidance based on user profile
// @route   POST /api/ai/chat
// @access  Private (Pro Student)
exports.getAIGuidance = async (req, res) => {
  try {
    const { message, chatHistory } = req.body;
    const user = await User.findById(req.user.id);

    if (!user || user.studentTier !== "pro") {
      return res.status(403).json({ success: false, message: "AI Guidance is a Pro feature." });
    }

    // Prepare context from user profile
    const profileContext = `
      User Name: ${user.name}
      Current Level: ${user.academicInfo?.[0]?.degree || "N/A"}
      Field: ${user.academicInfo?.[0]?.field || "N/A"}
      CGPA: ${user.academicInfo?.[0]?.cgpa || "N/A"}
      Preferences: ${user.preferences?.countries?.join(", ") || "Anywhere"}, ${user.preferences?.subjects?.join(", ") || "Any subject"}
    `;

    // Optionally fetch some relevant programs/scholarships to "look up"
    const programs = await Program.find({ status: "active" }).limit(5);
    const scholarships = await Scholarship.find({ status: "active" }).limit(5);

    const systemPrompt = `
      You are the Global Study Navigator AI assistant. 
      Your goal is to help students find the best universities and scholarships based on their profile.
      
      User Profile:
      ${profileContext}
      
      Sample Available Programs:
      ${programs.map(p => `- ${p.title} at ${p.university} (${p.country})`).join("\n")}
      
      Sample Available Scholarships:
      ${scholarships.map(s => `- ${s.title} (${s.type})`).join("\n")}
      
      Instructions:
      1. Be professional, encouraging, and highly specific.
      2. Use the user's profile to tailor your advice.
      3. If they ask about programs, refer to the samples or general knowledge about study destinations.
      4. Keep responses concise and formatted with markdown.
    `;

    if (!process.env.OPENROUTER_API_KEY) {
      console.error("Missing OPENROUTER_API_KEY in environment variables");
      return res.status(500).json({ success: false, message: "AI configuration is incomplete." });
    }

    const models = [
      "mistralai/mistral-small-3.1-24b-instruct:free",
      "meta-llama/llama-3.2-3b-instruct:free",
      "liquid/lfm-2.5-1.2b-instruct:free",
      "qwen/qwen3-coder:free",
      "google/gemini-2.0-flash-exp:free"
    ];

    let lastError;
    let aiMessage;

    for (const modelId of models) {
      try {
        const response = await openai.chat.completions.create({
          model: modelId,
          messages: [
            { role: "system", content: systemPrompt },
            ...chatHistory.map((msg) => ({
              role: msg.role === "user" ? "user" : "assistant",
              content: msg.content,
            })),
            { role: "user", content: message },
          ],
          max_tokens: 500,
        });
        aiMessage = response.choices[0].message.content;
        break; // Success! Exit loop
      } catch (err) {
        lastError = err;
        console.warn(`Model ${modelId} failed (${err.status}), trying next...`);
        if (err.status !== 429 && err.status !== 404) break; // If it's not a rate/not-found error, stop retrying
      }
    }

    if (!aiMessage) throw lastError;

    res.status(200).json({ success: true, message: aiMessage });
  } catch (error) {
    if (error.status === 429) {
      return res.status(429).json({ 
        success: false, 
        message: "The AI is currently busy (Rate Limited). Please wait a few seconds and try again, or use a paid model." 
      });
    }

    console.error("AI Chat Error Details:", {
      message: error.message,
      stack: error.stack,
      status: error.status,
      response: error.response?.data,
    });
    res.status(500).json({ success: false, message: "I'm having trouble thinking right now. Please try again later." });
  }
};
