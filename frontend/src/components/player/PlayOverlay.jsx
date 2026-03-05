import { FaPlay } from 'react-icons/fa';
import styles from './PlayOverlay.module.css';

function PlayOverlay({ visible, onPlay }) {
  if (!visible) return null;

  return (
    <div className={styles.overlay}>
      <button className={styles.playBtn} onClick={onPlay}>
        <FaPlay />
      </button>
    </div>
  );
}

export default PlayOverlay;
