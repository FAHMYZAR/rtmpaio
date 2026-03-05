import { useEffect } from 'react';
import { Row, Col, Button } from 'react-bootstrap';
import { FaTerminal, FaTrash, FaSync, FaInfoCircle } from 'react-icons/fa';
import { Card, Console } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useSrsData } from '../hooks';

function ConsolePage() {
  const { state, actions } = useApp();
  const { server, refresh } = useSrsData();

  // Add initial log
  useEffect(() => {
    if (state.logs.length === 0) {
      actions.addLog('RTMP-AIO Control Center initialized', 'info');
    }
  }, [actions, state.logs.length]);

  return (
    <div className="animate-fadeIn">
      <Card
        title="System Console"
        icon={FaTerminal}
        action={
          <div className="d-flex gap-2">
            <Button variant="outline-secondary" size="sm" onClick={actions.clearLogs}>
              <FaTrash className="me-1" />
              Clear
            </Button>
            <Button variant="outline-secondary" size="sm" onClick={refresh}>
              <FaSync className="me-1" />
              Refresh
            </Button>
          </div>
        }
      >
        <Console logs={state.logs} maxHeight="400px" />
      </Card>

      <Card title="Server Information" icon={FaInfoCircle}>
        <Row>
          <Col md={4}>
            <div className="mb-3">
              <small className="text-secondary text-uppercase d-block mb-1">
                Server Version
              </small>
              <span>{server.version || '--'}</span>
            </div>
          </Col>
          <Col md={4}>
            <div className="mb-3">
              <small className="text-secondary text-uppercase d-block mb-1">
                PID
              </small>
              <span>{server.pid || '--'}</span>
            </div>
          </Col>
          <Col md={4}>
            <div className="mb-3">
              <small className="text-secondary text-uppercase d-block mb-1">
                Status
              </small>
              <span className={server.status === 'online' ? 'text-success-custom' : 'text-danger-custom'}>
                {server.status === 'online' ? 'Online' : 'Offline'}
              </span>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  );
}

export default ConsolePage;
