require("dotenv").config({ path: ".env" });
const GeminiClient = require("./utils/geminiClient");

async function testChatbot() {
  console.log("Testing Groq API integration...");
  const client = new GeminiClient();
  
  if (!client.groq) {
    console.error("❌ Groq client failed to initialize! Check your GROQ_API_KEY in .env");
    return;
  }

  // A tiny dummy patient profile to give context to the chatbot
  const dummyProfile = {
    age: 30,
    weight_kg: 70,
    height_cm: 175,
    diseaseCondition: "None",
    mealPreference: "Vegetarian",
    healthGoal: "Stay healthy"
  };

  try {
    console.log("Sending a test question to the chatbot: 'What should I eat for breakfast?'");
    const response = await client.answerChatQuery(dummyProfile, null, [], "What should I eat for breakfast?");
    console.log("\n✅ Chatbot Response:\n------------------\n" + response);
  } catch (err) {
    console.error("❌ Error communicating with Groq API:", err.message);
  }
}

testChatbot();
