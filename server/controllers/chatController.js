const PatientProfile = require("../models/PatientProfile");
const MealPlan = require("../models/MealPlan");
const GeminiClient = require("../utils/geminiClient");

let geminiClient;
try {
  geminiClient = new GeminiClient();
} catch (error) {
  console.warn("GeminiClient initialization failed in chatController:", error.message);
  // Create a mock fallback
  geminiClient = {
    answerChatQuery: async () => "Mock response: API not configured or unavailable.",
  };
}

/**
 * Handle patient chat query
 * POST /api/chat
 */
const handleChatQuery = async (req, res) => {
  try {
    const userId = req.user.id;
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Message string is required",
      });
    }

    // Find the patient's context
    const patientProfile = await PatientProfile.findOne({ user: userId }).lean();
    if (!patientProfile) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found. Please create your profile first.",
      });
    }

    // Load their latest meal plan, if any, to provide context
    const latestMealPlan = await MealPlan.findOne({ patient: patientProfile._id })
      .sort({ generatedAt: -1 })
      .lean();

    // Call the AI
    const apiResponse = await geminiClient.answerChatQuery(
      patientProfile,
      latestMealPlan,
      history,
      message
    );

    res.status(200).json({
      success: true,
      data: {
        role: "assistant",
        content: apiResponse,
      },
    });
  } catch (error) {
    console.error("Error handling chat query:", error);
    res.status(500).json({
      success: false,
      message: "An error occurred while communicating with the chat service.",
      error: error.message,
    });
  }
};

module.exports = {
  handleChatQuery,
};
