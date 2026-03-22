const env = require("../config/env");
const RoomSnapshot = require("../models/RoomSnapshot");

const persistSnapshot = async (roomState) => {
  if (!env.useMongo) {
    return;
  }

  await RoomSnapshot.create({
    roomId: roomState.roomId,
    version: roomState.version,
    language: roomState.language,
    code: roomState.code,
    updatedBy: roomState.updatedBy
  });
};

const getRecentHistory = async (roomId, limit = 20) => {
  if (!env.useMongo) {
    return [];
  }

  return RoomSnapshot.find({ roomId }).sort({ version: -1 }).limit(limit).lean();
};

module.exports = { persistSnapshot, getRecentHistory };
