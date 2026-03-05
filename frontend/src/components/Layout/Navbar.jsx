import { NavLink } from 'react-router-dom';
import { Navbar as BSNavbar, Container, Nav, Badge } from 'react-bootstrap';
import { 
  FaBroadcastTower, 
  FaTh, 
  FaVideo, 
  FaPlay, 
  FaCog, 
  FaTerminal,
  FaSun,
  FaMoon
} from 'react-icons/fa';
import { useApp } from '../../context/AppContext';
import styles from './Navbar.module.css';

function Navbar() {
  const { state, actions } = useApp();
  const isOnline = state.server.status === 'online';
  const isDark = state.settings.theme === 'dark';

  return (
    <BSNavbar expand="lg" className={styles.navbar} variant="dark">
      <Container fluid>
        <BSNavbar.Brand className={styles.brand}>
          <div className={styles.logoIcon}>
            <FaBroadcastTower />
          </div>
          <span className={styles.logoText}>RTMP-AIO</span>
          <Badge bg="secondary" className={styles.version}>v1.0</Badge>
        </BSNavbar.Brand>

        <div className={styles.status}>
          <span className={`${styles.statusDot} ${isOnline ? styles.online : styles.offline}`} />
          <span className={styles.statusText}>
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </div>

        {/* Theme Toggle */}
        <button
          className={styles.themeToggle}
          onClick={actions.toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <FaSun className={styles.sunIcon} /> : <FaMoon className={styles.moonIcon} />}
        </button>

        <BSNavbar.Toggle aria-controls="main-navbar" />
        
        <BSNavbar.Collapse id="main-navbar">
          <Nav className="ms-auto d-none d-lg-flex">
            <NavLink to="/" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
              <FaTh />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/streams" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
              <FaVideo />
              <span>Streams</span>
            </NavLink>
            <NavLink to="/player" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
              <FaPlay />
              <span>Player</span>
            </NavLink>
            <NavLink to="/settings" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
              <FaCog />
              <span>Settings</span>
            </NavLink>
            <NavLink to="/console" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
              <FaTerminal />
              <span>Console</span>
            </NavLink>
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
}

export default Navbar;
