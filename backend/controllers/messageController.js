// Add or update a reaction to a message
exports.addReaction = async (req, res) => {
  try {
    const { id } = req.params; // message id
    const { emoji } = req.body;
    if (!emoji) return res.status(400).json({ message: "Emoji required" });
    const msg = await Message.findById(id).select("+reactions");
    if (!msg) return res.status(404).json({ message: "Message not found" });
    // Remove any previous reaction by this user
    msg.reactions = msg.reactions.filter(
      (r) => String(r.userId) !== String(req.user._id)
    );
    // Add new reaction
    msg.reactions.push({ userId: req.user._id, emoji });
    await msg.save();
    res.json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Remove a user's reaction from a message
exports.removeReaction = async (req, res) => {
  try {
    const { id } = req.params; // message id
    const msg = await Message.findById(id).select("+reactions");
    if (!msg) return res.status(404).json({ message: "Message not found" });
    const before = msg.reactions.length;
    msg.reactions = msg.reactions.filter(
      (r) => String(r.userId) !== String(req.user._id)
    );
    if (msg.reactions.length === before)
      return res.status(404).json({ message: "No reaction to remove" });
    await msg.save();
    res.json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const Message = require("../models/Message");
const Room = require("../models/Room");
const imagekit = require("../utils/imagekit");
const fs = require("fs");

exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, groupId, text, replyTo } = req.body;
    const message = new Message({
      senderId: req.user._id,
      receiverId,
      groupId,
      text,
      replyTo,
    });
    await message.save();
    // populate sender and replyTo for frontend convenience
    await message.populate("senderId", "username profilePic");
    await message.populate({
      path: "replyTo",
      populate: { path: "senderId", select: "username profilePic" },
    });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    // chatId can be userId (for 1-1) or groupId (for group chat)
    // For 1-1 chats, include messages sent by me to chatId and by chatId to me
    const query = {
      $or: [
        { groupId: chatId },
        { $and: [{ receiverId: chatId }, { senderId: req.user._id }] },
        { $and: [{ receiverId: req.user._id }, { senderId: chatId }] },
      ],
    };
    const messages = await Message.find(query)
      .select("+reactions")
      .populate("senderId", "username profilePic")
      .populate({
        path: "replyTo",
        populate: { path: "senderId", select: "username profilePic" },
      })
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const msg = await Message.findById(id);
    if (!msg) return res.status(404).json({ message: "Message not found" });
    if (String(msg.senderId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not allowed" });
    }
    await msg.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Mark a message as read by the current user
exports.markRead = async (req, res) => {
  try {
    const { id } = req.params; // message id
    const msg = await Message.findById(id);
    if (!msg) return res.status(404).json({ message: "Message not found" });
    const userId = req.user._id;
    if (!msg.readBy.map(String).includes(String(userId))) {
      msg.readBy.push(userId);
      await msg.save();
      // Emit via socket.io if available on app
      try {
        const io = req.app.get("io");
        if (io) io.emit("message_read", { messageId: msg._id, userId });
      } catch (e) {
        // ignore
      }
    }
    res.json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Upload an attachment and optionally create a message
exports.uploadAttachment = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file" });
    const fileBuffer = fs.readFileSync(req.file.path);
    const uploadResponse = await imagekit.upload({
      file: fileBuffer,
      fileName: req.file.originalname,
      folder: "/studentcollab/message-attachments/",
    });
    fs.unlinkSync(req.file.path);
    const { receiverId, groupId, text, replyTo } = req.body;
    const message = new Message({
      senderId: req.user._id,
      receiverId,
      groupId,
      text,
      attachment: uploadResponse.url,
      replyTo,
    });
    await message.save();
    // populate for client
    await message.populate("senderId", "username profilePic");
    await message.populate({
      path: "replyTo",
      populate: { path: "senderId", select: "username profilePic" },
    });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
