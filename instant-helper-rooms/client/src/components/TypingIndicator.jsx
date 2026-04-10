import styles from './TypingIndicator.module.css';

/**
 * @param {{ typingUsers: Map<string, string>, isAITyping: boolean }} props
 */
export function TypingIndicator({ typingUsers, isAITyping }) {
  const humanTypers = Array.from(typingUsers.values());
  const hasTypers = humanTypers.length > 0 || isAITyping;

  if (!hasTypers) return null;

  const buildLabel = () => {
    const parts = [];
    if (isAITyping) parts.push('AI Assistant');
    if (humanTypers.length === 1) parts.push(humanTypers[0]);
    else if (humanTypers.length > 1) parts.push(`${humanTypers.length} people`);

    const names = parts.join(' & ');
    return `${names} ${parts.length === 1 ? 'is' : 'are'} typing`;
  };

  return (
    <div className={`${styles.wrapper} ${isAITyping ? styles.ai : ''}`}>
      {isAITyping && <span className={styles.aiBadge}>✦</span>}
      <div className={styles.dots}>
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
      <span className={styles.label}>{buildLabel()}</span>
    </div>
  );
}
