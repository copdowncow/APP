import { ChatPanel } from '../components/ChatPanel';
import { ParticipantsPanel } from '../components/ParticipantsPanel';
import { ConnectionStatus } from '../components/ConnectionStatus';
import { truncate } from '../utils/helpers';
import styles from './RoomPage.module.css';

/**
 * @param {{
 *   roomState: ReturnType<import('../hooks/useRoom').useRoom>,
 *   connected: boolean,
 *   onLeave: () => void,
 * }} props
 */
export function RoomPage({ roomState, connected, onLeave }) {
  const {
    room,
    currentUser,
    messages,
    participants,
    typingUsers,
    isAITyping,
    status,
    sendMessage,
    sendTyping,
  } = roomState;

  if (!room || !currentUser) return null;

  const isClosed = status === 'closed';

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.logoMark}>⚡</div>
          <div className={styles.roomMeta}>
            <h1 className={styles.roomQuestion}>{truncate(room.question, 70)}</h1>
            <div className={styles.roomId}>
              Room ID: <span className={styles.id}>{room.id.slice(0, 8)}…</span>
              <button
                className={styles.copyBtn}
                onClick={() => navigator.clipboard.writeText(room.id)}
                title="Copy full Room ID"
              >
                Copy
              </button>
            </div>
          </div>
        </div>

        <div className={styles.headerRight}>
          {isClosed && (
            <div className={styles.closedBadge}>🔒 Closed</div>
          )}
          <ConnectionStatus connected={connected} />
        </div>
      </header>

      {/* Layout */}
      <div className={styles.layout}>
        {/* Sidebar: participants */}
        <aside className={styles.sidebar}>
          <div className={styles.panel}>
            <ParticipantsPanel
              participants={participants}
              currentUser={currentUser}
              room={room}
              onLeave={onLeave}
            />
          </div>
        </aside>

        {/* Main: chat */}
        <main className={styles.chatArea}>
          <div className={styles.panel}>
            <ChatPanel
              messages={messages}
              currentUser={currentUser}
              typingUsers={typingUsers}
              isAITyping={isAITyping}
              onSendMessage={sendMessage}
              onTyping={sendTyping}
              roomStatus={status}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
