import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { cancelRsvp, deleteEvent, getEvent, getMyRsvps, rsvpEvent } from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from '../components/useToast';
import { formatEventDate, getRelativeDateTag } from '../utils/formatDate';
import {
  AlertIcon,
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  TicketIcon,
  TrashIcon,
  UsersIcon,
} from '../components/Icons';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  async function loadDetails() {
    try {
      const data = await getEvent(id);
      setEvent(data);
      if (user) {
        const mine = await getMyRsvps();
        setIsRegistered(mine.some((e) => e.id === data.id));
      } else {
        setIsRegistered(false);
      }
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getEvent(id);
        if (!active) return;
        setEvent(data);
        if (user) {
          const mine = await getMyRsvps();
          if (!active) return;
          setIsRegistered(mine.some((e) => e.id === data.id));
        } else {
          setIsRegistered(false);
        }
        setError('');
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, user]);

  async function handleToggleRsvp() {
    if (!event) return;
    setRsvpBusy(true);
    try {
      if (isRegistered) {
        await cancelRsvp(event.id);
        showToast(`Cancelled RSVP for ${event.title}`, 'info');
      } else {
        await rsvpEvent(event.id);
        showToast(`You're going to ${event.title}!`, 'success');
      }
      await loadDetails();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRsvpBusy(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteEvent(id);
      showToast('Event deleted', 'info');
      navigate('/');
    } catch (err) {
      setError(err.message);
      setConfirmDelete(false);
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <main className="container">
        <div className="details-card" style={{ padding: 28 }}>
          <div className="skeleton" style={{ height: 24, width: 90, marginBottom: 14 }} />
          <div className="skeleton" style={{ height: 34, width: '55%', marginBottom: 14 }} />
          <div className="skeleton" style={{ height: 18, width: '35%', marginBottom: 24 }} />
          <div className="skeleton" style={{ height: 120, width: '100%' }} />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container page-enter">
        <Link to="/" className="back-link">
          <ArrowLeftIcon size={15} />
          Back to events
        </Link>
        <div className="empty-state">
          <div className="empty-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <AlertIcon size={24} />
          </div>
          <h3>Unable to load event</h3>
          <p role="alert">{error}</p>
          <Link to="/" className="btn btn-primary">
            Return Home
          </Link>
        </div>
      </main>
    );
  }

  const seatsLeft = Math.max(0, event.seats - event.registered);
  const fillPercent = Math.min(100, Math.round((event.registered / Math.max(1, event.seats)) * 100));
  const categoryKey = (event.category || 'Tech').toLowerCase();
  const relTag = getRelativeDateTag(event.date);

  let capacityState = 'ok';
  if (seatsLeft === 0) capacityState = 'full';
  else if (fillPercent >= 75 || seatsLeft <= 5) capacityState = 'low';

  return (
    <main className="container page-enter">
      <Link to="/" className="back-link">
        <ArrowLeftIcon size={15} />
        Back to events
      </Link>

      <article className="details-card">
        <div className={`card-accent ${categoryKey}`} />
        <div className="details-banner">
          <div className="card-top" style={{ justifyContent: 'flex-start', gap: 10 }}>
            <span className={`badge ${categoryKey}`}>{event.category}</span>
            {isRegistered && (
              <span className="going-pill">
                <CheckIcon size={12} />
                You&apos;re going
              </span>
            )}
            {relTag && (
              <span className={`date-tag ${relTag.soon ? 'soon' : ''}`} style={{ marginLeft: 0 }}>
                {relTag.label}
              </span>
            )}
          </div>
          <h1>{event.title}</h1>
          <p className="muted" style={{ margin: 0 }}>
            Hosted by <strong>{event.club}</strong>
          </p>
        </div>

        <div className="details-grid">
          <div className="info-list">
            <div className="info-item">
              <span className="info-icon">
                <CalendarIcon size={18} />
              </span>
              <div>
                <div className="info-label">Event Date</div>
                <div className="info-value">{formatEventDate(event.date)}</div>
              </div>
            </div>

            <div className="info-item">
              <span className="info-icon">
                <UsersIcon size={18} />
              </span>
              <div>
                <div className="info-label">Organising Club</div>
                <div className="info-value">{event.club}</div>
              </div>
            </div>

            <div className="info-item">
              <span className="info-icon">
                <TicketIcon size={18} />
              </span>
              <div style={{ flex: 1 }}>
                <div className="info-label">Seat Availability</div>
                <div className="info-value" style={{ marginBottom: 6 }}>
                  {seatsLeft > 0 ? `${seatsLeft} of ${event.seats} seats remaining` : 'Sold out'}
                </div>
                <div className="progress-track">
                  <div className={`progress-fill ${capacityState}`} style={{ width: `${fillPercent}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="details-action-box">
            <div className="mini-stats">
              <div className="mini-stat">
                <strong>{seatsLeft}</strong>
                <span>Left</span>
              </div>
              <div className="mini-stat">
                <strong>{event.registered}</strong>
                <span>Going</span>
              </div>
              <div className="mini-stat">
                <strong>{event.seats}</strong>
                <span>Capacity</span>
              </div>
            </div>

            {user ? (
              <button
                type="button"
                className={`btn btn-lg ${isRegistered ? 'btn-success-outline' : 'btn-primary'}`}
                onClick={handleToggleRsvp}
                disabled={rsvpBusy || (seatsLeft <= 0 && !isRegistered)}
              >
                {rsvpBusy ? (
                  <>
                    <span className="spinner" />
                    Updating...
                  </>
                ) : isRegistered ? (
                  <>
                    <CheckIcon size={16} />
                    Registered · Cancel RSVP
                  </>
                ) : seatsLeft <= 0 ? (
                  'Event is full'
                ) : (
                  'Reserve my seat'
                )}
              </button>
            ) : (
              <Link to="/login" className="btn btn-primary btn-lg">
                Sign in to RSVP
              </Link>
            )}

            {user?.role === 'admin' && (
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => setConfirmDelete(true)}
              >
                <TrashIcon size={15} />
                Delete event
              </button>
            )}
          </div>
        </div>
      </article>

      {confirmDelete && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <div className="modal-card">
            <h3 id="delete-modal-title">Delete &ldquo;{event.title}&rdquo;?</h3>
            <p>
              This permanently removes the event and all existing RSVPs. This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
