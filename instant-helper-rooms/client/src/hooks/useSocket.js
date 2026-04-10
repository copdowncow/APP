import { useEffect, useRef, useState } from 'react';
import { socketService } from '../services/socketService';

/**
 * Hook to manage socket connection lifecycle
 * @returns {{ socket: Socket | null, connected: boolean }}
 */
export function useSocket() {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = socketService.connect();
    socketRef.current = socket;

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    if (socket.connected) setConnected(true);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, []);

  return { socket: socketRef.current, connected };
}
