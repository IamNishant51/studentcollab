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
    console.log("[createRoom] Request:", req.body, "User:", req.user._id);
    const { roomId } = req.body;
    const room = new Room({
      roomId,
      adminId: req.user._id,
      participants: [req.user._id],
      access: [{ userId: req.user._id, canEdit: true }],
    });
    await room.save();
    console.log("[createRoom] Room created successfully:", room.roomId);
    res.status(201).json(room);
  } catch (err) {
    console.error("[createRoom] Error:", err.message);
    res.status(500).json({ message: err.message });
  }
};

exports.joinRoom = async (req, res) => {
  try {
    const requestedId = req.params.id;
    console.log(
      "[joinRoom] Looking for room:",
      requestedId,
      "User:",
      req.user._id
    );
    let room = await Room.findOne({ roomId: requestedId });

    if (!room) {
      // Auto-create room if it does not exist
      console.log(
        "[joinRoom] Room not found, creating new room with id:",
        requestedId
      );
      room = new Room({
        roomId: requestedId,
        adminId: req.user._id,
        participants: [req.user._id],
        access: [{ userId: req.user._id, canEdit: true }],
      });
      await room.save();
      console.log("[joinRoom] New room created and joined:", room.roomId);
      return res.status(201).json(room);
    }

    console.log(
      "[joinRoom] Room found, current participants:",
      room.participants
    );
    if (!room.participants.includes(req.user._id)) {
      room.participants.push(req.user._id);
      room.access.push({ userId: req.user._id, canEdit: false });
      await room.save();
      console.log("[joinRoom] User added to room");
    }
    res.json(room);
  } catch (err) {
    console.error("[joinRoom] Error:", err.message);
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

// Allow a user to leave a room
exports.leaveRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.id });
    if (!room) {
      // If room is already gone, respond OK to avoid UX error
      return res.json({ message: "Left room" });
    }

    const userId = req.user._id.toString();

    // Remove user from participants and access
    room.participants = room.participants.filter(
      (p) => p.toString() !== userId
    );
    room.access = room.access.filter((a) => a.userId.toString() !== userId);

    // If the leaving user was admin, transfer admin to next participant if any
    if (room.adminId.toString() === userId) {
      if (room.participants.length > 0) {
        const newAdminId = room.participants[0];
        room.adminId = newAdminId;
        // ensure new admin has edit access
        const entry = room.access.find(
          (a) => a.userId.toString() === newAdminId.toString()
        );
        if (entry) entry.canEdit = true;
        else room.access.push({ userId: newAdminId, canEdit: true });
      } else {
        // No participants left; optionally could delete room. Keep it minimal and just save state.
      }
    }

    await room.save();

    const io = req.app.get("io");
    if (io) io.to(req.params.id).emit("participant_removed", { userId });

    res.json({ message: "Left room" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin removes a participant from a room
exports.removeParticipant = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.id });
    if (!room) return res.status(404).json({ message: "Room not found" });
    if (room.adminId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: "userId required" });

    room.participants = room.participants.filter(
      (p) => p.toString() !== userId
    );
    room.access = room.access.filter((a) => a.userId.toString() !== userId);
    await room.save();

    const io = req.app.get("io");
    if (io) io.to(req.params.id).emit("participant_removed", { userId });

    res.json({ message: "Participant removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
