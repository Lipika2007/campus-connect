import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Link } from 'react-router-dom';
import Home from './pages/Home';
import EventDetails from './pages/EventDetails';
import CreateEvent from './pages/CreateEvent';
import Login from './pages/Login';
import Register from './pages/Register';
import Predict from './pages/Predict';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './AuthContext';
import { useToast } from './components/useToast';
import {
  CalendarIcon,
  LogoMark,
  MoonIcon,
  PlusIcon,
  SparklesIcon,
  SunIcon,
} from './components/Icons';

export default function App() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [theme, setTheme] = useState(() => localStorage.getItem('cc_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cc_theme', theme);
  }, [theme]);

  function handleLogout() {
    logout();
    showToast('Signed out successfully', 'info');
  }

  return (
    <div className="app-shell">
      <header className="nav-wrap">
        <nav className="nav">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <LogoMark />
            </span>
            <span>CampusConnect</span>
          </Link>

          <div className="nav-links">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <CalendarIcon size={15} />
              Events
            </NavLink>
            <NavLink to="/predict" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <SparklesIcon size={15} />
              Placement Predictor
            </NavLink>
            {user && user.role === 'admin' && (
              <NavLink to="/create" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <PlusIcon size={15} />
                Create Event
              </NavLink>
            )}
          </div>

          <span className="spacer" />

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <MoonIcon size={16} /> : <SunIcon size={16} />}
            </button>

            {user ? (
              <>
                <div className="user-pill">
                  <span className="avatar">{user.name?.charAt(0) || 'U'}</span>
                  <span className="user-name-text">{user.name}</span>
                  <span className="role-tag">{user.role}</span>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route
          path="/create"
          element={
            <ProtectedRoute role="admin">
              <CreateEvent />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/predict" element={<Predict />} />
        <Route
          path="*"
          element={
            <main className="container page-enter">
              <div className="empty-state">
                <h3>Page not found</h3>
                <p>The page you are looking for does not exist or has been moved.</p>
                <Link to="/" className="btn btn-primary">
                  Back to events
                </Link>
              </div>
            </main>
          }
        />
      </Routes>
    </div>
  );
}
