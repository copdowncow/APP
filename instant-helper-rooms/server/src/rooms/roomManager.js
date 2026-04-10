const { v4: uuidv4 } = require('uuid');
const { ROOM_STATUS, ROOM_CONFIG, MESSAGE_TYPES } = require('../../../shared/constants');

class RoomManager {
  constructor() {
    /** @type {Map<string, import('../../../shared/types').Room>} */
    this._rooms = new Map();
    /** @type {Map<string, NodeJS.Timeout>} */
    this._timers = new Map();
  }

  /**
   * Create a new room
   * @param {string} question
   * @returns {import('../../../shared/types').Room}
   */
  createRoom(question) {
    const id = uuidv4();
    const now = Date.now();

    const room = {
      id,
      question: question.trim(),
      participants: [],
      messages: [],
      status: ROOM_STATUS.ACTIVE,
      createdAt: now,
      expiresAt: now + ROOM_CONFIG.TIMEOUT_MS,
    };

    this._rooms.set(id, room);
    return room;
  }

  /**
   * Get room by ID
   * @param {string} roomId
   */
  getRoom(roomId) {
    return this._rooms.get(roomId) || null;
  }

  /**
   * Add user to room
   * @param {string} roomId
   * @param {import('../../../shared/types').User} user
   * @returns {{ success: boolean, error?: string }}
   */
  joinRoom(roomId, user) {
    const room = this._rooms.get(roomId);
    if (!room) return { success: false, error: 'Room not found' };
    if (room.status === ROOM_STATUS.CLOSED) return { success: false, error: 'Room is closed' };
    if (room.participants.length >= ROOM_CONFIG.MAX_USERS) {
      room.status = ROOM_STATUS.FULL;
      return { success: false, error: 'Room is full' };
    }

    const alreadyIn = room.participants.find((p) => p.id === user.id);
    if (!alreadyIn) {
      room.participants.push(user);
    }

    return { success: true };
  }

  /**
   * Remove user from room
   * @param {string} roomId
   * @param {string} userId
   */
  leaveRoom(roomId, userId) {
    const room = this._rooms.get(roomId);
    if (!room) return;

    room.participants = room.participants.filter((p) => p.id !== userId);

    if (room.participants.length === 0) {
      this.closeRoom(roomId);
    }
  }

  /**
   * Add message to room history
   * @param {string} roomId
   * @param {Omit<import('../../../shared/types').Message, 'id'|'timestamp'>} data
   * @returns {import('../../../shared/types').Message | null}
   */
  addMessage(roomId, data) {
    const room = this._rooms.get(roomId);
    if (!room || room.status === ROOM_STATUS.CLOSED) return null;

    const message = {
      id: uuidv4(),
      roomId,
      timestamp: Date.now(),
      ...data,
    };

    room.messages.push(message);
    return message;
  }

  /**
   * Create a system message
   * @param {string} roomId
   * @param {string} content
   */
  addSystemMessage(roomId, content) {
    return this.addMessage(roomId, {
      senderId: 'system',
      senderName: 'System',
      content,
      type: MESSAGE_TYPES.SYSTEM,
    });
  }

  /**
   * Close and clean up room
   * @param {string} roomId
   */
  closeRoom(roomId) {
    const room = this._rooms.get(roomId);
    if (!room) return;

    room.status = ROOM_STATUS.CLOSED;

    const timer = this._timers.get(roomId);
    if (timer) {
      clearTimeout(timer);
      this._timers.delete(roomId);
    }

    // Remove from memory after a grace period
    setTimeout(() => {
      this._rooms.delete(roomId);
    }, 30_000);
  }

  /**
   * Schedule auto-close for room
   * @param {string} roomId
   * @param {Function} onExpire
   */
  scheduleExpiry(roomId, onExpire) {
    const existing = this._timers.get(roomId);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(() => {
      const room = this._rooms.get(roomId);
      if (room && room.status === ROOM_STATUS.ACTIVE) {
        this.closeRoom(roomId);
        onExpire(roomId);
      }
    }, ROOM_CONFIG.TIMEOUT_MS);

    this._timers.set(roomId, timer);
  }

  /**
   * Find room by socket ID
   * @param {string} socketId
   */
  findRoomBySocketId(socketId) {
    for (const room of this._rooms.values()) {
      const participant = room.participants.find((p) => p.socketId === socketId);
      if (participant) return { room, user: participant };
    }
    return null;
  }

  /**
   * Get all active rooms count (for stats)
   */
  getActiveCount() {
    let count = 0;
    for (const room of this._rooms.values()) {
      if (room.status === ROOM_STATUS.ACTIVE) count++;
    }
    return count;
  }
}

// Singleton
module.exports = new RoomManager();
