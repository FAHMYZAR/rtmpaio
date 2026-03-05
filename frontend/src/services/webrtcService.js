/**
 * WebRTC Player Service
 * Handles WebRTC connection and playback
 */
class WebRTCService {
  constructor() {
    this.pc = null;
    this.statsInterval = null;
    this.onStatsUpdate = null;
    this.onStateChange = null;
    this.onTrack = null;
  }

  /**
   * Get the API endpoint for WebRTC
   */
  getApiUrl(host) {
    return `http://${host}:1985/rtc/v1/play/`;
  }

  /**
   * Connect to a WebRTC stream
   */
  async connect(host, app, stream) {
    // Close existing connection
    this.disconnect();

    // Create peer connection
    this.pc = new RTCPeerConnection({
      iceServers: [],
      bundlePolicy: 'max-bundle',
    });

    // Setup event handlers
    this.pc.ontrack = (event) => {
      if (this.onTrack) {
        this.onTrack(event.streams[0]);
      }
    };

    this.pc.onconnectionstatechange = () => {
      if (this.onStateChange) {
        this.onStateChange(this.pc.connectionState);
      }

      if (this.pc.connectionState === 'connected') {
        this.startStatsCollection();
      } else if (
        this.pc.connectionState === 'failed' ||
        this.pc.connectionState === 'disconnected'
      ) {
        this.stopStatsCollection();
      }
    };

    // Add transceivers
    this.pc.addTransceiver('video', { direction: 'recvonly' });
    this.pc.addTransceiver('audio', { direction: 'recvonly' });

    // Create and set local offer
    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);

    // Send offer to SRS
    const apiUrl = this.getApiUrl(host);
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api: apiUrl,
        streamurl: `webrtc://${host}/${app}/${stream}`,
        sdp: offer.sdp,
      }),
    });

    const data = await response.json();

    if (data.code !== 0) {
      throw new Error(`SRS Error: ${data.code}`);
    }

    // Set remote answer
    await this.pc.setRemoteDescription({
      type: 'answer',
      sdp: data.sdp,
    });

    return this.pc;
  }

  /**
   * Disconnect from stream
   */
  disconnect() {
    this.stopStatsCollection();

    if (this.pc) {
      this.pc.close();
      this.pc = null;
    }
  }

  /**
   * Start collecting WebRTC stats
   */
  startStatsCollection() {
    this.stopStatsCollection();

    let lastBytes = 0;
    let lastFrames = 0;
    let lastTime = Date.now();

    this.statsInterval = setInterval(async () => {
      if (!this.pc) return;

      const stats = await this.pc.getStats();
      const now = Date.now();
      const timeDiff = now - lastTime;

      const result = {
        resolution: { width: 0, height: 0 },
        fps: 0,
        bitrate: 0,
        packetsReceived: 0,
        packetsLost: 0,
        jitter: 0,
        latency: 0,
        rtt: 0,
      };

      stats.forEach((report) => {
        if (report.type === 'inbound-rtp' && report.kind === 'video') {
          // Resolution
          if (report.frameWidth) {
            result.resolution.width = report.frameWidth;
            result.resolution.height = report.frameHeight;
          }

          // Packets
          result.packetsReceived = report.packetsReceived || 0;
          result.packetsLost = report.packetsLost || 0;

          // Jitter
          result.jitter = Math.round((report.jitter || 0) * 1000);

          // Bitrate
          const bytes = report.bytesReceived || 0;
          if (timeDiff > 0) {
            result.bitrate = Math.round(((bytes - lastBytes) * 8) / timeDiff);
          }
          lastBytes = bytes;

          // FPS
          const frames = report.framesDecoded || 0;
          if (timeDiff > 0) {
            result.fps = Math.round(((frames - lastFrames) * 1000) / timeDiff);
          }
          lastFrames = frames;

          // Latency estimate
          const jitterDelay = report.jitterBufferDelay || 0;
          const emitted = report.jitterBufferEmittedCount || 1;
          result.latency = Math.round((jitterDelay / emitted) * 1000) + 30;
        }

        if (report.type === 'candidate-pair' && report.state === 'succeeded') {
          result.rtt = Math.round((report.currentRoundTripTime || 0) * 1000);
        }
      });

      lastTime = now;

      if (this.onStatsUpdate) {
        this.onStatsUpdate(result);
      }
    }, 1000);
  }

  /**
   * Stop stats collection
   */
  stopStatsCollection() {
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
      this.statsInterval = null;
    }
  }

  /**
   * Get connection state
   */
  getState() {
    return this.pc?.connectionState || 'disconnected';
  }

  /**
   * Check if connected
   */
  isConnected() {
    return this.pc?.connectionState === 'connected';
  }
}

// Singleton instance
const webrtcService = new WebRTCService();
export default webrtcService;
