import { NavLink } from 'react-router-dom';
import { FaTh, FaVideo, FaPlay, FaCog, FaTerminal } from 'react-icons/fa';
import styles from './MobileNav.module.css';

function MobileNav() {
  return (
    <nav className={styles.mobileNav}>
      <NavLink to="/" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
        <FaTh />
        <span>Home</span>
      </NavLink>
      <NavLink to="/streams" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
        <FaVideo />
        <span>Streams</span>
      </NavLink>
      <NavLink to="/player" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
        <FaPlay />
        <span>Player</span>
      </NavLink>
      <NavLink to="/settings" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
        <FaCog />
        <span>Settings</span>
      </NavLink>
      <NavLink to="/console" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
        <FaTerminal />
        <span>Console</span>
      </NavLink>
    </nav>
  );
}

export default MobileNav;
