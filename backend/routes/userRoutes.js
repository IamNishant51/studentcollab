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

module.exports = router;
