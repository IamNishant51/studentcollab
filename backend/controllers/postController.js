// Get all posts
exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find({})
      .populate("author", "username profilePic")
      .populate({
        path: "comments",
        populate: { path: "author", select: "username profilePic" },
      })
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const User = require("../models/User");

const fs = require("fs");
const imagekit = require("../utils/imagekit");

exports.createPost = async (req, res) => {
  try {
    const { content, codeSnippet } = req.body;
    let image = req.body.image;
    if (req.file) {
      // Upload to ImageKit
      const fileBuffer = fs.readFileSync(req.file.path);
      const uploadResponse = await imagekit.upload({
        file: fileBuffer,
        fileName: req.file.filename,
      });
      image = uploadResponse.url;
      // Optionally delete local file after upload
      fs.unlinkSync(req.file.path);
    }
    const post = new Post({
      author: req.user._id,
      content,
      image,
      codeSnippet,
    });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (!post.likes.includes(req.user._id)) {
      post.likes.push(req.user._id);
      await post.save();
    }
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.commentPost = async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    const comment = new Comment({
      post: post._id,
      author: req.user._id,
      text,
    });
    await comment.save();
    post.comments.push(comment._id);
    await post.save();
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sharePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (!post.shares.includes(req.user._id)) {
      post.shares.push(req.user._id);
      await post.save();
    }
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
