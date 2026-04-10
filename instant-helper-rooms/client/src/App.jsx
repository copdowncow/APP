import { useEffect } from 'react';
import { useRoom } from './hooks/useRoom';
import { useSocket } from './hooks/useSocket';
import { LandingPage } from './pages/LandingPage';
import { RoomPage } from './pages/RoomPage';
import './styles/globals.css';

export default function App() {
  const { connected } = useSocket();
  const roomState = useRoom();
  const { status, leaveRoom } = roomState;

  // Cleanup on tab close
  useEffect(() => {
    const handleUnload = () => leaveRoom();
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [leaveRoom]);

  const isInRoom = status === 'active' || status === 'closed';

  if (isInRoom) {
    return (
      <RoomPage
        roomState={roomState}
        connected={connected}
        onLeave={leaveRoom}
      />
    );
  }

  return <LandingPage />;
}
