import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

function MainLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-main">
        <main className="page-content">
          <Outlet />
          <footer className="site-footer">Small steps, steady progress.</footer>
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
