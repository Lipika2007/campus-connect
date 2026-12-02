import { Link } from 'react-router-dom';
import { formatEventDate, getRelativeDateTag } from '../utils/formatDate';
import { ArrowRightIcon, CalendarIcon, CheckIcon, UsersIcon } from './Icons';

export default function EventCard({ event, isRegistered = false, onToggle, busy = false, preview = false }) {
  const seats = Math.max(1, Number(event.seats) || 1);
  const registered = Math.max(0, Number(event.registered) || 0);
  const seatsLeft = Math.max(0, seats - registered);
  const fillPercent = Math.min(100, Math.round((registered / seats) * 100));
  const categoryKey = (event.category || 'Tech').toLowerCase();
  const relTag = getRelativeDateTag(event.date);

  let capacityState = 'ok';
  if (seatsLeft === 0) capacityState = 'full';
  else if (fillPercent >= 75 || seatsLeft <= 5) capacityState = 'low';

  return (
    <article className="card event-card">
      <div className={`card-accent ${categoryKey}`} />
      <div className="card-body">
        <div className="card-top">
          <span className={`badge ${categoryKey}`}>{event.category || 'Tech'}</span>
          {isRegistered && (
            <span className="going-pill">
              <CheckIcon size={12} />
              Going
            </span>
          )}
        </div>

        <h3 className="card-title">
          {preview ? (
            <span>{event.title || 'Untitled Event'}</span>
          ) : (
            <Link to={`/events/${event.id}`}>{event.title}</Link>
          )}
        </h3>

        <div className="card-meta">
          <div className="meta-row">
            <UsersIcon size={14} />
            <span>{event.club || 'Campus Club'}</span>
          </div>
          <div className="meta-row">
            <CalendarIcon size={14} />
            <span>{formatEventDate(event.date)}</span>
            {relTag && (
              <span className={`date-tag ${relTag.soon ? 'soon' : ''}`}>{relTag.label}</span>
            )}
          </div>
        </div>

        <div className="capacity-box">
          <div className="capacity-header">
            <span className={`seats-left ${capacityState}`}>
              {seatsLeft > 0 ? `${seatsLeft} seats left` : 'Sold out'}
            </span>
            <span className="muted" style={{ fontSize: 12 }}>
              {registered}/{seats} filled
            </span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div
              className={`progress-fill ${capacityState}`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>

        {!preview && (
          <div className="card-footer">
            {onToggle ? (
              <button
                type="button"
                className={`btn btn-sm ${isRegistered ? 'btn-success-outline' : 'btn-primary'}`}
                onClick={() => onToggle(event)}
                disabled={busy || (seatsLeft <= 0 && !isRegistered)}
              >
                {busy ? (
                  <>
                    <span className="spinner" />
                    Updating...
                  </>
                ) : isRegistered ? (
                  <>
                    <CheckIcon size={14} />
                    Registered · Cancel
                  </>
                ) : seatsLeft <= 0 ? (
                  'Sold out'
                ) : (
                  'RSVP Now'
                )}
              </button>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                Login to RSVP
              </Link>
            )}

            <Link
              to={`/events/${event.id}`}
              className="btn btn-secondary btn-sm"
              aria-label={`View details for ${event.title}`}
            >
              Details
              <ArrowRightIcon size={13} />
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
