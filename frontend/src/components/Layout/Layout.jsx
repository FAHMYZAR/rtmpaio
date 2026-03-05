import { Outlet } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import Navbar from './Navbar';
import MobileNav from './MobileNav';
import styles from './Layout.module.css';

function Layout() {
  return (
    <div className={styles.layout}>
      <Navbar />
      <main className={styles.main}>
        <Container fluid className="py-4">
          <Outlet />
        </Container>
      </main>
      <MobileNav />
    </div>
  );
}

export default Layout;
