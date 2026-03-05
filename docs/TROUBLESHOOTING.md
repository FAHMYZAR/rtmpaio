# RTMP-AIO Troubleshooting Guide

## Quick Diagnostics

Run the validation script first:
```bash
./validate.sh
```

---

## Problem: Stream Does Not Appear in Player

### Checklist

1. **Is SRS running?**
   ```bash
   docker ps | grep rtmpaio-srs
   curl http://localhost:1985/api/v1/versions
   ```

2. **Is the stream being published?**
   ```bash
   curl http://localhost:1985/api/v1/streams/
   ```
   If empty `{"streams":[]}`, the DJI is not streaming.

3. **Check DJI RC-N1 Configuration:**
   - RTMP URL must be exactly: `rtmp://<YOUR_SERVER_IP>:1935/live/drone`
   - Replace `<YOUR_SERVER_IP>` with your laptop's IP (run `ip addr` or `ifconfig`)
   - Stream name can be anything (e.g., `drone`, `camera`, etc.)
   - Ensure "Start Live" is pressed in DJI Fly app

4. **Check firewall:**
   ```bash
   # Ubuntu/Debian
   sudo ufw status
   sudo ufw allow 1935/tcp
   sudo ufw allow 8083/tcp
   sudo ufw allow 1985/tcp
   sudo ufw allow 8000/udp
   
   # Or disable temporarily for testing
   sudo ufw disable
   ```

5. **Check SRS logs:**
   ```bash
   docker logs rtmpaio-srs --tail 100
   ```
   Look for:
   - `connect app` - DJI connected
   - `publish` - Stream started
   - Any error messages

6. **Network connectivity:**
   ```bash
   # From the DJI's network, ping the server
   ping <SERVER_IP>
   
   # Test RTMP port
   nc -zv <SERVER_IP> 1935
   ```

### Common Fixes

```bash
# Restart SRS
./setup.sh restart

# Check if ports are in use by another process
sudo lsof -i :1935
sudo lsof -i :8083

# Kill conflicting process if needed
sudo kill -9 <PID>
```

---

## Problem: High Latency (>500ms)

### Diagnostic Steps

1. **Check current configuration:**
   ```bash
   cat config/srs.conf | grep -E "(gop_cache|min_latency|queue_length)"
   ```
   Should show:
   - `min_latency on`
   - `gop_cache off`
   - `queue_length 10`

2. **Check stream bitrate:**
   ```bash
   curl -s http://localhost:1985/api/v1/streams/ | python3 -m json.tool
   ```
   Look at `kbps.recv_30s` - should be 3000-6000 for 1080p

3. **Check network latency:**
   ```bash
   ping -c 10 <DJI_PHONE_IP>
   ```
   Should be <10ms on LAN

4. **Check for buffering in browser:**
   - Open DevTools (F12) → Network tab
   - Look for stalled or waiting requests

### Solutions by Cause

#### Cause: High DJI Bitrate
```
Problem: DJI streaming at too high bitrate causes buffering
Solution: Reduce bitrate in DJI Fly app to 4-6 Mbps
```

#### Cause: WiFi Congestion
```
Problem: 2.4GHz WiFi or weak signal
Solution: 
- Use 5GHz WiFi
- Use wired Ethernet for server
- Reduce distance to router
```

#### Cause: GOP Cache Enabled
```
Problem: SRS is caching keyframes
Solution: Verify config has `gop_cache off`
```

#### Cause: Browser Buffering
```
Problem: Browser adding extra buffer
Solution: 
- Use Chrome (best WebRTC support)
- Disable any browser extensions
- Close other tabs
```

#### Cause: Transcoding Active
```
Problem: Server is transcoding video
Solution: Verify config has `transcode { enabled off; }`
```

### Optimizing Further

```bash
# Edit config to reduce queue even more
nano config/srs.conf

# Change queue_length from 10 to 5 (more aggressive)
# Restart after changes
./setup.sh restart
```

---

## Problem: Audio/Video Desync

### Diagnostic Steps

1. **Check stream timestamps:**
   ```bash
   # Watch the stream with ffprobe
   ffprobe -i rtmp://localhost:1935/live/drone -show_entries stream=codec_type,start_time,time_base
   ```

2. **Check for timestamp discontinuities in logs:**
   ```bash
   docker logs rtmpaio-srs 2>&1 | grep -i "timestamp\|pts\|dts"
   ```

3. **Measure actual sync:**
   - Clap near the drone camera
   - Observe audio vs video in player
   - Audio before video = video delayed
   - Video before audio = audio delayed

### Solutions

#### Cause: DJI Encoder Issue
```
Problem: DJI hardware encoder producing misaligned timestamps
Solution: 
- Restart DJI stream
- Check DJI firmware is up to date
- Reduce video resolution to 1080p
```

#### Cause: Network Jitter
```
Problem: Packets arriving out of order
Solution:
- Use wired connection
- Enable jitter buffer (but increases latency):
  Edit srs.conf, set `time_jitter full;`
```

