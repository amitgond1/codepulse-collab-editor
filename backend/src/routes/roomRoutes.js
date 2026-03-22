const express = require("express");
const { createRoom, getRoom, getRoomHistory } = require("../controllers/roomController");

const router = express.Router();

router.post("/", createRoom);
router.get("/:roomId", getRoom);
router.get("/:roomId/history", getRoomHistory);

module.exports = router;
