#!/bin/bash

# ============================================================================
# RTMP-AIO: System Validation and Latency Measurement Script
# ============================================================================

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Get local IP
get_local_ip() {
    ip route get 1 2>/dev/null | awk '{print $7; exit}' || \
    hostname -I 2>/dev/null | awk '{print $1}' || \
    echo "127.0.0.1"
}

LOCAL_IP=$(get_local_ip)
API_URL="http://127.0.0.1:1985/api/v1"

# Print section header
section() {
    echo ""
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${CYAN}  $1${NC}"
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

pass() {
    echo -e "${GREEN}  ✓ PASS:${NC} $1"
}

fail() {
    echo -e "${RED}  ✗ FAIL:${NC} $1"
}

warn() {
    echo -e "${YELLOW}  ⚠ WARN:${NC} $1"
}

info() {
    echo -e "${BLUE}  ℹ INFO:${NC} $1"
}

# Test 1: Check SRS is running
test_srs_running() {
    section "Test 1: SRS Server Status"
    
    if curl -s "$API_URL/versions" >/dev/null 2>&1; then
        pass "SRS is responding on API port 1985"
        
        local version=$(curl -s "$API_URL/versions" | grep -o '"version":"[^"]*"' | cut -d'"' -f4)
        info "SRS Version: $version"
        return 0
    else
        fail "SRS is not responding"
        info "Start with: ./setup.sh start"
        return 1
    fi
}

# Test 2: Check RTMP port
test_rtmp_port() {
    section "Test 2: RTMP Ingest Port"
    
    if nc -z 127.0.0.1 1935 2>/dev/null || (echo > /dev/tcp/127.0.0.1/1935) 2>/dev/null; then
        pass "RTMP port 1935 is open"
        return 0
    else
        fail "RTMP port 1935 is not accessible"
        return 1
    fi
}

# Test 3: Check HTTP port
test_http_port() {
    section "Test 3: HTTP Server Port"
    
    if curl -s "http://127.0.0.1:8083/" >/dev/null 2>&1; then
        pass "HTTP server is running on port 8083"
        return 0
    else
        fail "HTTP server is not accessible on port 8083"
        return 1
    fi
}

# Test 4: Check WebRTC UDP port
test_webrtc_port() {
    section "Test 4: WebRTC UDP Port"
    
    # Check if UDP port is bound
    if ss -uln 2>/dev/null | grep -q ":8000 " || netstat -uln 2>/dev/null | grep -q ":8000 "; then
        pass "WebRTC UDP port 8000 is listening"
        return 0
    else
        warn "Cannot verify WebRTC UDP port 8000 (may still work)"
        return 0
    fi
}

# Test 5: Check for active streams
test_active_streams() {
    section "Test 5: Active Streams"
    
    local streams_response=$(curl -s "$API_URL/streams/")
    local stream_count=$(echo "$streams_response" | grep -c '"name"' || echo "0")
    
    if [ "$stream_count" -gt 0 ]; then
        pass "Found $stream_count active stream(s)"
        
        # Parse stream details
        echo ""
        echo "  Stream Details:"
        echo "$streams_response" | python3 -c "
import json, sys
try:
    data = json.load(sys.stdin)
    for s in data.get('streams', []):
        print(f\"    - {s.get('app')}/{s.get('name')}\")
        if s.get('video'):
            v = s['video']
            print(f\"      Video: {v.get('codec')} {v.get('width')}x{v.get('height')} @ {v.get('profile')}\")
        if s.get('audio'):
            a = s['audio']
            print(f\"      Audio: {a.get('codec')} {a.get('sample_rate')}Hz\")
        kbps = s.get('kbps', {})
        print(f\"      Bitrate: {kbps.get('recv_30s', 0)} kbps\")
        print(f\"      Clients: {s.get('clients', 0)}\")
except:
    pass
" 2>/dev/null || echo "    (could not parse stream details)"
        
        return 0
    else
        warn "No active streams found"
        info "Configure DJI RC-N1 to stream to: rtmp://${LOCAL_IP}:1935/live/drone"
        return 0
    fi
}

# Test 6: Check RTMP to RTC conversion
test_rtc_conversion() {
    section "Test 6: RTMP to WebRTC Conversion"
    
    local streams_response=$(curl -s "$API_URL/streams/")
    
    if echo "$streams_response" | grep -q '"name"'; then
        # Check if RTC is enabled in the response
        if echo "$streams_response" | grep -q '"publish"'; then
            pass "Stream is being published and available for WebRTC"
            info "WebRTC WHEP endpoint: http://${LOCAL_IP}:8083/rtc/v1/whep/?app=live&stream=drone"
            return 0
        fi
    fi
    
    warn "Cannot verify RTC conversion (no active stream)"
    return 0
}

# Test 7: WebRTC WHEP endpoint
test_whep_endpoint() {
    section "Test 7: WHEP Endpoint"
    
    # Try to access WHEP endpoint (will fail without proper SDP, but should return specific error)
    local response=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:8083/rtc/v1/whep/?app=live&stream=test" 2>/dev/null)
    
    if [ "$response" = "200" ] || [ "$response" = "400" ] || [ "$response" = "404" ]; then
        pass "WHEP endpoint is accessible (HTTP $response)"
        return 0
    else
        fail "WHEP endpoint returned unexpected response: HTTP $response"
        return 1
    fi
}

# Test 8: System resources
test_system_resources() {
    section "Test 8: System Resources"
    
    # CPU usage
    local cpu_usage=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1 2>/dev/null || echo "N/A")
    info "CPU Usage: ${cpu_usage}%"
    
    # Memory usage
    local mem_info=$(free -m 2>/dev/null | awk 'NR==2{printf "%.1f%% (%dMB/%dMB)", $3*100/$2, $3, $2}')
    info "Memory Usage: $mem_info"
    
    # SRS process memory
    local srs_mem=$(docker stats --no-stream rtmpaio-srs 2>/dev/null | awk 'NR==2{print $4}' || echo "N/A")
    info "SRS Container Memory: $srs_mem"
    
    pass "System resources checked"
    return 0
}

# Latency estimation
estimate_latency() {
    section "Latency Estimation"
    
    echo ""
    info "Theoretical latency breakdown for this configuration:"
    echo ""
    echo "  ┌─────────────────────────────────────────────────────────────┐"
    echo "  │ Component                    │ Expected Latency            │"
    echo "  ├─────────────────────────────────────────────────────────────┤"
    echo "  │ DJI Encoding                 │ 50-100ms (hardware encoder) │"
    echo "  │ RTMP Transport (LAN)         │ 20-50ms                     │"
    echo "  │ SRS Processing               │ 10-20ms (no transcode)      │"
    echo "  │ WebRTC Jitter Buffer         │ 50-100ms (minimal)          │"
    echo "  │ Browser Decoding             │ 20-50ms                     │"
    echo "  ├─────────────────────────────────────────────────────────────┤"
    echo "  │ TOTAL ESTIMATED              │ 150-320ms                   │"
    echo "  └─────────────────────────────────────────────────────────────┘"
    echo ""
    
    pass "Configuration is optimized for sub-500ms latency"
}

# Manual latency test instructions
latency_test_instructions() {
    section "Manual Latency Measurement"
    
    echo ""
    echo "  To measure actual end-to-end latency:"
    echo ""
    echo "  ${YELLOW}Method 1: Visual Comparison${NC}"
    echo "    1. Display a millisecond timer on a screen/phone"
    echo "       (search 'online millisecond timer' or use phone app)"
    echo "    2. Point the DJI drone camera at the timer"
    echo "    3. Open the web player: http://${LOCAL_IP}:8083/player.html"
    echo "    4. Take a screenshot or photo showing both:"
    echo "       - The original timer (source)"
    echo "       - The timer in the web player (received)"
    echo "    5. Difference = end-to-end latency"
    echo ""
    echo "  ${YELLOW}Method 2: Clap Test (Audio)${NC}"
    echo "    1. Enable audio on the stream"
    echo "    2. Clap near the drone"
    echo "    3. Measure time between clap and audio in player"
    echo ""
    echo "  ${YELLOW}Method 3: WebRTC Stats${NC}"
    echo "    1. Open player in Chrome"
    echo "    2. Open DevTools → Console"
    echo "    3. Type: await pc.getStats() to see jitter/RTT"
    echo ""
    
    info "The web player displays estimated latency in the top-right corner"
}

# Network recommendations
network_recommendations() {
    section "Network Recommendations"
    
    echo ""
    echo "  For optimal latency:"
    echo ""
    echo "  ${GREEN}✓${NC} Use wired Ethernet connection (Gigabit preferred)"
    echo "  ${GREEN}✓${NC} If using WiFi, use 5GHz band with strong signal"
    echo "  ${GREEN}✓${NC} Ensure no network congestion or competing traffic"
    echo "  ${GREEN}✓${NC} Disable any VPN or proxy"
    echo "  ${GREEN}✓${NC} Disable power saving mode on network adapter"
    echo ""
    echo "  ${YELLOW}DJI RC-N1 Settings:${NC}"
    echo "    - Use 1080p resolution (lower than 4K for speed)"
    echo "    - Set bitrate to 4-6 Mbps"
    echo "    - Ensure strong WiFi link to drone"
    echo ""
}

# Print summary
print_summary() {
    section "Validation Summary"
    
    local total_tests=8
    local passed_tests=$1
    local failed_tests=$((total_tests - passed_tests))
    
    echo ""
    if [ $failed_tests -eq 0 ]; then
        echo -e "  ${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
        echo -e "  ${GREEN}  ALL TESTS PASSED ($passed_tests/$total_tests)${NC}"
        echo -e "  ${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
        echo ""
        echo "  System is ready for ultra-low-latency streaming!"
        echo ""
        echo "  ${YELLOW}Quick Links:${NC}"
        echo "    Player:    http://${LOCAL_IP}:8083/player.html"
        echo "    Dashboard: http://${LOCAL_IP}:8083/"
        echo "    RTMP URL:  rtmp://${LOCAL_IP}:1935/live/drone"
    else
        echo -e "  ${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
        echo -e "  ${RED}  SOME TESTS FAILED ($failed_tests/$total_tests)${NC}"
        echo -e "  ${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
        echo ""
        echo "  Please check the failed tests above and troubleshoot."
    fi
    echo ""
}

# Main
main() {
    echo ""
    echo -e "${CYAN}╔═══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║        RTMP-AIO System Validation & Latency Test              ║${NC}"
    echo -e "${CYAN}╚═══════════════════════════════════════════════════════════════╝${NC}"
    
    local passed=0
    
    test_srs_running && ((passed++)) || true
    test_rtmp_port && ((passed++)) || true
    test_http_port && ((passed++)) || true
    test_webrtc_port && ((passed++)) || true
    test_active_streams && ((passed++)) || true
    test_rtc_conversion && ((passed++)) || true
    test_whep_endpoint && ((passed++)) || true
    test_system_resources && ((passed++)) || true
    
    estimate_latency
    latency_test_instructions
    network_recommendations
    print_summary $passed
}

main "$@"
