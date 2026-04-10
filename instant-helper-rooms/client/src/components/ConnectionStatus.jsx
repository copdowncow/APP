import styles from './ConnectionStatus.module.css';

/**
 * @param {{ connected: boolean }} props
 */
export function ConnectionStatus({ connected }) {
  return (
    <div className={`${styles.badge} ${connected ? styles.online : styles.offline}`}>
      <div className={styles.dot} />
      <span>{connected ? 'Connected' : 'Connecting…'}</span>
    </div>
  );
}
