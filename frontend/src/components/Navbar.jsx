import { Link, NavLink } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';

const links = [
  ['/', 'Overview', 'home'], ['/jobs/analyze', 'Job analysis', 'briefcase'],
  ['/resume/analyze', 'Resume fit', 'file'], ['/assessments', 'Practice', 'practice'],
  ['/coding', 'Coding', 'code'], ['/interviews', 'Mock interview', 'interview'],
  ['/learning', 'Learning', 'book'], ['/planner', 'Planner', 'calendar'],
];

function Navbar() {
  const { user, logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const initials = user?.name?.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
  const closeMenu = () => setIsMobileOpen(false);
  const nav = (id, mobile = false) => (
    <nav id={id} className={`primary-nav${mobile && isMobileOpen ? ' is-open' : ''}`} aria-label="Main navigation">
      {links.map(([to, label, icon], index) => <NavLink key={to} to={to} end={index === 0} title={label} onClick={closeMenu} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
        <Icon name={icon} /><span>{label}</span>
      </NavLink>)}
    </nav>
  );

  return <>
    <aside className="site-header app-sidebar" aria-label="Application sidebar">
      <Link className="brand" to="/" aria-label="PlacementPilot dashboard">
        <span className="brand__mark" aria-hidden="true">P</span><span>PlacementPilot</span>
      </Link>
      <p className="sidebar-label">Workspace</p>
      {nav('desktop-navigation')}
      <div className="account-menu">
        <span className="account-avatar" aria-hidden="true">{initials || 'S'}</span>
        <span className="account-name" title={user?.name || 'Student'}>{user?.name || 'Student'}</span>
        <button className="logout-button" type="button" title="Log out" aria-label="Log out" onClick={logout}><Icon name="logout" /><span>Log out</span></button>
      </div>
    </aside>
    <header className="mobile-header">
      <Link className="brand" to="/" aria-label="PlacementPilot dashboard" onClick={closeMenu}>
        <span className="brand__mark" aria-hidden="true">P</span><span>PlacementPilot</span>
      </Link>
      <button className="mobile-menu-toggle" type="button" aria-controls="mobile-navigation" aria-expanded={isMobileOpen} aria-label={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setIsMobileOpen((open) => !open)}>
        <Icon name={isMobileOpen ? 'close' : 'menu'} /><span>{isMobileOpen ? 'Close' : 'Menu'}</span>
      </button>
      {nav('mobile-navigation', true)}
    </header>
  </>;
}

export default Navbar;
