import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { AlertIcon } from './Icons';

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="container">
        <div className="empty-state">
          <span className="spinner" style={{ width: 24, height: 24, color: 'var(--primary)' }} />
          <p style={{ margin: 0 }}>Checking your session...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return (
      <main className="container page-enter">
        <div className="empty-state">
          <div className="empty-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <AlertIcon size={24} />
          </div>
          <h3>Access restricted</h3>
          <p role="alert">You do not have permission to view this page.</p>
          <Link to="/" className="btn btn-primary">
            Back to events
          </Link>
        </div>
      </main>
    );
  }

  return children;
}
