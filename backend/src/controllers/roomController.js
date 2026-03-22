const { StatusCodes } = require("http-status-codes");
const {
  createRoomId,
  ensureRoomState,
  getRoomState,
  getParticipants
} = require("../services/roomService");
const { getRecentHistory } = require("../services/persistenceService");
const env = require("../config/env");

const createRoom = async (req, res, next) => {
  try {
    const language = req.body?.language || env.defaultLanguage;
    const roomId = createRoomId();
    await ensureRoomState(roomId, language);

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: { roomId, language }
    });
  } catch (error) {
    next(error);
  }
};

const getRoom = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    await ensureRoomState(roomId);
    const [state, participants] = await Promise.all([getRoomState(roomId), getParticipants(roomId)]);

    res.status(StatusCodes.OK).json({
      success: true,
      data: { ...state, participants }
    });
  } catch (error) {
    next(error);
  }
};

const getRoomHistory = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const history = await getRecentHistory(roomId, 30);
    res.status(StatusCodes.OK).json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createRoom, getRoom, getRoomHistory };
