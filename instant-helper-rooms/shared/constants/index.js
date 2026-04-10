const SOCKET_EVENTS = {
  // Room
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  ROOM_CLOSE: 'room:close',
  ROOM_STATE: 'room:state',
  ROOM_ERROR: 'room:error',

  // Messages
  MESSAGE_SEND: 'message:send',
  MESSAGE_RECEIVE: 'message:receive',

  // Users
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  USER_TYPING: 'user:typing',
  USER_STOP_TYPING: 'user:stop_typing',

  // AI
  AI_RESPONSE: 'ai:response',
  AI_TYPING: 'ai:typing',
};

const ROOM_CONFIG = {
  MAX_USERS: 5,
  TIMEOUT_MS: 15 * 60 * 1000, // 15 min
  AI_RESPONSE_DELAY_MS: 1200,
};

const MESSAGE_TYPES = {
  USER: 'user',
  AI: 'ai',
  SYSTEM: 'system',
};

const ROOM_STATUS = {
  ACTIVE: 'active',
  CLOSED: 'closed',
  FULL: 'full',
};

module.exports = { SOCKET_EVENTS, ROOM_CONFIG, MESSAGE_TYPES, ROOM_STATUS };
