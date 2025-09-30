const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const multer = require("multer");
const imagekit = require("../utils/imagekit");
const User = require("../models/User");
const fs = require("fs");

// Multer setup for file uploads
const upload = multer({ dest: "uploads/" });

// POST /api/users/:id/upload-profile-pic - upload profile picture
router.post(
  "/:id/upload-profile-pic",
  auth,
  upload.single("profilePic"),
  async (req, res) => {
    try {
      if (req.user._id.toString() !== req.params.id) {
        return res.status(403).json({ message: "Not authorized" });
      }
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      // Upload to ImageKit
      const fileBuffer = fs.readFileSync(req.file.path);
      const uploadResponse = await imagekit.upload({
        file: fileBuffer,
        fileName: req.file.originalname,
        folder: "/studentcollab/profile-pics/",
      });
      // Remove local file
      fs.unlinkSync(req.file.path);
      // Update user profilePic
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { profilePic: uploadResponse.url },
        { new: true }
      ).select("-password");
      res.json({ profilePic: uploadResponse.url, user });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;
