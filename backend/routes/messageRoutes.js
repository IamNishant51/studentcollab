const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const messageController = require("../controllers/messageController");
const multer = require("multer");

const upload = multer({ dest: "uploads/" });

router.post("/send", auth, messageController.sendMessage);
router.get("/:chatId", auth, messageController.getMessages);
router.delete("/:id", auth, messageController.deleteMessage);
router.post("/:id/reactions", auth, messageController.addReaction);
router.delete("/:id/reactions", auth, messageController.removeReaction);
router.post("/:id/read", auth, messageController.markRead);
router.post(
  "/upload",
  auth,
  upload.single("attachment"),
  messageController.uploadAttachment
);

module.exports = router;
