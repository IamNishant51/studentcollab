const express = require("express");
const passport = require("passport");
const router = express.Router();
const { signup, login, googleAuth } = require("../controllers/authController");
const auth = require("../middlewares/authMiddleware");

// Get user profile by ID (for login persistence)
const mongoose = require("mongoose");
router.get("/users/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    const user = await require("../models/User")
      .findById(req.params.id)
      .select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/signup", signup);
router.post("/login", login);
router.post("/google", googleAuth);

// Google OAuth2 routes
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/" }),
  (req, res) => {
    const token = req.user.token;
    res.redirect(`${process.env.FRONTEND_URL}/oauth-callback?token=${token}`);
  }
);

module.exports = router;
