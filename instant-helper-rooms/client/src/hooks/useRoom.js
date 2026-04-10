import { useCallback, useEffect, useReducer, useRef } from 'react';
import { socketService } from '../services/socketService';

// ─── Events (mirrored from shared/constants for client use) ───────────────────
const EVENTS = {
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  ROOM_CLOSE: 'room:close',
  ROOM_STATE: 'room:state',
  ROOM_ERROR: 'room:error',
  MESSAGE_SEND: 'message:send',
  MESSAGE_RECEIVE: 'message:receive',
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  USER_TYPING: 'user:typing',
  USER_STOP_TYPING: 'user:stop_typing',
  AI_RESPONSE: 'ai:response',
  AI_TYPING: 'ai:typing',
};

// ─── State ────────────────────────────────────────────────────────────────────
const initialState = {
  room: null,
  currentUser: null,
  messages: [],
  participants: [],
  typingUsers: new Map(), // userId -> name
  isAITyping: false,
  error: null,
  status: 'idle', // idle | connecting | active | closed | error
};

function reducer(state, action) {
  switch (action.type) {
    case 'CONNECTING':
      return { ...state, status: 'connecting', error: null };

    case 'ROOM_STATE': {
      const { room, currentUser } = action.payload;
      return {
        ...state,
        room,
        currentUser,
        messages: room.messages || [],
        participants: room.participants || [],
        status: 'active',
        error: null,
      };
    }

    case 'MESSAGE_RECEIVE':
      // Avoid duplicates (optimistic + server echo)
      if (state.messages.find((m) => m.id === action.payload.id)) return state;
      return { ...state, messages: [...state.messages, action.payload] };

    case 'AI_RESPONSE':
      if (state.messages.find((m) => m.id === action.payload.id)) return state;
      return {
        ...state,
        isAITyping: false,
        messages: [...state.messages, action.payload],
      };

    case 'AI_TYPING':
      return { ...state, isAITyping: true };

    case 'USER_ONLINE':
      return { ...state, participants: action.payload.participants };

    case 'USER_OFFLINE':
      return {
        ...state,
        participants: action.payload.participants,
        typingUsers: (() => {
          const m = new Map(state.typingUsers);
          m.delete(action.payload.userId);
          return m;
        })(),
      };

    case 'USER_TYPING': {
      const m = new Map(state.typingUsers);
      m.set(action.payload.userId, action.payload.userName);
      return { ...state, typingUsers: m };
    }

    case 'USER_STOP_TYPING': {
      const m = new Map(state.typingUsers);
      m.delete(action.payload.userId);
      return { ...state, typingUsers: m };
    }

    case 'ROOM_CLOSE':
      return { ...state, status: 'closed' };

    case 'ERROR':
      return { ...state, status: 'error', error: action.payload };

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
/**
 * @returns {Object} room state + actions
 */
export function useRoom() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const typingTimeouts = useRef(new Map());

  useEffect(() => {
    const socket = socketService.connect();

    const handlers = [
      [EVENTS.ROOM_STATE, (data) => dispatch({ type: 'ROOM_STATE', payload: data })],
      [EVENTS.MESSAGE_RECEIVE, (msg) => dispatch({ type: 'MESSAGE_RECEIVE', payload: msg })],
      [EVENTS.AI_RESPONSE, (msg) => dispatch({ type: 'AI_RESPONSE', payload: msg })],
      [EVENTS.AI_TYPING, () => dispatch({ type: 'AI_TYPING' })],
      [EVENTS.USER_ONLINE, (data) => dispatch({ type: 'USER_ONLINE', payload: data })],
      [EVENTS.USER_OFFLINE, (data) => dispatch({ type: 'USER_OFFLINE', payload: data })],
      [EVENTS.USER_TYPING, (data) => {
        dispatch({ type: 'USER_TYPING', payload: data });
        // Auto-clear typing indicator after 3s
        const prev = typingTimeouts.current.get(data.userId);
        if (prev) clearTimeout(prev);
        const t = setTimeout(() => {
          dispatch({ type: 'USER_STOP_TYPING', payload: { userId: data.userId } });
        }, 3000);
        typingTimeouts.current.set(data.userId, t);
      }],
      [EVENTS.USER_STOP_TYPING, (data) => {
        clearTimeout(typingTimeouts.current.get(data.userId));
        dispatch({ type: 'USER_STOP_TYPING', payload: data });
      }],
      [EVENTS.ROOM_CLOSE, () => dispatch({ type: 'ROOM_CLOSE' })],
      [EVENTS.ROOM_ERROR, ({ message }) => dispatch({ type: 'ERROR', payload: message })],
    ];

    handlers.forEach(([event, handler]) => socket.on(event, handler));

    return () => {
      handlers.forEach(([event, handler]) => socket.off(event, handler));
      typingTimeouts.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  // ─── Actions ──────────────────────────────────────────────────────────────
  const createRoom = useCallback((question, userName) => {
    dispatch({ type: 'CONNECTING' });
    socketService.emit(EVENTS.ROOM_CREATE, { question, userName });
  }, []);

  const joinRoom = useCallback((roomId, userName) => {
    dispatch({ type: 'CONNECTING' });
    socketService.emit(EVENTS.ROOM_JOIN, { roomId, userName });
  }, []);

  const leaveRoom = useCallback(() => {
    const { room, currentUser } = state;
    if (room && currentUser) {
      socketService.emit(EVENTS.ROOM_LEAVE, { roomId: room.id, userId: currentUser.id });
    }
    dispatch({ type: 'RESET' });
  }, [state]);

  const sendMessage = useCallback((content) => {
    const { room, currentUser } = state;
    if (!room || !currentUser || !content.trim()) return;

    socketService.emit(EVENTS.MESSAGE_SEND, {
      roomId: room.id,
      userId: currentUser.id,
      userName: currentUser.name,
      content: content.trim(),
    });
  }, [state]);

  const sendTyping = useCallback((isTyping) => {
    const { room, currentUser } = state;
    if (!room || !currentUser) return;
    const event = isTyping ? EVENTS.USER_TYPING : EVENTS.USER_STOP_TYPING;
    socketService.emit(event, {
      roomId: room.id,
      userId: currentUser.id,
      userName: currentUser.name,
    });
  }, [state]);

  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return {
    ...state,
    createRoom,
    joinRoom,
    leaveRoom,
    sendMessage,
    sendTyping,
    reset,
  };
}
