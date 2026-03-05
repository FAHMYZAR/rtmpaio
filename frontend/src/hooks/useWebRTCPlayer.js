import { useState, useCallback, useRef, useEffect } from 'react';
import webrtcService from '../services/webrtcService';

/**
 * Hook for managing WebRTC player
 */
export function useWebRTCPlayer() {
  const [status, setStatus] = useState('disconnected');
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const videoRef = useRef(null);

  // Setup callbacks
  useEffect(() => {
    webrtcService.onStateChange = (state) => {
      setStatus(state);
    };

    webrtcService.onStatsUpdate = (newStats) => {
      setStats(newStats);
    };

    webrtcService.onTrack = (stream) => {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    };

    return () => {
      webrtcService.disconnect();
    };
  }, []);

  const connect = useCallback(async (host, app = 'live', stream = 'drone') => {
    setError(null);
    setStatus('connecting');

    try {
      await webrtcService.connect(host, app, stream);
    } catch (err) {
      setError(err.message);
      setStatus('failed');
    }
  }, []);

  const disconnect = useCallback(() => {
    webrtcService.disconnect();
    setStatus('disconnected');
    setStats(null);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  return {
    videoRef,
    status,
    stats,
    error,
    connect,
    disconnect,
    isConnected: status === 'connected',
  };
}

export default useWebRTCPlayer;