#### Cause: Browser Decoder
```
Problem: Browser video/audio decode timing
Solution:
- Try different browser (Chrome preferred)
- Disable hardware acceleration in browser
- Reload the page
```

#### Cause: Opus Transcoding
```
Problem: AAC to Opus conversion timing
Solution: This is expected minimal delay (~10-20ms)
If severe, try reducing audio sample rate in DJI settings
```

### Quick Fix Attempt
```javascript
// In browser console, try to resync
const video = document.getElementById('video');
video.currentTime = video.buffered.end(0) - 0.1;
```

---

## Problem: Connection Drops / Unstable Stream

### Diagnostic Steps

1. **Check for reconnection attempts:**
   ```bash
   docker logs rtmpaio-srs 2>&1 | grep -i "disconnect\|reconnect\|close"
   ```

2. **Monitor connection stability:**
   ```bash
   watch -n 1 'curl -s http://localhost:1985/api/v1/streams/ | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d.get(\"streams\",[])))"'
   ```

3. **Check DJI signal strength** in DJI Fly app

### Solutions

#### Cause: WiFi Interference
```
- Change WiFi channel
- Move away from other 5GHz devices
- Use Ethernet for server
```

#### Cause: DJI Fly App Issues
```
- Restart DJI Fly app
- Clear app cache
- Update to latest version
```

#### Cause: Server Overload
```bash
# Check CPU/Memory
top -p $(pgrep -f srs)

# If high, reduce bitrate or resolution
```

---

## Problem: Cannot Access Web Player

### Checklist

1. **Is HTTP server running?**
   ```bash
   curl -I http://localhost:8083/
   ```

2. **Check correct URL:**
   ```
   http://<SERVER_IP>:8083/player.html
   NOT https://
   NOT localhost if accessing from another device
   ```

3. **Check file permissions:**
   ```bash
   ls -la html/
   ```

4. **Browser CORS issues:**
   - Access from same network
   - Don't use file:// URLs
   - Check browser console for CORS errors

### Solutions

```bash
# Verify HTML files exist
cat html/player.html | head -5

# Check Docker volume mount
docker exec rtmpaio-srs ls -la /usr/local/srs/objs/nginx/html/
```

---

## Problem: WebRTC Not Connecting

### Diagnostic Steps

1. **Check browser console (F12):**
   - Look for ICE errors
   - Check WebRTC errors

2. **Check WHEP endpoint:**
   ```bash
   curl -X POST http://localhost:8083/rtc/v1/whep/?app=live&stream=drone \
     -H "Content-Type: application/sdp" \
     -d "v=0"
   ```
   Should return SDP answer or specific error

3. **Check UDP port:**
   ```bash
   ss -uln | grep 8000
   ```

### Solutions

#### Cause: UDP Blocked
```bash
# Open UDP port
sudo ufw allow 8000/udp

# Check iptables
sudo iptables -L -n | grep 8000
```

#### Cause: ICE Candidate Issues
```javascript
// In browser console, check ICE state
pc.oniceconnectionstatechange = () => console.log(pc.iceConnectionState);
```

#### Cause: No Stream Available
```
WebRTC won't connect if there's no active RTMP stream
Solution: Start streaming from DJI first, then connect player
```

---

## Collecting Debug Information

When reporting issues, collect this information:

```bash
# Create debug bundle
mkdir -p /tmp/rtmpaio-debug
docker logs rtmpaio-srs > /tmp/rtmpaio-debug/srs.log 2>&1
curl -s http://localhost:1985/api/v1/summaries > /tmp/rtmpaio-debug/summaries.json
curl -s http://localhost:1985/api/v1/streams/ > /tmp/rtmpaio-debug/streams.json
curl -s http://localhost:1985/api/v1/clients/ > /tmp/rtmpaio-debug/clients.json
cat config/srs.conf > /tmp/rtmpaio-debug/config.txt
uname -a > /tmp/rtmpaio-debug/system.txt
docker --version >> /tmp/rtmpaio-debug/system.txt
ip addr >> /tmp/rtmpaio-debug/system.txt
tar -czf rtmpaio-debug.tar.gz -C /tmp rtmpaio-debug
```

---

## Performance Tuning Commands

```bash
# Disable CPU power saving (reduces latency spikes)
sudo cpupower frequency-set -g performance

# Increase network buffer sizes
sudo sysctl -w net.core.rmem_max=16777216
sudo sysctl -w net.core.wmem_max=16777216

# Reduce TCP latency
sudo sysctl -w net.ipv4.tcp_low_latency=1

# Disable WiFi power management
sudo iw dev wlan0 set power_save off
```

---

## Emergency Reset

If all else fails:

```bash
# Complete reset
./setup.sh stop
docker rm -f rtmpaio-srs
docker rmi ossrs/srs:5
rm -rf logs/*

# Fresh start
./setup.sh install
./setup.sh start
```
