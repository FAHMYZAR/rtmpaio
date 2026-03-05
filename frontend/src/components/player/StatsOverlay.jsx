import styles from './StatsOverlay.module.css';

function StatsOverlay({ stats, visible = true }) {
  if (!visible || !stats) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.row}>
        <span className={styles.label}>RES</span>
        <span className={styles.value}>
          {stats.resolution?.width || '--'}x{stats.resolution?.height || '--'}
        </span>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>FPS</span>
        <span className={styles.value}>{stats.fps || '--'}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>BPS</span>
        <span className={styles.value}>{stats.bitrate || '--'}k</span>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>PKT</span>
        <span className={styles.value}>
          {stats.packetsReceived || 0}/{stats.packetsLost || 0}
        </span>
      </div>
    </div>
  );
}

export default StatsOverlay;
