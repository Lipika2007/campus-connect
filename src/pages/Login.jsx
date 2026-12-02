import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useToast } from '../components/useToast';
import { AlertIcon, EyeIcon, EyeOffIcon, LogoMark } from '../components/Icons';

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await login(email, password);
      showToast('Welcome back!', 'success');
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className="container page-enter">
      <div className="auth-wrap">
        <form className="form-card" onSubmit={handleSubmit}>
          <div className="form-header">
            <div className="brand-mark" style={{ marginBottom: 12 }}>
              <LogoMark />
            </div>
            <h1>Welcome back</h1>
            <p>Sign in to RSVP to campus events and manage your registrations.</p>
          </div>

          <label className="field">
            <span className="field-label">Email</span>
            <input
              type="email"
              placeholder="you@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Password</span>
            <div className="input-wrap">
              <input
                className="has-trailing"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-trailing"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
              </button>
            </div>
          </label>

          {error && (
            <div role="alert" className="alert alert-error">
              <AlertIcon size={16} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? (
              <>
                <span className="spinner" />
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </button>

          <p className="form-footer">
            New to CampusConnect? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
