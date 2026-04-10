/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} socketId
 * @property {boolean} isOnline
 * @property {number} joinedAt
 */

/**
 * @typedef {Object} Message
 * @property {string} id
 * @property {string} roomId
 * @property {string} senderId
 * @property {string} senderName
 * @property {string} content
 * @property {'user'|'ai'|'system'} type
 * @property {number} timestamp
 */

/**
 * @typedef {Object} Room
 * @property {string} id
 * @property {string} question
 * @property {User[]} participants
 * @property {Message[]} messages
 * @property {'active'|'closed'|'full'} status
 * @property {number} createdAt
 * @property {number} expiresAt
 */

/**
 * @typedef {Object} RoomState
 * @property {Room} room
 * @property {User} currentUser
 */

module.exports = {};
