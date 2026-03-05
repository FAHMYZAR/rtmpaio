import { Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaServer, 
  FaVideo, 
  FaUsers, 
  FaExchangeAlt,
  FaBolt,
  FaLink,
  FaStream,
  FaPlay,
  FaSync,
  FaCopy
} from 'react-icons/fa';
import { Card, StatCard, CopyInput } from '../components/ui';
import { StreamList } from '../components/streams';
import { useSrsData } from '../hooks';
import { useApp } from '../context/AppContext';

function Dashboard() {
  const { server, streams, clients, bandwidth, refresh } = useSrsData();
  const { actions } = useApp();
  
  const host = window.location.hostname;
  const port = window.location.port || '3000';
  
  const formatUptime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
  };

  const handlePlayStream = (name) => {
    window.open(`/player/${name}`, '_blank');
  };

  const handleCopyUrl = async (app, name) => {
    const url = `rtmp://${host}:1935/${app}/${name}`;
    await navigator.clipboard.writeText(url);
    actions.addLog(`Copied: ${url}`, 'success');
  };

  return (
    <div className="animate-fadeIn">
      {/* Stats Overview */}
      <Row className="g-3 mb-4">
        <Col xs={6} lg={3}>
          <StatCard
            title="Uptime"
            value={formatUptime(server.uptime)}
            icon={FaServer}
            variant="success"
          />
        </Col>
        <Col xs={6} lg={3}>
          <StatCard
            title="Active Streams"
            value={streams.length}
            icon={FaVideo}
          />
        </Col>
        <Col xs={6} lg={3}>
          <StatCard
            title="Clients"
            value={clients}
            icon={FaUsers}
          />
        </Col>
        <Col xs={6} lg={3}>
          <StatCard
            title="Bandwidth"
            value={`${bandwidth} Mbps`}
            icon={FaExchangeAlt}
          />
        </Col>
      </Row>

      <Row className="g-4">
        {/* Quick Actions */}
        <Col lg={6}>
          <Card title="Quick Actions" icon={FaBolt}>
            <div className="d-flex flex-wrap gap-2">
              <Button as={Link} to="/player" variant="primary">
                <FaPlay className="me-2" />
                Open Player
              </Button>
              <Button variant="outline-secondary" onClick={refresh}>
                <FaSync className="me-2" />
                Refresh
              </Button>
              <Button 
                variant="outline-secondary"
                onClick={() => handleCopyUrl('live', 'drone')}
              >
                <FaCopy className="me-2" />
                Copy RTMP URL
              </Button>
            </div>
          </Card>
        </Col>

        {/* Connection URLs */}
        <Col lg={6}>
          <Card title="Connection URLs" icon={FaLink}>
            <CopyInput
              label="RTMP Ingest"
              value={`rtmp://${host}:1935/live/drone`}
            />
            <CopyInput
              label="WebRTC Player"
              value={`http://${host}:${port}/player`}
            />
            <CopyInput
              label="OBS Browser Source"
              value={`http://${host}:${port}/embed`}
              hint="Use this URL for OBS Browser Source (auto-plays, no UI)"
            />
          </Card>
        </Col>
      </Row>

      {/* Active Streams */}
      <Card 
        title="Active Streams" 
        icon={FaStream}
        action={
          <Button variant="outline-secondary" size="sm" onClick={refresh}>
            <FaSync />
          </Button>
        }
      >
        <StreamList
          streams={streams}
          onPlay={handlePlayStream}
          onCopy={handleCopyUrl}
        />
      </Card>
    </div>
  );
}

export default Dashboard;
