import { formatTimeRemaining, getInitials, stringToColor } from '../utils/helpers';
import { useEffect, useState } from 'react';
import styles from './ParticipantsPanel.module.css';

const AI_ID = 'ai-assistant';

/**
 * @param {{
 *   participants: import('../../../shared/types').User[],
 *   currentUser: import('../../../shared/types').User,
 *   room: import('../../../shared/types').Room,
 *   onLeave: () => void,
 * }} props
 */
export function ParticipantsPanel({ participants, currentUser, room, onLeave }) {
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    if (!room?.expiresAt) return;

    const update = () => setTimeRemaining(formatTimeRemaining(room.expiresAt));
    update();

    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [room?.expiresAt]);

  const humans = participants.filter((p) => p.id !== AI_ID);
  const aiParticipant = participants.find((p) => p.id === AI_ID);

  return (
    <div className={styles.panel}>
      {/* Room info */}
      <div className={styles.roomInfo}>
        <div className={styles.questionBadge}>
          <span className={styles.questionIcon}>❓</span>
          <p className={styles.question}>{room?.question}</p>
        </div>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{humans.length}/5</span>
            <span className={styles.statLabel}>Members</span>
          </div>
          <div className={styles.divider} />
          <div className={styles.stat}>
            <span className={styles.statValue}>{timeRemaining}</span>
            <span className={styles.statLabel}>Remaining</span>
          </div>
        </div>
      </div>

      {/* Participants list */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Participants</h3>
        <div className={styles.list}>
          {/* AI always first */}
          {aiParticipant && (
            <div className={`${styles.participant} ${styles.aiParticipant}`}>
              <div className={`${styles.avatar} ${styles.aiAvatar}`}>
                <span>AI</span>
              </div>
              <div className={styles.info}>
                <span className={styles.name}>AI Assistant</span>
                <span className={`${styles.badge} ${styles.aiBadge}`}>✦ Always on</span>
              </div>
              <div className={`${styles.dot} ${styles.dotOnline}`} />
            </div>
          )}

          {humans.map((user) => {
            const isYou = user.id === currentUser?.id;
            const color = stringToColor(user.name);
            const initials = getInitials(user.name);

            return (
              <div
                key={user.id}
                className={`${styles.participant} ${isYou ? styles.you : ''}`}
              >
                <div
                  className={styles.avatar}
                  style={{ borderColor: color }}
                >
                  <span style={{ color }}>{initials}</span>
                </div>
                <div className={styles.info}>
                  <span className={styles.name}>
                    {user.name}
                    {isYou && <span className={styles.youBadge}> (you)</span>}
                  </span>
                </div>
                <div className={`${styles.dot} ${styles.dotOnline}`} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Leave button */}
      <div className={styles.footer}>
        <button className={styles.leaveBtn} onClick={onLeave}>
          <LeaveIcon />
          Leave Room
        </button>
      </div>
    </div>
  );
}

function LeaveIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
