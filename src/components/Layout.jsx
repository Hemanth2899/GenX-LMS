import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { NAV, ROLES } from '../constants';
import Art from './Art';

export default function Layout({ title, children }) {
  const { user, signOut } = useAuth();
  const initials = user.full_name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className={`shell role-${user.role}`}>
      <div className="backdrop"><Art role={user.role} /></div>
      <aside className="sidebar">
        <div className="brand"><b>G</b> GenX LMS</div>
        <nav>
          {NAV[user.role].map(([to, label, icon]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              <span>{icon}</span> {label}
            </NavLink>
          ))}
        </nav>
        <button className="link-btn" onClick={signOut}>🚪 Log out</button>
      </aside>
      <main className="main">
        <header className="topbar">
          <div style={{ textAlign: 'right' }}>
            <strong>{user.full_name}</strong><br />
            <span className="muted" style={{ fontSize: '.82rem' }}>{ROLES[user.role]}{user.department ? ` · ${user.department}` : ''}</span>
          </div>
          <div className="avatar">{initials}</div>
        </header>
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}
