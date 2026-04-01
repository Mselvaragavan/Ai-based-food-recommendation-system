const express = require("express");
const { handleChatQuery } = require("../controllers/chatController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Route to handle patient chat queries
// Allowed for patients only (or possibly doctors too if they need to ask on behalf of patient, but starting with patient)
router.post("/", protect, authorize("patient"), handleChatQuery);

module.exports = router;
