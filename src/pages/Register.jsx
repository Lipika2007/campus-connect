import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useToast } from '../components/useToast';
import { AlertIcon, CheckIcon, EyeIcon, EyeOffIcon, LogoMark } from '../components/Icons';

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const passwordLongEnough = password.length >= 8;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await register(name, email, password);
      showToast(`Account created! Welcome, ${name.trim() || 'friend'}.`, 'success');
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
            <h1>Create your account</h1>
            <p>Join CampusConnect to reserve seats for upcoming campus events.</p>
          </div>

          <label className="field">
            <span className="field-label">Full name</span>
            <input
              type="text"
              placeholder="Asha Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Email</span>
            <input
              type="email"
              placeholder="asha@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span className="field-label">
              <span>Password</span>
              {password.length > 0 && (
                <span
                  style={{
                    fontSize: 11,
                    color: passwordLongEnough ? 'var(--success)' : 'var(--warning)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  {passwordLongEnough && <CheckIcon size={12} />}
                  {passwordLongEnough ? 'Ready' : `${8 - password.length} more chars`}
                </span>
              )}
            </span>
            <div className="input-wrap">
              <input
                className="has-trailing"
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 8 characters"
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
                Creating account...
              </>
            ) : (
              'Create account'
            )}
          </button>

          <p className="form-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
