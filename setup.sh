#!/bin/bash
# RTMP-AIO Setup Script

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

print_status() { echo -e "${GREEN}[✓]${NC} $1"; }
print_warning() { echo -e "${YELLOW}[!]${NC} $1"; }
print_error() { echo -e "${RED}[✗]${NC} $1"; }
print_info() { echo -e "${CYAN}[i]${NC} $1"; }

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

show_help() {
    echo ""
    echo "RTMP-AIO Control Script"
    echo ""
    echo "Usage: ./setup.sh [command]"
    echo ""
    echo "Commands:"
    echo "  start       Start SRS + Backend API"
    echo "  stop        Stop all services"
    echo "  restart     Restart all services"
    echo "  status      Show service status"
    echo "  logs        Show SRS logs"
    echo "  logs-api    Show Backend API logs"
    echo "  dev         Start with frontend development server"
    echo "  build       Build frontend for production"
    echo "  prod        Start in production mode"
    echo "  install     Install all dependencies"
    echo "  help        Show this help"
    echo ""
}

check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed"
        exit 1
    fi
}

start_srs() {
    print_info "Starting SRS media server + Backend API..."
    sudo docker compose up -d srs backend
    print_status "SRS + Backend started"
    
    local IP=$(hostname -I | awk '{print $1}')
    echo ""
    print_info "RTMP Ingest: rtmp://$IP:1935/live/drone"
    print_info "SRS API: http://$IP:1985/api/v1/"
    print_info "Backend API: http://$IP:4000/api/"
    echo ""
}

start_dev() {
    print_info "Starting development environment..."
    sudo docker compose --profile dev up -d
    print_status "Development server started"
    
    local IP=$(hostname -I | awk '{print $1}')
    echo ""
    print_info "Frontend: http://$IP:3000"
    print_info "Backend API: http://$IP:4000/api/"
    print_info "RTMP Ingest: rtmp://$IP:1935/live/drone"
    echo ""
}

build_frontend() {
    print_info "Building frontend..."
    cd frontend
    npm install
    npm run build
    cd ..
    print_status "Frontend built successfully"
}

start_prod() {
    print_info "Starting production environment..."
    sudo docker compose --profile prod up -d
    print_status "Production server started"
    
    local IP=$(hostname -I | awk '{print $1}')
    echo ""
    print_info "Frontend: http://$IP:3000"
    print_info "RTMP Ingest: rtmp://$IP:1935/live/drone"
    echo ""
}

stop_services() {
    print_info "Stopping services..."
    sudo docker compose --profile dev --profile prod down
    print_status "Services stopped"
}

show_status() {
    sudo docker compose ps
}

show_logs() {
    sudo docker compose logs -f srs
}

show_api_logs() {
    sudo docker compose logs -f backend
}

install_deps() {
    print_info "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
    print_info "Installing backend dependencies..."
    cd backend
    npm install
    cd ..
    print_status "All dependencies installed"
}

case "${1:-help}" in
    start)
        check_docker
        start_srs
        ;;
    stop)
        check_docker
        stop_services
        ;;
    restart)
        check_docker
        stop_services
        start_srs
        ;;
    status)
        check_docker
        show_status
        ;;
    logs)
        check_docker
        show_logs
        ;;
    logs-api)
        check_docker
        show_api_logs
        ;;
    dev)
        check_docker
        start_dev
        ;;
    build)
        build_frontend
        ;;
    prod)
        check_docker
        start_prod
        ;;
    install)
        install_deps
        ;;
    help|*)
        show_help
        ;;
esac
