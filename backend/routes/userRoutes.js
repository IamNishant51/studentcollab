const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");

// GET /api/users - get all users except current user
router.get("/", auth, async (req, res) => {
  try {
    const users = await require("../models/User")
      .find({ _id: { $ne: req.user._id } })
      .select("_id username email profilePic");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/:id - update user profile
router.put("/:id", auth, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: "Not authorized" });
    }
    const { username, bio, skills, profilePic } = req.body;
    const user = await require("../models/User")
      .findByIdAndUpdate(
        req.params.id,
        { username, bio, skills, profilePic },
        { new: true }
      )
      .select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
