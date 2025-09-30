const User = require("../models/User");

exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("_id username email profilePic bio skills followers following")
      .populate({
        path: "followers",
        select: "_id username profilePic",
      })
      .populate({
        path: "following",
        select: "_id username profilePic",
      });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFollowStatus = async (req, res) => {
  try {
    const userId = req.user._id;
    const targetId = req.params.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    const isFollowing = user.following.includes(targetId);
    res.json({ isFollowing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
