const roomService = require('../services/roomService');
const roomManager = require('../rooms/roomManager');

/**
 * GET /api/rooms/:id
 */
function getRoom(req, res) {
  const room = roomService.getRoom(req.params.id);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  res.json({ room });
}

/**
 * GET /api/rooms/:id/exists
 * Lightweight check before joining via socket
 */
function roomExists(req, res) {
  const room = roomService.getRoom(req.params.id);
  if (!room) return res.json({ exists: false });
  res.json({
    exists: true,
    status: room.status,
    participantCount: room.participants.length,
    question: room.question,
  });
}

/**
 * GET /api/stats
 */
function getStats(req, res) {
  res.json({ activeRooms: roomManager.getActiveCount() });
}

module.exports = { getRoom, roomExists, getStats };
