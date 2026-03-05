import { Row, Col, Form } from 'react-bootstrap';
import { FaSlidersH, FaMicrochip, FaInfoCircle } from 'react-icons/fa';
import { Card, Toggle } from '../components/ui';
import { useApp } from '../context/AppContext';
import StreamKeys from '../components/streams/StreamKeys';

function Settings() {
  const { state, actions } = useApp();
  const { settings } = state;

  const handleSettingChange = (key, value) => {
    actions.updateSettings({ [key]: value });
  };

  return (
    <div className="animate-fadeIn">
      {/* Stream Keys Management */}
      <Row className="g-4 mb-4">
        <Col xs={12}>
          <StreamKeys />
        </Col>
      </Row>

      <Row className="g-4">
        {/* Stream Settings */}
        <Col lg={6}>
          <Card title="Stream Settings" icon={FaSlidersH}>
            <Form.Group className="mb-3">
              <Form.Label className="small text-secondary text-uppercase">
                Application Name
              </Form.Label>
              <Form.Control
                type="text"
                value={settings.appName}
                onChange={(e) => handleSettingChange('appName', e.target.value)}
              />
              <Form.Text className="text-muted">
                RTMP application path (default: live)
              </Form.Text>
            </Form.Group>

            <Toggle
              label="Enable Audio"
              description="Include audio track in stream"
              checked={settings.audioEnabled}
              onChange={(v) => handleSettingChange('audioEnabled', v)}
            />

            <Toggle
              label="Low Latency Mode"
              description="Optimize for minimal delay"
              checked={settings.lowLatency}
              onChange={(v) => handleSettingChange('lowLatency', v)}
            />

            <Toggle
              label="GOP Cache"
              description="Enable for faster join (adds latency)"
              checked={settings.gopCache}
              onChange={(v) => handleSettingChange('gopCache', v)}
            />
          </Card>
        </Col>

        {/* Encoder Recommendations */}
        <Col lg={6}>
          <Card title="Encoder Settings" icon={FaMicrochip}>
            <p className="small text-secondary mb-3">
              Recommended OBS/DJI settings for ultra-low latency:
            </p>

            <Row className="g-3 mb-3">
              <Col xs={6}>
                <Form.Group>
                  <Form.Label className="small text-secondary text-uppercase">Codec</Form.Label>
                  <Form.Control value="H.264" readOnly />
                </Form.Group>
              </Col>
              <Col xs={6}>
                <Form.Group>
                  <Form.Label className="small text-secondary text-uppercase">Profile</Form.Label>
                  <Form.Control value="Baseline" readOnly />
                </Form.Group>
              </Col>
              <Col xs={6}>
                <Form.Group>
                  <Form.Label className="small text-secondary text-uppercase">B-Frames</Form.Label>
                  <Form.Control value="0" readOnly />
                </Form.Group>
              </Col>
              <Col xs={6}>
                <Form.Group>
                  <Form.Label className="small text-secondary text-uppercase">Keyframe</Form.Label>
                  <Form.Control value="1-2 sec" readOnly />
                </Form.Group>
              </Col>
              <Col xs={6}>
                <Form.Group>
                  <Form.Label className="small text-secondary text-uppercase">Tune</Form.Label>
                  <Form.Control value="zerolatency" readOnly />
                </Form.Group>
              </Col>
              <Col xs={6}>
                <Form.Group>
                  <Form.Label className="small text-secondary text-uppercase">Rate Control</Form.Label>
                  <Form.Control value="CBR" readOnly />
                </Form.Group>
              </Col>
            </Row>

            <div className="small text-muted">
              <FaInfoCircle className="me-2" />
              For DJI RC-N1: These settings are automatic. Just configure RTMP URL.
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Settings;
