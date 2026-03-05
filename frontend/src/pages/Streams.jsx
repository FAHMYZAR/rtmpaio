import { Button } from 'react-bootstrap';
import { FaVideo, FaSync } from 'react-icons/fa';
import { Card } from '../components/ui';
import { StreamList } from '../components/streams';
import { useSrsData } from '../hooks';
import { useApp } from '../context/AppContext';

function Streams() {
  const { streams, refresh } = useSrsData();
  const { actions } = useApp();
  const host = window.location.hostname;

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
      <Card
        title="Stream Browser"
        icon={FaVideo}
        action={
          <Button variant="primary" onClick={refresh}>
            <FaSync className="me-2" />
            Refresh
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

export default Streams;
