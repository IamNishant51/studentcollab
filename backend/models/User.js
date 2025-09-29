const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String }, // Not required for Google auth
    profilePic: { type: String },
    skills: [{ type: String }],
    bio: { type: String },
    googleId: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
