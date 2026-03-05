import styles from './Console.module.css';

function Console({ logs = [], maxHeight = '300px' }) {
  return (
    <div className={styles.console} style={{ maxHeight }}>
      {logs.length === 0 ? (
        <div className={styles.empty}>No logs yet</div>
      ) : (
        logs.map((log) => (
          <div key={log.id} className={styles.line}>
            <span className={styles.time}>[{log.time}]</span>
            <span className={`${styles.message} ${styles[log.type]}`}>
              {log.message}
            </span>
          </div>
        ))
      )}
    </div>
  );
}

export default Console;
