import { useState } from 'react';
import { useRoom } from '../hooks/useRoom';
import { useSocket } from '../hooks/useSocket';
import { ConnectionStatus } from '../components/ConnectionStatus';
import { generateGuestName } from '../utils/helpers';
import styles from './LandingPage.module.css';

/**
 * @param {{ onRoomReady: (data: { roomId: string }) => void }} props
 */
export function LandingPage({ onRoomReady }) {
  const [question, setQuestion] = useState('');
  const [userName, setUserName] = useState(() => generateGuestName());
  const [roomIdInput, setRoomIdInput] = useState('');
  const [mode, setMode] = useState('create'); // 'create' | 'join'

  const { connected } = useSocket();
  const { createRoom, joinRoom, status, error } = useRoom();

  // Watch for room becoming active to navigate
  const handleCreate = () => {
    if (!question.trim() || !connected) return;
    createRoom(question.trim(), userName.trim() || generateGuestName());
  };

  const handleJoin = () => {
    if (!roomIdInput.trim() || !connected) return;
    joinRoom(roomIdInput.trim(), userName.trim() || generateGuestName());
  };

  const isLoading = status === 'connecting';

  return (
    <div className={styles.page}>
      {/* Background orbs */}
      <div className={styles.orb1} aria-hidden />
      <div className={styles.orb2} aria-hidden />

      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          <span className={styles.logoText}>Instant Helper</span>
        </div>
        <ConnectionStatus connected={connected} />
      </header>

      <main className={styles.main}>
        <div className={styles.hero}>
          <div className={styles.eyebrow}>Real-time Knowledge Space</div>
          <h1 className={styles.title}>
            Get answers<br />
            <span className={styles.gradient}>instantly</span>
          </h1>
          <p className={styles.subtitle}>
            Ask a question, join a live room — get help from humans and AI in real-time.
          </p>
        </div>

        <div className={styles.card}>
          {/* Mode tabs */}
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${mode === 'create' ? styles.tabActive : ''}`}
              onClick={() => setMode('create')}
            >
              Create Room
            </button>
            <button
              className={`${styles.tab} ${mode === 'join' ? styles.tabActive : ''}`}
              onClick={() => setMode('join')}
            >
              Join Room
            </button>
          </div>

          <div className={styles.form}>
            {/* User name */}
            <div className={styles.field}>
              <label className={styles.label}>Your name</label>
              <input
                className={styles.input}
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                maxLength={32}
              />
            </div>

            {mode === 'create' ? (
              <>
                <div className={styles.field}>
                  <label className={styles.label}>Your question</label>
                  <textarea
                    className={`${styles.input} ${styles.textarea}`}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="What do you need help with? Be specific…"
                    rows={3}
                    maxLength={500}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.metaKey) handleCreate();
                    }}
                  />
                  <div className={styles.charCount}>{question.length}/500</div>
                </div>

                <button
                  className={styles.primaryBtn}
                  onClick={handleCreate}
                  disabled={!question.trim() || !connected || isLoading}
                >
                  {isLoading ? (
                    <span className={styles.spinner} />
                  ) : (
                    <>
                      <span>⚡</span>
                      Start Live Room
                    </>
                  )}
                </button>
              </>
            ) : (
              <>
                <div className={styles.field}>
                  <label className={styles.label}>Room ID</label>
                  <input
                    className={styles.input}
                    type="text"
                    value={roomIdInput}
                    onChange={(e) => setRoomIdInput(e.target.value)}
                    placeholder="Paste the room ID here"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleJoin();
                    }}
                  />
                </div>

                <button
                  className={styles.primaryBtn}
                  onClick={handleJoin}
                  disabled={!roomIdInput.trim() || !connected || isLoading}
                >
                  {isLoading ? (
                    <span className={styles.spinner} />
                  ) : (
                    <>
                      <span>🚀</span>
                      Join Room
                    </>
                  )}
                </button>
              </>
            )}

            {error && (
              <div className={styles.error}>
                <span>⚠</span> {error}
              </div>
            )}
          </div>
        </div>

        {/* Feature pills */}
        <div className={styles.features}>
          {[
            { icon: '⚡', label: 'Instant connection' },
            { icon: '✦', label: 'AI always present' },
            { icon: '👥', label: 'Up to 5 people' },
            { icon: '🔒', label: 'Auto-closes safely' },
          ].map(({ icon, label }) => (
            <div key={label} className={styles.feature}>
              <span>{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
