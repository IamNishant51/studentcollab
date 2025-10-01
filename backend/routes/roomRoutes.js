const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const roomController = require("../controllers/roomController");

// Get room info by roomId
router.get("/:id", auth, roomController.getRoom);

router.post("/create", auth, roomController.createRoom);
router.post("/:id/join", auth, roomController.joinRoom);
router.post("/:id/grantAccess", auth, roomController.grantAccess);

module.exports = router;
