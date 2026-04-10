import { formatTime, getInitials, stringToColor } from '../utils/helpers';
import styles from './MessageBubble.module.css';

const AI_ID = 'ai-assistant';

/**
 * @param {{ message: import('../../../shared/types').Message, isOwn: boolean }} props
 */
export function MessageBubble({ message, isOwn }) {
  const isAI = message.senderId === AI_ID || message.type === 'ai';
  const isSystem = message.type === 'system';

  if (isSystem) {
    return (
      <div className={styles.system}>
        <span className={styles.systemText}>{message.content}</span>
      </div>
    );
  }

  const avatarColor = isAI ? 'var(--ai-color)' : stringToColor(message.senderName);
  const initials = isAI ? 'AI' : getInitials(message.senderName);

  return (
    <div className={`${styles.wrapper} ${isOwn ? styles.own : ''} ${isAI ? styles.ai : ''}`}>
      {!isOwn && (
        <div
          className={styles.avatar}
          style={{ background: isAI ? 'var(--ai-glow)' : undefined, borderColor: avatarColor }}
          aria-hidden
        >
          <span style={{ color: avatarColor }}>{initials}</span>
        </div>
      )}

      <div className={styles.bubble}>
        {!isOwn && (
          <div className={styles.meta}>
            <span className={styles.name} style={{ color: avatarColor }}>
              {isAI ? '✦ AI Assistant' : message.senderName}
            </span>
            <span className={styles.time}>{formatTime(message.timestamp)}</span>
          </div>
        )}
        <div className={`${styles.content} ${isAI ? styles.aiContent : ''} ${isOwn ? styles.ownContent : ''}`}>
          {message.content}
        </div>
        {isOwn && (
          <div className={`${styles.meta} ${styles.metaOwn}`}>
            <span className={styles.time}>{formatTime(message.timestamp)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
