const mongoose = require("mongoose");

const roomSnapshotSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, index: true },
    version: { type: Number, required: true },
    language: { type: String, required: true },
    code: { type: String, required: true },
    updatedBy: { type: String, default: "system" }
  },
  { timestamps: true }
);

roomSnapshotSchema.index({ roomId: 1, version: -1 });

module.exports = mongoose.model("RoomSnapshot", roomSnapshotSchema);
