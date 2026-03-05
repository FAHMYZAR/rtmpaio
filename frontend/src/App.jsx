import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import Streams from './pages/Streams';
import Player from './pages/Player';
import Settings from './pages/Settings';
import Console from './pages/Console';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="streams" element={<Streams />} />
            <Route path="player" element={<Player />} />
            <Route path="player/:streamName" element={<Player />} />
            <Route path="settings" element={<Settings />} />
            <Route path="console" element={<Console />} />
          </Route>
          <Route path="/embed" element={<Player embed />} />
          <Route path="/embed/:streamName" element={<Player embed />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
