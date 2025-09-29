// Get room info by roomId
exports.getRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.id })
      .populate("adminId", "username profilePic")
      .populate("participants", "username profilePic");
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const Room = require("../models/Room");
const User = require("../models/User");

exports.createRoom = async (req, res) => {
  try {
    const { roomId } = req.body;
    const room = new Room({
      roomId,
      adminId: req.user._id,
      participants: [req.user._id],
      access: [{ userId: req.user._id, canEdit: true }],
    });
    await room.save();
    res.status(201).json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.joinRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.id });
    if (!room) return res.status(404).json({ message: "Room not found" });
    if (!room.participants.includes(req.user._id)) {
      room.participants.push(req.user._id);
      room.access.push({ userId: req.user._id, canEdit: false });
      await room.save();
    }
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.grantAccess = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.id });
    if (!room) return res.status(404).json({ message: "Room not found" });
    if (room.adminId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    const { userId, canEdit } = req.body;
    const accessEntry = room.access.find((a) => a.userId.toString() === userId);
    if (accessEntry) {
      accessEntry.canEdit = canEdit;
    } else {
      room.access.push({ userId, canEdit });
    }
    await room.save();
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
