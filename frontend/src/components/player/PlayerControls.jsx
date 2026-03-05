import { Button, ButtonGroup } from 'react-bootstrap';
import { 
  FaPlay, 
  FaStop, 
  FaVolumeUp, 
  FaVolumeMute,
  FaRedo,
  FaArrowsAltH,
  FaArrowsAltV,
  FaExpand,
  FaChartBar
} from 'react-icons/fa';
import styles from './PlayerControls.module.css';

function PlayerControls({
  isPlaying,
  isMuted,
  showStats,
  onPlay,
  onStop,
  onMuteToggle,
  onRotate,
  onFlipH,
  onFlipV,
  onFullscreen,
  onStatsToggle,
}) {
  return (
    <div className={styles.controls}>
      <div className={styles.group}>
        {!isPlaying ? (
          <Button variant="primary" onClick={onPlay}>
            <FaPlay />
          </Button>
        ) : (
          <Button variant="outline-danger" onClick={onStop}>
            <FaStop />
          </Button>
        )}
        <Button
          variant={isMuted ? 'outline-secondary' : 'outline-success'}
          onClick={onMuteToggle}
        >
          {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
        </Button>
      </div>

      <div className={styles.group}>
        <ButtonGroup>
          <Button variant="outline-secondary" onClick={onRotate} title="Rotate 90°">
            <FaRedo />
          </Button>
          <Button variant="outline-secondary" onClick={onFlipH} title="Flip Horizontal">
            <FaArrowsAltH />
          </Button>
          <Button variant="outline-secondary" onClick={onFlipV} title="Flip Vertical">
            <FaArrowsAltV />
          </Button>
        </ButtonGroup>
      </div>

      <div className={styles.group}>
        <Button
          variant={showStats ? 'primary' : 'outline-secondary'}
          onClick={onStatsToggle}
          title="Toggle Stats"
        >
          <FaChartBar />
        </Button>
        <Button variant="outline-secondary" onClick={onFullscreen} title="Fullscreen">
          <FaExpand />
        </Button>
      </div>
    </div>
  );
}

export default PlayerControls;
