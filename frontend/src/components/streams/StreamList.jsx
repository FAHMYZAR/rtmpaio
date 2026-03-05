import { FaVideoSlash } from 'react-icons/fa';
import StreamCard from './StreamCard';
import styles from './StreamList.module.css';

function StreamList({ streams = [], onPlay, onCopy }) {
  if (streams.length === 0) {
    return (
      <div className={styles.empty}>
        <FaVideoSlash />
        <h4>No Active Streams</h4>
        <p>Start streaming to RTMP ingest URL</p>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {streams.map((stream) => (
        <StreamCard
          key={stream.id}
          stream={stream}
          onPlay={onPlay}
          onCopy={onCopy}
        />
      ))}
    </div>
  );
}

export default StreamList;
