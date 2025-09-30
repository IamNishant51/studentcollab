const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const postController = require("../controllers/postController");

// Get all posts
router.get("/", auth, postController.getPosts);

const upload = require("../middlewares/uploadMiddleware");
// Use 'image' as the field name for file upload
router.post("/create", auth, upload.single("image"), postController.createPost);
router.put("/:id", auth, upload.single("image"), postController.editPost);
router.delete("/:id", auth, postController.deletePost);
router.post("/:id/like", auth, postController.likePost);
router.post("/:id/comment", auth, postController.commentPost);
router.post("/:id/share", auth, postController.sharePost);

module.exports = router;
