import styles from './LatencyDisplay.module.css';

function LatencyDisplay({ latency, visible = true }) {
  if (!visible) return null;

  const getVariant = () => {
    if (latency > 500) return 'danger';
    if (latency > 300) return 'warning';
    return 'success';
  };

  return (
    <div className={styles.display}>
      <div className={`${styles.value} ${styles[getVariant()]}`}>
        {latency ?? '--'}
      </div>
      <div className={styles.label}>Latency MS</div>
    </div>
  );
}

export default LatencyDisplay;
