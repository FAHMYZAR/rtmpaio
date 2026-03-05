import { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import styles from './VideoPlayer.module.css';

const VideoPlayer = forwardRef(function VideoPlayer({ 
  onReady, 
  className = '' 
}, ref) {
  const videoRef = useRef(null);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  useImperativeHandle(ref, () => ({
    getVideoElement: () => videoRef.current,
    setStream: (stream) => {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    },
    clearStream: () => {
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    },
    rotate: () => setRotation((r) => (r + 90) % 360),
    flipHorizontal: () => setFlipH((f) => !f),
    flipVertical: () => setFlipV((f) => !f),
    resetTransform: () => {
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
    },
    getTransform: () => ({ rotation, flipH, flipV }),
  }));

  useEffect(() => {
    if (onReady && videoRef.current) {
      onReady(videoRef.current);
    }
  }, [onReady]);

  // Calculate transform style
  const getTransformStyle = () => {
    const transforms = [];
    
    if (rotation !== 0) {
      transforms.push(`rotate(${rotation}deg)`);
      if (rotation === 90 || rotation === 270) {
        transforms.push('scale(1.2)');
      }
    }
    
    if (flipH) transforms.push('scaleX(-1)');
    if (flipV) transforms.push('scaleY(-1)');
    
    return transforms.length > 0 ? transforms.join(' ') : 'none';
  };

  return (
    <div className={`${styles.wrapper} ${className}`}>
      <video
        ref={videoRef}
        className={styles.video}
        autoPlay
        muted
        playsInline
        style={{ transform: getTransformStyle() }}
      />
    </div>
  );
});

export default VideoPlayer;
