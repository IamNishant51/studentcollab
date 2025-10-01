const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const userController = require("../controllers/userController");

// User search by username or email (must be before /:id route)
router.get("/search", auth, async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res
        .status(401)
        .json({ message: "Unauthorized: user not found in request" });
    }
    const q = req.query.q || "";
    const users = await require("../models/User")
      .find({
        $and: [
          { _id: { $ne: req.user._id } },
          {
            $or: [
              { username: { $regex: q, $options: "i" } },
              { email: { $regex: q, $options: "i" } },
            ],
          },
        ],
      })
      .select("_id username email profilePic");
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get follow status for a user (must be before /:id route)
router.get("/:id/follow-status", auth, userController.getFollowStatus);

// Get current user's followers (populated)
router.get("/me/followers", auth, async (req, res) => {
  try {
    const user = await require("../models/User")
      .findById(req.user._id)
      .select("followers")
      .populate({ path: "followers", select: "_id username profilePic" });
    res.json({ followers: user?.followers || [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user profile by ID (keep this last)
router.get("/:id", auth, userController.getUserProfile);

// Follow a user

// Utility to ensure followers/following are always populated with user objects
async function getPopulatedUser(userId) {
  const User = require("../models/User");
  return await User.findById(userId)
    .select("_id username email profilePic bio skills followers following")
    .populate({ path: "followers", select: "_id username profilePic" })
    .populate({ path: "following", select: "_id username profilePic" });
}

// Follow a user and return updated user with populated followers/following
router.post("/:id/follow", auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const targetId = req.params.id;
    if (userId.toString() === targetId)
      return res.status(400).json({ message: "Cannot follow yourself" });
    const User = require("../models/User");
    const user = await User.findById(userId);
    const target = await User.findById(targetId);
    if (!user || !target)
      return res.status(404).json({ message: "User not found" });
    if (user.following.includes(targetId))
      return res.status(400).json({ message: "Already following" });
    user.following.push(targetId);
    target.followers.push(userId);
    await user.save();
    await target.save();
    // Always return fully populated user object
    const updatedUser = await getPopulatedUser(userId);
    res.json({ message: "Followed", user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Unfollow a user

// Unfollow a user and return updated user with populated followers/following
router.post("/:id/unfollow", auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const targetId = req.params.id;
    if (userId.toString() === targetId)
      return res.status(400).json({ message: "Cannot unfollow yourself" });
    const User = require("../models/User");
    const user = await User.findById(userId);
    const target = await User.findById(targetId);
    if (!user || !target)
      return res.status(404).json({ message: "User not found" });
    user.following = user.following.filter((id) => id.toString() !== targetId);
    target.followers = target.followers.filter(
      (id) => id.toString() !== userId.toString()
    );
    await user.save();
    await target.save();
    // Always return fully populated user object
    const updatedUser = await getPopulatedUser(userId);
    res.json({ message: "Unfollowed", user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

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
