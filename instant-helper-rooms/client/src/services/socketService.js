import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';

class SocketService {
  constructor() {
    this._socket = null;
  }

  connect() {
    if (this._socket?.connected) return this._socket;

    this._socket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this._socket.on('connect', () => {
      console.log('🔌 Socket connected:', this._socket.id);
    });

    this._socket.on('disconnect', (reason) => {
      console.log('🔌 Socket disconnected:', reason);
    });

    this._socket.on('connect_error', (err) => {
      console.error('🔴 Socket connection error:', err.message);
    });

    return this._socket;
  }

  disconnect() {
    this._socket?.disconnect();
    this._socket = null;
  }

  get socket() {
    return this._socket;
  }

  emit(event, data) {
    this._socket?.emit(event, data);
  }

  on(event, handler) {
    this._socket?.on(event, handler);
    return () => this._socket?.off(event, handler);
  }

  off(event, handler) {
    this._socket?.off(event, handler);
  }

  get connected() {
    return this._socket?.connected ?? false;
  }
}

export const socketService = new SocketService();
