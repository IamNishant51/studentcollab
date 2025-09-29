const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const storyController = require("../controllers/storyController");

// Get all stories
router.get("/", auth, storyController.getStories);

router.post("/create", auth, storyController.createStory);
router.delete("/:id/delete", auth, storyController.deleteStory);

module.exports = router;
