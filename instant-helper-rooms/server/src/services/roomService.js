const { v4: uuidv4 } = require('uuid');
const roomManager = require('../rooms/roomManager');
const aiService = require('./aiService');
const { MESSAGE_TYPES } = require('../../../shared/constants');

const AI_USER = {
  id: 'ai-assistant',
  name: 'AI Assistant',
  socketId: 'ai',
  isOnline: true,
  joinedAt: Date.now(),
};

class RoomService {
  /**
   * Create a new room and add AI participant
   * @param {string} question
   * @param {string} creatorName
   * @returns {{ room: Room, user: User }}
   */
  createRoom(question, creatorName) {
    const room = roomManager.createRoom(question);

    // AI always present
    roomManager.joinRoom(room.id, AI_USER);

    // Welcome message from AI (async, fire and forget at call site)
    return { room, aiUser: AI_USER };
  }

  /**
   * Add a human user to a room
   * @param {string} roomId
   * @param {string} socketId
   * @param {string} name
   * @returns {{ success: boolean, user?: User, room?: Room, error?: string }}
   */
  joinRoom(roomId, socketId, name) {
    const room = roomManager.getRoom(roomId);
    if (!room) return { success: false, error: 'Room not found' };

    const user = {
      id: uuidv4(),
      name: name || `Guest_${Math.floor(Math.random() * 9999)}`,
      socketId,
      isOnline: true,
      joinedAt: Date.now(),
    };

    const result = roomManager.joinRoom(roomId, user);
    if (!result.success) return result;

    return { success: true, user, room: roomManager.getRoom(roomId) };
  }

  /**
   * Handle user leaving
   * @param {string} roomId
   * @param {string} userId
   */
  leaveRoom(roomId, userId) {
    const msg = roomManager.addSystemMessage(roomId, `A participant left the room.`);
    roomManager.leaveRoom(roomId, userId);
    return { message: msg, room: roomManager.getRoom(roomId) };
  }

  /**
   * Process a user message and trigger AI response
   * @param {string} roomId
   * @param {string} senderId
   * @param {string} senderName
   * @param {string} content
   * @returns {import('../../../shared/types').Message | null}
   */
  sendMessage(roomId, senderId, senderName, content) {
    const room = roomManager.getRoom(roomId);
    if (!room) return null;

    const message = roomManager.addMessage(roomId, {
      senderId,
      senderName,
      content,
      type: MESSAGE_TYPES.USER,
    });

    return message;
  }

  /**
   * Generate and store AI response
   * @param {string} roomId
   * @param {string} userMessage
   * @returns {Promise<import('../../../shared/types').Message | null>}
   */
  async generateAIResponse(roomId, userMessage) {
    const room = roomManager.getRoom(roomId);
    if (!room) return null;

    const content = await aiService.generateResponse(room.question, userMessage);

    const message = roomManager.addMessage(roomId, {
      senderId: AI_USER.id,
      senderName: AI_USER.name,
      content,
      type: MESSAGE_TYPES.AI,
    });

    return message;
  }

  /**
   * Generate AI welcome message
   * @param {string} roomId
   * @returns {Promise<import('../../../shared/types').Message | null>}
   */
  async generateAIWelcome(roomId) {
    const room = roomManager.getRoom(roomId);
    if (!room) return null;

    const content = await aiService.generateWelcome(room.question);

    return roomManager.addMessage(roomId, {
      senderId: AI_USER.id,
      senderName: AI_USER.name,
      content,
      type: MESSAGE_TYPES.AI,
    });
  }

  getRoom(roomId) {
    return roomManager.getRoom(roomId);
  }

  findRoomBySocketId(socketId) {
    return roomManager.findRoomBySocketId(socketId);
  }

  scheduleExpiry(roomId, onExpire) {
    roomManager.scheduleExpiry(roomId, onExpire);
  }

  closeRoom(roomId) {
    roomManager.closeRoom(roomId);
  }

  addSystemMessage(roomId, content) {
    return roomManager.addSystemMessage(roomId, content);
  }
}

module.exports = new RoomService();
