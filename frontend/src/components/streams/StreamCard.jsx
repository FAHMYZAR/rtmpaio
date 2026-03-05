import { Button } from 'react-bootstrap';
import { FaPlay, FaVideo, FaUsers, FaExternalLinkAlt, FaCopy } from 'react-icons/fa';
import styles from './StreamCard.module.css';

function StreamCard({ stream, onPlay, onCopy }) {
  const { app, name, video, kbps, clients } = stream;
  
  return (
    <div className={styles.card}>
      <div className={styles.preview}>
        <FaVideo />
      </div>
      
      <div className={styles.info}>
        <div className={styles.name}>{app}/{name}</div>
        <div className={styles.meta}>
          <span>
            <FaVideo />
            {video?.codec || 'N/A'} {video?.width || '?'}x{video?.height || '?'}
          </span>
          <span>
            {kbps?.send_30s || 0} kbps
          </span>
          <span>
            <FaUsers />
            {clients || 0}
          </span>
        </div>
      </div>
      
      <div className={styles.actions}>
        <Button
          variant="primary"
          size="sm"
          onClick={() => onPlay(name)}
          title="Open Player"
        >
          <FaPlay />
        </Button>
        <Button
          variant="outline-secondary"
          size="sm"
          onClick={() => onCopy(app, name)}
          title="Copy URL"
        >
          <FaCopy />
        </Button>
        <Button
          variant="outline-secondary"
          size="sm"
          as="a"
          href={`/player/${name}`}
          target="_blank"
          title="Open in new tab"
        >
          <FaExternalLinkAlt />
        </Button>
      </div>
    </div>
  );
}

export default StreamCard;
