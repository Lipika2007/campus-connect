import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createEvent } from '../api';
import { useToast } from '../components/useToast';
import EventCard from '../components/EventCard';
import { AlertIcon, ArrowLeftIcon, PlusIcon } from '../components/Icons';

const emptyForm = { title: '', club: '', category: 'Tech', date: '', seats: '100' };
const categories = ['Tech', 'Cultural', 'Sports'];
const seatPresets = [50, 100, 150, 300];

export default function CreateEvent() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.club.trim() || !form.date || Number(form.seats) <= 0) {
      setError('Please fill all fields. Seats must be more than 0.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      const created = await createEvent({ ...form, seats: Number(form.seats), registered: 0 });
      showToast(`Created "${created.title}"!`, 'success');
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className="container page-enter">
      <Link to="/" className="back-link">
        <ArrowLeftIcon size={15} />
        Back to events
      </Link>

      <div className="form-header">
        <h1>Create a new event</h1>
        <p>Publish an upcoming club session, workshop, or tournament to CampusConnect.</p>
      </div>

      <div className="split-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field-label">Event Title</span>
            <input
              name="title"
              placeholder="e.g. Cloud & AI Hackathon"
              value={form.title}
              onChange={handleChange}
            />
          </label>

          <label className="field">
            <span className="field-label">Organising Club</span>
            <input
              name="club"
              placeholder="e.g. Coding Club"
              value={form.club}
              onChange={handleChange}
            />
          </label>

          <div className="field">
            <span className="field-label">Category</span>
            <div className="pill-selector" role="radiogroup" aria-label="Event category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill-option ${form.category === cat ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, category: cat })}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <label className="field">
            <span className="field-label">Date</span>
            <input type="date" name="date" value={form.date} onChange={handleChange} />
          </label>

          <div className="field">
            <span className="field-label">
              <span>Seat Capacity</span>
              <span style={{ display: 'inline-flex', gap: 6 }}>
                {seatPresets.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="chip"
                    style={{ padding: '2px 8px', fontSize: 11 }}
                    onClick={() => setForm({ ...form, seats: String(n) })}
                  >
                    {n}
                  </button>
                ))}
              </span>
            </span>
            <input type="number" min="1" name="seats" value={form.seats} onChange={handleChange} />
          </div>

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
                Publishing...
              </>
            ) : (
              <>
                <PlusIcon size={16} />
                Publish event
              </>
            )}
          </button>
        </form>

        <aside className="preview-panel">
          <span className="preview-label">Live Card Preview</span>
          <EventCard
            preview
            event={{
              id: 0,
              title: form.title.trim() || 'Your Event Title',
              club: form.club.trim() || 'Organising Club',
              category: form.category,
              date: form.date || '2026-12-20',
              seats: Math.max(1, Number(form.seats) || 100),
              registered: 0,
            }}
          />
        </aside>
      </div>
    </main>
  );
}
