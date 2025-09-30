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
    console.error("[GET /api/auth/users/:id]", err);
    res.status(500).json({ message: err.message });
  }
});

router.post("/signup", signup);
router.post("/login", login);
router.post("/google", googleAuth);

// Google OAuth2 routes
router.get(
  "/google",
  (req, res, next) => {
    console.log("[Google OAuth] /api/auth/google route hit");
    next();
  },
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  (req, res, next) => {
    console.log("[Google OAuth] /api/auth/google/callback route hit");
    next();
  },
  passport.authenticate("google", { session: false, failureRedirect: "/" }),
  (req, res) => {
    console.log(
      "[Google OAuth] Successful, user:",
      req.user && req.user.email,
      "token:",
      req.user && req.user.token
    );
    // Redirect to frontend with JWT token
    const token = req.user.token;
    res.redirect(`${process.env.FRONTEND_URL}/oauth-callback?token=${token}`);
  }
);

module.exports = router;
