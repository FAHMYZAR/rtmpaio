# RTMP-AIO: Ultra-Low-Latency Live Streaming System

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![SRS](https://img.shields.io/badge/SRS-v5-green.svg)](https://github.com/ossrs/srs)
[![Docker](https://img.shields.io/badge/docker-ready-blue.svg)](https://www.docker.com/)

**A production-ready, sub-500ms latency live video streaming system optimized for DJI RC-N1 drone controllers.**

> Created by fahmyzzx

```
┌──────────────┐     RTMP      ┌─────────────────┐     WebRTC     ┌──────────────┐
│  DJI RC-N1   │ ────────────► │   SRS Server    │ ──────────────► │   Browser    │
│  Controller  │   Port 1935   │  (This System)  │    UDP 8000    │   Viewers    │
└──────────────┘               └─────────────────┘                └──────────────┘
                                      │
                                      ▼
                               ┌─────────────────┐
                               │  Web Dashboard  │
                               │   Port 8083     │
                               └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- **Docker** and **Docker Compose** installed
- Linux or macOS (Windows via WSL2)
- Network connectivity (LAN recommended)

### One-Command Setup

```bash
# Clone and enter directory
cd /path/to/rtmpaio

# Make scripts executable
chmod +x setup.sh validate.sh

# Install and start
./setup.sh install
./setup.sh start
```

### Configure DJI RC-N1

1. Open **DJI Fly** app
2. Go to **Settings** → **Transmission** → **Live Streaming**
3. Select **RTMP**
4. Enter URL: `rtmp://<YOUR_SERVER_IP>:1935/live/drone`
5. Tap **Start Live**

### Watch the Stream

Open in any browser:
```
http://<YOUR_SERVER_IP>:8083/player.html
```

---

## 📋 Features

| Feature | Description |
|---------|-------------|
| ⚡ **Ultra-Low Latency** | Sub-500ms glass-to-glass latency |
| 🎥 **RTMP Ingest** | Compatible with DJI RC-N1 and any RTMP source |
| 🌐 **WebRTC Delivery** | UDP-based, browser-native, no plugins |
| 📊 **Web Dashboard** | Real-time monitoring and statistics |
| 🔧 **Zero Configuration** | Works out of the box |
| 🐳 **Docker Deployment** | One-command installation |
| 🔒 **LAN-Only** | Secure local network operation |

---

## 🏗️ Architecture

```
                    RTMP-AIO System Architecture
    ════════════════════════════════════════════════════════

    DJI RC-N1 Controller
         │
         │ RTMP (H.264 + AAC)
         │ TCP Port 1935
         ▼
    ┌────────────────────────────────────────────────────┐
    │                  SRS Media Server                   │
    │                                                      │
    │  ┌──────────────┐    ┌──────────────────────────┐  │
    │  │ RTMP Ingest  │───►│  RTMP-to-RTC Converter   │  │
    │  │  (No Buffer) │    │  • H.264 passthrough     │  │
    │  └──────────────┘    │  • AAC → Opus transcode  │  │
    │                       │  • Zero GOP cache        │  │
    │                       └──────────────────────────┘  │
    │                                  │                   │
    │                                  ▼                   │
    │                       ┌──────────────────────────┐  │
    │                       │   WebRTC Engine (WHEP)   │  │
    │                       │   • DTLS-SRTP            │  │
    │                       │   • UDP Transport        │  │
    │                       │   • NACK Recovery        │  │
    │                       └──────────────────────────┘  │
    │                                                      │
    │  ┌──────────────┐    ┌──────────────────────────┐  │
    │  │ HTTP Server  │    │      HTTP API            │  │
    │  │  Port 8083   │    │      Port 1985           │  │
    │  └──────────────┘    └──────────────────────────┘  │
    └────────────────────────────────────────────────────┘
                    │                    │
         ┌──────────┴───────┐           │
         ▼                  ▼           ▼
    ┌─────────┐       ┌─────────┐   ┌─────────┐
    │ Player  │       │ Player  │   │Dashboard│
    │ WebRTC  │       │ WebRTC  │   │  HTTP   │
    └─────────┘       └─────────┘   └─────────┘
```

### Latency Breakdown

| Component | Latency | Notes |
|-----------|---------|-------|
| DJI Encoder | 50-100ms | Hardware H.264 |
| RTMP Transport | 20-50ms | LAN TCP |
| SRS Processing | 10-20ms | Passthrough |
| WebRTC Jitter | 50-100ms | Minimal buffer |
| Browser Decode | 20-50ms | Hardware |
| **TOTAL** | **150-320ms** | Target achieved ✓ |

---

## 📁 Project Structure

```
rtmpaio/
├── config/
│   └── srs.conf              # SRS configuration (low-latency optimized)
├── html/
│   ├── index.html            # Dashboard
│   └── player.html           # WebRTC player
├── docs/
│   ├── ARCHITECTURE.md       # System design
│   └── TROUBLESHOOTING.md    # Problem solving guide
├── logs/                     # SRS logs (auto-created)
├── docker-compose.yml        # Docker deployment
├── setup.sh                  # Installation script
├── validate.sh               # System validation
└── README.md                 # This file
```

---

## 🔧 Configuration

### Network Ports

| Port | Protocol | Purpose |
|------|----------|---------|
| 1935 | TCP | RTMP ingest from DJI |
| 1985 | TCP | HTTP API |
| 8083 | TCP | Web server (dashboard/player) |
| 8000 | UDP | WebRTC media |

### Firewall Rules

```bash
# Ubuntu/Debian
sudo ufw allow 1935/tcp
sudo ufw allow 1985/tcp
sudo ufw allow 8083/tcp
sudo ufw allow 8000/udp

# CentOS/RHEL
sudo firewall-cmd --add-port=1935/tcp --permanent
sudo firewall-cmd --add-port=1985/tcp --permanent
sudo firewall-cmd --add-port=8083/tcp --permanent
sudo firewall-cmd --add-port=8000/udp --permanent
sudo firewall-cmd --reload
```

### DJI RC-N1 Settings (Recommended)

| Setting | Value |
|---------|-------|
| Resolution | 1080p |
| Bitrate | 4-6 Mbps |
| Frame Rate | 30 fps |
| Keyframe Interval | 1-2 seconds |

---

## 📊 Endpoints

### For DJI RC-N1
```
RTMP URL: rtmp://<SERVER_IP>:1935/live/drone
```

### For Viewers
```
Web Player: http://<SERVER_IP>:8083/player.html
Dashboard:  http://<SERVER_IP>:8083/
```

### For Developers
```
WHEP Endpoint: http://<SERVER_IP>:8083/rtc/v1/whep/?app=live&stream=drone
API Base:      http://<SERVER_IP>:1985/api/v1/

GET /api/v1/versions     - Server version
GET /api/v1/summaries    - Server summary
GET /api/v1/streams/     - Active streams
GET /api/v1/clients/     - Connected clients
```

---

## 🛠️ Commands Reference

### Setup Script

```bash
./setup.sh install    # Check requirements, pull Docker images
./setup.sh start      # Start streaming services
./setup.sh stop       # Stop services
./setup.sh restart    # Restart services
./setup.sh status     # Show service status
./setup.sh info       # Show connection URLs
./setup.sh test       # Run latency diagnostic
./setup.sh logs       # View SRS logs
./setup.sh cleanup    # Remove all data
```

### Validation Script

```bash
./validate.sh         # Run all validation tests
```

### Docker Commands

```bash
# View logs
docker logs rtmpaio-srs -f

# Enter container
docker exec -it rtmpaio-srs bash

# Restart container
docker restart rtmpaio-srs

# Check resource usage
docker stats rtmpaio-srs
```

---

## 📏 Measuring Latency

### Method 1: Visual Timer

1. Display a millisecond timer on screen
2. Point DJI camera at the timer
3. Open web player alongside source
4. Compare displayed times
5. Difference = end-to-end latency

### Method 2: WebRTC Stats

The player shows real-time latency estimate in the top-right corner.

For detailed stats, open browser DevTools:
```javascript
// Get WebRTC statistics
const stats = await pc.getStats();
stats.forEach(report => {
    if (report.type === 'inbound-rtp') {
        console.log('Jitter:', report.jitter);
        console.log('Packets Lost:', report.packetsLost);
    }
});
```

---

## 🔍 Troubleshooting

### Stream Not Appearing

1. Check DJI is streaming: `curl http://localhost:1985/api/v1/streams/`
2. Verify RTMP URL in DJI Fly app
3. Check firewall allows port 1935
4. View logs: `docker logs rtmpaio-srs`

### High Latency

1. Verify `gop_cache off` in config
2. Use wired Ethernet
3. Reduce DJI bitrate to 4-6 Mbps
4. Use Chrome browser

### Audio/Video Desync

1. Restart stream from DJI
2. Reload player page
3. Check DJI firmware is updated

See [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) for detailed solutions.

---

## 🔒 Security Notes

- **No authentication** - designed for trusted LAN environments
- **DTLS encryption** on WebRTC media
- **No cloud connectivity** - fully local operation
- For production use, add authentication via reverse proxy

---

## 📈 Performance Tuning

### Linux Kernel Optimizations

```bash
# Reduce network latency
sudo sysctl -w net.ipv4.tcp_low_latency=1
sudo sysctl -w net.core.rmem_max=16777216
sudo sysctl -w net.core.wmem_max=16777216

# CPU performance mode
sudo cpupower frequency-set -g performance

# Disable WiFi power saving
sudo iw dev wlan0 set power_save off
```

### SRS Config Tuning

Edit `config/srs.conf`:
- `queue_length 5` - More aggressive (may drop frames)
- `mw_latency 0` - Zero merge-write latency
- `nack on` - Fast packet recovery

---

## 📚 References

- [SRS Documentation](https://ossrs.io/lts/en-us/)
- [WebRTC WHEP Spec](https://www.ietf.org/archive/id/draft-ietf-wish-whep-01.html)
- [DJI SDK Documentation](https://developer.dji.com/)

---

## 📄 License

MIT License - See [LICENSE](LICENSE) for details.

---

## ✅ Final Checklist

Before going live, verify:

- [ ] `./setup.sh install` completed successfully
- [ ] `./setup.sh start` shows "SRS is running"
- [ ] `./validate.sh` passes all tests
- [ ] DJI configured with correct RTMP URL
- [ ] Web player accessible from browser
- [ ] Latency measured under 500ms
- [ ] Audio and video are in sync