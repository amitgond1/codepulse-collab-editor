const { roomSchema, codeChangeSchema } = require("../utils/validators");
const { SOCKET_EVENTS } = require("../utils/events");
const {
  ensureRoomState,
  getRoomState,
  addParticipant,
  removeParticipant,
  getParticipants,
  applyCodeChange
} = require("../services/roomService");
const { persistSnapshot } = require("../services/persistenceService");

const registerCollabHandlers = (io, socket) => {
  socket.on(SOCKET_EVENTS.JOIN_ROOM, async (payload) => {
    try {
      const parsed = roomSchema.parse(payload);
      const { roomId, username, language } = parsed;

      socket.join(roomId);
      socket.data.userId = socket.id;
      socket.data.username = username;
      socket.data.roomId = roomId;
      socket.data.language = language;

      await ensureRoomState(roomId, language);
      await addParticipant(roomId, {
        userId: socket.id,
        username,
        joinedAt: Date.now()
      });

      const [roomState, participants] = await Promise.all([getRoomState(roomId), getParticipants(roomId)]);

      socket.emit(SOCKET_EVENTS.SYNC_CODE, {
        ...roomState,
        participants
      });

      io.to(roomId).emit(SOCKET_EVENTS.ROOM_PARTICIPANTS_UPDATED, participants);
    } catch (error) {
      socket.emit(SOCKET_EVENTS.ERROR, {
        message: "Failed to join room",
        details: error.message
      });
    }
  });

  socket.on(SOCKET_EVENTS.CODE_CHANGE, async (payload) => {
    try {
      const parsed = codeChangeSchema.parse(payload);
      const roomId = parsed.roomId;
      const language = parsed.language;
      const code = parsed.code;
      const userId = socket.data.userId || socket.id;

      const nextState = await applyCodeChange({
        roomId,
        language,
        code,
        userId,
        baseVersion: parsed.baseVersion
      });

      await persistSnapshot(nextState);

      socket.to(roomId).emit(SOCKET_EVENTS.CODE_UPDATED, {
        code: nextState.code,
        language: nextState.language,
        version: nextState.version,
        updatedBy: nextState.updatedBy,
        updatedAt: nextState.updatedAt
      });

      socket.emit(SOCKET_EVENTS.CODE_SAVED, {
        version: nextState.version,
        hadConflict: nextState.hadConflict,
        updatedAt: nextState.updatedAt
      });
    } catch (error) {
      socket.emit(SOCKET_EVENTS.ERROR, {
        message: "Failed to apply code change",
        details: error.message
      });
    }
  });

  socket.on(SOCKET_EVENTS.USER_TYPING, ({ roomId }) => {
    if (!roomId || !socket.data.username) {
      return;
    }

    socket.to(roomId).emit(SOCKET_EVENTS.TYPING_INDICATOR, {
      userId: socket.id,
      username: socket.data.username,
      isTyping: true
    });
  });

  socket.on(SOCKET_EVENTS.USER_STOPPED_TYPING, ({ roomId }) => {
    if (!roomId || !socket.data.username) {
      return;
    }

    socket.to(roomId).emit(SOCKET_EVENTS.TYPING_INDICATOR, {
      userId: socket.id,
      username: socket.data.username,
      isTyping: false
    });
  });

  const leaveRoom = async () => {
    try {
      const { roomId, userId } = socket.data;
      if (!roomId || !userId) {
        return;
      }

      await removeParticipant(roomId, userId);
      const participants = await getParticipants(roomId);
      io.to(roomId).emit(SOCKET_EVENTS.ROOM_PARTICIPANTS_UPDATED, participants);
      socket.leave(roomId);
      socket.data.roomId = null;
    } catch (error) {
      socket.emit(SOCKET_EVENTS.ERROR, {
        message: "Failed to leave room",
        details: error.message
      });
    }
  };

  socket.on(SOCKET_EVENTS.LEAVE_ROOM, leaveRoom);

  socket.on("disconnect", async () => {
    await leaveRoom();
  });
};

module.exports = { registerCollabHandlers };
