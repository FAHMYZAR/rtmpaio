# Ultra-Low-Latency RTMP to WebRTC System Architecture

## System Overview

This system provides sub-500ms latency live video streaming from a DJI RC-N1 controller to any web browser on the local network.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ULTRA-LOW-LATENCY STREAMING SYSTEM                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐     RTMP (TCP)      ┌──────────────────────────────────────┐
│              │    Port 1935        │                                      │
│  DJI RC-N1   │ ──────────────────► │           SRS Media Server           │
│  Controller  │    H.264 + AAC      │                                      │
│              │                     │  ┌──────────────────────────────────┐│
└──────────────┘                     │  │         RTMP Ingest              ││
                                     │  │   • No transcoding               ││
                                     │  │   • Direct passthrough           ││
                                     │  │   • Zero-copy when possible      ││
                                     │  └──────────────┬───────────────────┘│
                                     │                 │                    │
                                     │                 ▼                    │
                                     │  ┌──────────────────────────────────┐│
                                     │  │       RTC (WebRTC) Engine        ││
                                     │  │   • WHIP/WHEP endpoints          ││
                                     │  │   • DTLS-SRTP encryption         ││
                                     │  │   • UDP transport                ││
                                     │  │   • Jitter buffer: minimal       ││
                                     │  └──────────────┬───────────────────┘│
                                     │                 │                    │
                                     │  ┌──────────────────────────────────┐│
                                     │  │      HTTP API & Dashboard        ││
                                     │  │   Port 1985 (API)                ││
                                     │  │   Port 8083 (HTTP/Player)        ││
                                     │  └──────────────────────────────────┘│
                                     └──────────────────────────────────────┘
                                                       │
                           ┌───────────────────────────┼───────────────────────────┐
                           │                           │                           │
                           ▼                           ▼                           ▼
                    ┌─────────────┐             ┌─────────────┐             ┌─────────────┐
                    │   Browser   │             │   Browser   │             │   Browser   │
                    │   Viewer 1  │             │   Viewer 2  │             │   Viewer N  │
                    │             │             │             │             │             │
                    │  WebRTC     │             │  WebRTC     │             │  WebRTC     │
                    │  (UDP)      │             │  (UDP)      │             │  (UDP)      │
                    └─────────────┘             └─────────────┘             └─────────────┘
```

## Data Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA FLOW                                      │
└─────────────────────────────────────────────────────────────────────────────┘

1. VIDEO/AUDIO PATH (Low-Latency):
   
   DJI RC-N1 ───RTMP───► SRS ───WebRTC/UDP───► Browser
   
   • H.264 passthrough (no transcoding)
   • AAC to Opus transcoding (required for WebRTC)
   • Target latency: 200-400ms

2. SIGNALING PATH (WebSocket):
   
   Browser ◄───WebSocket───► SRS API
   
   • ICE candidate exchange
   • SDP negotiation
   • Stream status updates

3. CONTROL PATH (HTTP):
   
   Browser ◄───HTTP REST───► SRS API (Port 1985)
   
   • Stream statistics
   • Server configuration
   • Health monitoring
```

## Port Mapping

| Port  | Protocol | Purpose                          |
|-------|----------|----------------------------------|
| 1935  | TCP      | RTMP Ingest from DJI             |
| 1985  | TCP      | SRS HTTP API                     |
| 8083  | TCP      | HTTP Server (Player/Dashboard)   |
| 8000  | UDP      | WebRTC Media (RTP/RTCP)          |

## Latency Optimization Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         LATENCY BREAKDOWN                                   │
└─────────────────────────────────────────────────────────────────────────────┘

Component              │ Target Latency │ Strategy
───────────────────────┼────────────────┼─────────────────────────────────────
DJI Encoding           │ ~50-100ms      │ Cannot control (hardware encoder)
RTMP Transport         │ ~20-50ms       │ LAN, minimal buffering
SRS Processing         │ ~10-20ms       │ No transcoding, passthrough
WebRTC Jitter Buffer   │ ~50-100ms      │ Minimal buffer, frame drop allowed
Browser Decoding       │ ~20-50ms       │ Hardware decode when available
───────────────────────┼────────────────┼─────────────────────────────────────
TOTAL                  │ ~150-320ms     │ Well under 500ms target
```

## Key Design Decisions

### 1. Why SRS?
- Native RTMP to WebRTC conversion
- No external dependencies
- Single binary deployment
- Excellent documentation
- Built-in web console
- Apache 2.0 license

### 2. Why WebRTC for Delivery?
- UDP-based (faster than TCP)
- Sub-second latency possible
- Native browser support
- No plugins required
- Adaptive bitrate via REMB

### 3. Why No Transcoding?
- DJI outputs H.264 (WebRTC compatible)
- Transcoding adds 100-500ms latency
- CPU-intensive
- Only audio needs conversion (AAC → Opus)

### 4. Buffer Strategy
```
PREFER FRAME DROP OVER BUFFERING

┌─────────────────────────────────────────────┐
│     Network Congestion Detected             │
│              │                              │
│              ▼                              │
│     ┌────────────────┐                      │
│     │ Drop B-frames  │ (non-reference)      │
│     └───────┬────────┘                      │
│             │                               │
│             ▼                               │
│     ┌────────────────┐                      │
│     │ Reduce bitrate │ (via REMB)           │
│     └───────┬────────┘                      │
│             │                               │
│             ▼                               │
│     ┌────────────────┐                      │
│     │ Request I-frame│ (recovery)           │
│     └────────────────┘                      │
└─────────────────────────────────────────────┘
```

## Network Requirements

- **Minimum Bandwidth**: 5 Mbps per viewer
- **Recommended**: Wired LAN (Gigabit)
- **WiFi**: 5GHz, strong signal, low interference
- **Firewall**: Ports 1935, 1985, 8083, 8000 open

## Browser Compatibility

| Browser        | WebRTC Support | H.264 Decode |
|----------------|----------------|--------------|
| Chrome 90+     | ✅ Full        | ✅ Hardware  |
| Firefox 85+    | ✅ Full        | ✅ Hardware  |
| Safari 14+     | ✅ Full        | ✅ Hardware  |
| Edge 90+       | ✅ Full        | ✅ Hardware  |

## Security Notes

- No authentication (as requested)
- LAN-only deployment
- DTLS encryption for WebRTC media
- No sensitive data exposed
