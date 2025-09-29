const Message = require("../models/Message");
const Room = require("../models/Room");

exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, groupId, text } = req.body;
    const message = new Message({
      senderId: req.user._id,
      receiverId,
      groupId,
      text,
    });
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    // chatId can be userId (for 1-1) or groupId (for group chat)
    const messages = await Message.find({
      $or: [{ receiverId: chatId }, { groupId: chatId }],
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
