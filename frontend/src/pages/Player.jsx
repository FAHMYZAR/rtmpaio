import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Row, Col, Form, Button } from 'react-bootstrap';
import { FaPlug, FaChartLine, FaPlay } from 'react-icons/fa';
import { 
  VideoPlayer, 
  PlayerControls, 
  StatsOverlay, 
  LatencyDisplay,
  PlayOverlay 
} from '../components/player';
import { Card, StatCard } from '../components/ui';
import webrtcService from '../services/webrtcService';
import styles from './Player.module.css';

function Player({ embed = false }) {
  const { streamName = 'drone' } = useParams();
  const playerRef = useRef(null);
  const containerRef = useRef(null);
  
  const [host, setHost] = useState(window.location.hostname);
  const [app, setApp] = useState('live');
  const [stream, setStream] = useState(streamName);
  const [status, setStatus] = useState('disconnected');
  const [stats, setStats] = useState(null);
  const [showStats, setShowStats] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  // Connect to stream
  const connect = useCallback(async () => {
    setStatus('connecting');
    
    try {
      webrtcService.onTrack = (mediaStream) => {
        if (playerRef.current) {
          playerRef.current.setStream(mediaStream);
        }
      };
      
      webrtcService.onStateChange = (state) => {
        setStatus(state);
      };
      
      webrtcService.onStatsUpdate = (newStats) => {
        setStats(newStats);
      };
      
      await webrtcService.connect(host, app, stream);
    } catch (err) {
      console.error('Connection error:', err);
      setStatus('failed');
    }
  }, [host, app, stream]);

  // Disconnect
  const disconnect = useCallback(() => {
    webrtcService.disconnect();
    if (playerRef.current) {
      playerRef.current.clearStream();
    }
    setStatus('disconnected');
    setStats(null);
  }, []);

  // Auto-connect in embed mode
  useEffect(() => {
    if (embed) {
      const timer = setTimeout(connect, 500);
      return () => clearTimeout(timer);
    }
  }, [embed, connect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      webrtcService.disconnect();
    };
  }, []);

  // Toggle mute
  const handleMuteToggle = () => {
    const video = playerRef.current?.getVideoElement();
    if (video) {
      video.muted = !video.muted;
      setIsMuted(video.muted);
    }
  };

  // Fullscreen
  const handleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  // Player transforms
  const handleRotate = () => playerRef.current?.rotate();
  const handleFlipH = () => playerRef.current?.flipHorizontal();
  const handleFlipV = () => playerRef.current?.flipVertical();

  const isConnected = status === 'connected';

  // Embed mode - minimal UI
  if (embed) {
    return (
      <div className={styles.embedContainer}>
        <VideoPlayer ref={playerRef} />
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <Row className="g-4">
        {/* Video Player */}
        <Col lg={8}>
          <div ref={containerRef} className={styles.playerContainer}>
            <div className={styles.videoArea}>
              <VideoPlayer ref={playerRef} />
              
              <PlayOverlay 
                visible={!isConnected} 
                onPlay={connect} 
              />
              
              <StatsOverlay 
                stats={stats} 
                visible={showStats && isConnected} 
              />
              
              <LatencyDisplay 
                latency={stats?.latency} 
                visible={isConnected} 
              />
            </div>
            
            <PlayerControls
              isPlaying={isConnected}
              isMuted={isMuted}
              showStats={showStats}
              onPlay={connect}
              onStop={disconnect}
              onMuteToggle={handleMuteToggle}
              onRotate={handleRotate}
              onFlipH={handleFlipH}
              onFlipV={handleFlipV}
              onFullscreen={handleFullscreen}
              onStatsToggle={() => setShowStats(!showStats)}
            />
          </div>
        </Col>

        {/* Sidebar */}
        <Col lg={4}>
          {/* Connection Settings */}
          <Card title="Connection" icon={FaPlug}>
            <Form.Group className="mb-3">
              <Form.Label className="small text-secondary text-uppercase">Server</Form.Label>
              <Form.Control
                type="text"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="Auto-detect"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small text-secondary text-uppercase">Application</Form.Label>
              <Form.Control
                type="text"
                value={app}
                onChange={(e) => setApp(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small text-secondary text-uppercase">Stream</Form.Label>
              <Form.Control
                type="text"
                value={stream}
                onChange={(e) => setStream(e.target.value)}
              />
            </Form.Group>
            <Button
              variant={isConnected ? 'outline-danger' : 'primary'}
              className="w-100"
              onClick={isConnected ? disconnect : connect}
            >
              <FaPlay className="me-2" />
              {isConnected ? 'Disconnect' : 'Connect'}
            </Button>
          </Card>

          {/* Statistics */}
          <Card title="Statistics" icon={FaChartLine}>
            <Row className="g-3">
              <Col xs={6}>
                <StatCard
                  title="Packets RX"
                  value={stats?.packetsReceived?.toLocaleString() || '0'}
                />
              </Col>
              <Col xs={6}>
                <StatCard
                  title="Lost"
                  value={stats?.packetsLost || '0'}
                  variant={stats?.packetsLost > 0 ? 'danger' : 'default'}
                />
              </Col>
              <Col xs={6}>
                <StatCard
                  title="Jitter MS"
                  value={stats?.jitter || '0'}
                />
              </Col>
              <Col xs={6}>
                <StatCard
                  title="RTT MS"
                  value={stats?.rtt || '0'}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Player;
