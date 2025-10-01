require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const passport = require("passport");
require("./config/passport");

const app = express();

// Middleware
// Enable CORS for all API routes (allow dev frontend on :5173)
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use(passport.initialize());

// Connect to MongoDB
connectDB();

// Users route for chat list (must be after app is defined)
app.use("/api/users", require("./routes/userRoutes"));
// Profile pic upload route
app.use("/api/users", require("./routes/userUploadRoutes"));

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/posts", require("./routes/postRoutes"));
app.use("/api/stories", require("./routes/storyRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/rooms", require("./routes/roomRoutes"));
// Code execution route
app.use("/api/execute", require("./routes/execute"));

// Basic route
app.get("/", (req, res) => {
  res.send("API is running");
});

const http = require("http");
const { Server } = require("socket.io");
const Room = require("./models/Room");
const Message = require("./models/Message");
const jwt = require("jsonwebtoken");
const User = require("./models/User");

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// In-memory map of online users -> set of socket ids
const onlineUsers = new Map();

// Attach io to app so controllers can emit events if needed
app.set("io", io);

// Socket.io authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error("No token"));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) return next(new Error("User not found"));
    socket.user = user;
    next();
  } catch (err) {
    next(new Error("Authentication error"));
  }
});

io.on("connection", (socket) => {
  // Join room
  socket.on("join_room", async ({ roomId }) => {
    socket.join(roomId);
    socket.to(roomId).emit("user_joined", { userId: socket.user._id });
  });

  // Presence: mark online
  const userId = String(socket.user._id);
  const sockets = onlineUsers.get(userId) || new Set();
  sockets.add(socket.id);
  onlineUsers.set(userId, sockets);
  // broadcast user online
  io.emit("user_online", { userId });

  // Send message
  socket.on("send_message", async ({ roomId, text }) => {
    const message = new Message({
      senderId: socket.user._id,
      groupId: roomId,
      text,
    });
    await message.save();
    io.to(roomId).emit("receive_message", message);
  });

  // Typing indicators
  socket.on("typing", ({ roomId }) => {
    socket.to(roomId).emit("typing", { userId: socket.user._id });
  });
  socket.on("stop_typing", ({ roomId }) => {
    socket.to(roomId).emit("stop_typing", { userId: socket.user._id });
  });

  // Code update (collaborative editor)
  socket.on("code_update", async ({ roomId, code }) => {
    const room = await Room.findOne({ roomId });
    if (room) {
      room.currentCode = code;
      await room.save();
      socket.to(roomId).emit("code_update", { code });
    }
  });

  // Grant/revoke access
  socket.on("grant_access", async ({ roomId, userId, canEdit }) => {
    const room = await Room.findOne({ roomId });
    if (room && room.adminId.toString() === socket.user._id.toString()) {
      const accessEntry = room.access.find(
        (a) => a.userId.toString() === userId
      );
      if (accessEntry) {
        accessEntry.canEdit = canEdit;
      } else {
        room.access.push({ userId, canEdit });
      }
      await room.save();
      io.to(roomId).emit("access_updated", { userId, canEdit });
    }
  });

  // Room invite: admin invites a follower/user to join a room
  socket.on("room_invite", async ({ roomId, toUserId }) => {
    try {
      const room = await Room.findOne({ roomId });
      if (!room) return;
      if (room.adminId.toString() !== socket.user._id.toString()) return;
      const targets = onlineUsers.get(String(toUserId));
      if (!targets || targets.size === 0) return;
      const payload = {
        roomId,
        from: {
          _id: socket.user._id,
          username: socket.user.username || socket.user.name || "",
          profilePic: socket.user.profilePic || "",
        },
      };
      for (const sid of targets) io.to(sid).emit("room_invite", payload);
    } catch {}
  });

  // Invite response: invited user accepts/declines; notify inviter
  socket.on(
    "room_invite_response",
    async ({ roomId, notifyUserId, accepted }) => {
      try {
        const targets = onlineUsers.get(String(notifyUserId));
        if (!targets || targets.size === 0) return;
        const payload = {
          roomId,
          userId: socket.user._id,
          accepted: !!accepted,
        };
        for (const sid of targets)
          io.to(sid).emit("room_invite_response", payload);
      } catch {}
    }
  );

  socket.on("disconnect", () => {
    // Remove socket from onlineUsers
    const userId = String(socket.user._id);
    const sockets = onlineUsers.get(userId);
    if (sockets) {
      sockets.delete(socket.id);
      if (sockets.size === 0) {
        onlineUsers.delete(userId);
        io.emit("user_offline", { userId });
      } else {
        onlineUsers.set(userId, sockets);
      }
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT);
