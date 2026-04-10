const roomService = require('../services/roomService');
const { SOCKET_EVENTS, MESSAGE_TYPES } = require('../../../shared/constants');
const logger = require('../middleware/logger');

/**
 * Register all socket event handlers for a connection
 * @param {import('socket.io').Socket} socket
 * @param {import('socket.io').Server} io
 */
function registerSocketHandlers(socket, io) {
  logger.info(`Socket connected: ${socket.id}`);

  // ─── room:create ────────────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_CREATE, async ({ question, userName }) => {
    try {
      if (!question?.trim()) {
        return socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Question is required' });
      }

      const { room } = roomService.createRoom(question, userName);
      const joinResult = roomService.joinRoom(room.id, socket.id, userName);

      if (!joinResult.success) {
        return socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: joinResult.error });
      }

      socket.join(room.id);

      const freshRoom = roomService.getRoom(room.id);
      socket.emit(SOCKET_EVENTS.ROOM_STATE, {
        room: freshRoom,
        currentUser: joinResult.user,
      });

      logger.info(`Room created: ${room.id} by ${userName}`);

      // Schedule auto-close
      roomService.scheduleExpiry(room.id, (expiredRoomId) => {
        const expMsg = roomService.addSystemMessage(expiredRoomId, 'Room has expired after 15 minutes.');
        if (expMsg) {
          io.to(expiredRoomId).emit(SOCKET_EVENTS.MESSAGE_RECEIVE, expMsg);
        }
        io.to(expiredRoomId).emit(SOCKET_EVENTS.ROOM_CLOSE, { roomId: expiredRoomId, reason: 'timeout' });
      });

      // Trigger AI welcome (non-blocking)
      _sendAIWelcome(room.id, io, socket.id);
    } catch (err) {
      logger.error('room:create error', err);
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Failed to create room' });
    }
  });

  // ─── room:join ──────────────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_JOIN, async ({ roomId, userName }) => {
    try {
      const joinResult = roomService.joinRoom(roomId, socket.id, userName);

      if (!joinResult.success) {
        return socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: joinResult.error });
      }

      socket.join(roomId);

      // Send full room state to the joining user
      socket.emit(SOCKET_EVENTS.ROOM_STATE, {
        room: joinResult.room,
        currentUser: joinResult.user,
      });

      // Notify others
      const sysMsg = roomService.addSystemMessage(roomId, `${joinResult.user.name} joined the room.`);
      if (sysMsg) {
        io.to(roomId).emit(SOCKET_EVENTS.MESSAGE_RECEIVE, sysMsg);
      }

      // Broadcast updated participant list
      io.to(roomId).emit(SOCKET_EVENTS.USER_ONLINE, {
        user: joinResult.user,
        participants: joinResult.room.participants,
      });

      logger.info(`User ${joinResult.user.name} joined room ${roomId}`);
    } catch (err) {
      logger.error('room:join error', err);
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Failed to join room' });
    }
  });

  // ─── room:leave ─────────────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_LEAVE, ({ roomId, userId }) => {
    _handleLeave(socket, io, roomId, userId);
  });

  // ─── message:send ───────────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.MESSAGE_SEND, async ({ roomId, userId, userName, content }) => {
    try {
      if (!content?.trim()) return;

      // Optimistic: store and broadcast user message immediately
      const message = roomService.sendMessage(roomId, userId, userName, content);
      if (!message) {
        return socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Room not found or closed' });
      }

      io.to(roomId).emit(SOCKET_EVENTS.MESSAGE_RECEIVE, message);

      // Signal AI is typing
      io.to(roomId).emit(SOCKET_EVENTS.AI_TYPING, { roomId });

      // Generate AI response async
      const aiMessage = await roomService.generateAIResponse(roomId, content);
      if (aiMessage) {
        io.to(roomId).emit(SOCKET_EVENTS.AI_RESPONSE, aiMessage);
      }
    } catch (err) {
      logger.error('message:send error', err);
    }
  });

  // ─── user:typing ────────────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.USER_TYPING, ({ roomId, userId, userName }) => {
    socket.to(roomId).emit(SOCKET_EVENTS.USER_TYPING, { userId, userName });
  });

  socket.on(SOCKET_EVENTS.USER_STOP_TYPING, ({ roomId, userId }) => {
    socket.to(roomId).emit(SOCKET_EVENTS.USER_STOP_TYPING, { userId });
  });

  // ─── disconnect ─────────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    logger.info(`Socket disconnected: ${socket.id}`);
    const found = roomService.findRoomBySocketId(socket.id);
    if (found) {
      _handleLeave(socket, io, found.room.id, found.user.id);
    }
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function _sendAIWelcome(roomId, io) {
  // Signal AI typing first
  io.to(roomId).emit(SOCKET_EVENTS.AI_TYPING, { roomId });
  const welcome = await roomService.generateAIWelcome(roomId);
  if (welcome) {
    io.to(roomId).emit(SOCKET_EVENTS.AI_RESPONSE, welcome);
  }
}

function _handleLeave(socket, io, roomId, userId) {
  try {
    const { message, room } = roomService.leaveRoom(roomId, userId);
    socket.leave(roomId);

    if (message) {
      io.to(roomId).emit(SOCKET_EVENTS.MESSAGE_RECEIVE, message);
    }

    io.to(roomId).emit(SOCKET_EVENTS.USER_OFFLINE, {
      userId,
      participants: room ? room.participants : [],
    });

    if (!room || room.participants.filter((p) => p.id !== 'ai-assistant').length === 0) {
      io.to(roomId).emit(SOCKET_EVENTS.ROOM_CLOSE, { roomId, reason: 'empty' });
      roomService.closeRoom(roomId);
    }
  } catch (err) {
    logger.error('leave error', err);
  }
}

module.exports = { registerSocketHandlers };
