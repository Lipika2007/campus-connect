import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp } from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from '../components/useToast';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';
import {
  AlertIcon,
  CalendarIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  TicketIcon,
  XIcon,
} from '../components/Icons';

const categories = ['All', 'Tech', 'Cultural', 'Sports'];

export default function Home() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const searchRef = useRef(null);

  const [events, setEvents] = useState([]);
  const [myIds, setMyIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('soonest');
  const [openOnly, setOpenOnly] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);

  async function loadData() {
    try {
      const eventList = await getEvents();
      setEvents(eventList);
      if (user) {
        const mine = await getMyRsvps();
        setMyIds(mine.map((e) => e.id));
      } else {
        setMyIds([]);
        setOnlyMine(false);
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
        const eventList = await getEvents();
        if (!active) return;
        setEvents(eventList);
        if (user) {
          const mine = await getMyRsvps();
          if (!active) return;
          setMyIds(mine.map((e) => e.id));
        } else {
          setMyIds([]);
          setOnlyMine(false);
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
  }, [user]);

  useEffect(() => {
    function onKeyDown(e) {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  async function toggleRegister(event) {
    const alreadyGoing = myIds.includes(event.id);
    setBusyId(event.id);
    try {
      if (alreadyGoing) {
        await cancelRsvp(event.id);
        showToast(`Cancelled RSVP for ${event.title}`, 'info');
      } else {
        await rsvpEvent(event.id);
        showToast(`You're going to ${event.title}!`, 'success');
      }
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  }

  function resetFilters() {
    setSearch('');
    setCategory('All');
    setOpenOnly(false);
    setOnlyMine(false);
    setSortBy('soonest');
  }

  const categoryCounts = useMemo(() => {
    const counts = { All: events.length, Tech: 0, Cultural: 0, Sports: 0 };
    for (const e of events) {
      if (counts[e.category] !== undefined) counts[e.category] += 1;
    }
    return counts;
  }, [events]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = events.filter((e) => {
      const matchesQuery =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.club.toLowerCase().includes(q);
      const matchesCat = category === 'All' || e.category === category;
      const matchesOpen = !openOnly || e.seats - e.registered > 0;
      const matchesMine = !onlyMine || myIds.includes(e.id);
      return matchesQuery && matchesCat && matchesOpen && matchesMine;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'seats') return b.seats - b.registered - (a.seats - a.registered);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return (a.date || '').localeCompare(b.date || '');
    });
  }, [events, search, category, openOnly, onlyMine, myIds, sortBy]);

  const hasActiveFilters = search || category !== 'All' || openOnly || onlyMine;

  if (loading) {
    return (
      <main className="container">
        <div className="hero" style={{ minHeight: 140 }}>
          <div style={{ width: '60%' }}>
            <div className="skeleton" style={{ height: 22, width: 140, marginBottom: 12 }} />
            <div className="skeleton" style={{ height: 34, width: '75%', marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 18, width: '50%' }} />
          </div>
        </div>
        <div className="stats">
          {[1, 2, 3].map((n) => (
            <div key={n} className="stat" style={{ cursor: 'default' }}>
              <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 12 }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ height: 24, width: 48, marginBottom: 6 }} />
                <div className="skeleton" style={{ height: 14, width: 88 }} />
              </div>
            </div>
          ))}
        </div>
        <div className="grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="card" style={{ padding: 20 }}>
              <div className="skeleton" style={{ height: 22, width: 70, marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 24, width: '80%', marginBottom: 10 }} />
              <div className="skeleton" style={{ height: 16, width: '60%', marginBottom: 24 }} />
              <div className="skeleton" style={{ height: 8, width: '100%', marginBottom: 14 }} />
              <div className="skeleton" style={{ height: 34, width: '100%' }} />
            </div>
          ))}
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container page-enter">
        <div className="empty-state">
          <div className="empty-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <AlertIcon size={24} />
          </div>
          <h3>Could not load events</h3>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={loadData}>
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="container page-enter">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <SparklesIcon size={13} />
            {user ? `Welcome back, ${user.name}` : 'Campus Events Hub'}
          </span>
          <h1>Discover what&apos;s happening on campus</h1>
          <p>
            Browse hackathons, cultural nights, and sports tournaments—and reserve your seat in one click.
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/predict" className="btn btn-secondary">
            <SparklesIcon size={15} />
            Placement Predictor
          </Link>
          {user?.role === 'admin' ? (
            <Link to="/create" className="btn btn-primary">
              <PlusIcon size={15} />
              Create Event
            </Link>
          ) : !user ? (
            <Link to="/register" className="btn btn-primary">
              Get Started
            </Link>
          ) : null}
        </div>
      </section>

      <section className="stats">
        <StatCard
          label="Total events"
          value={events.length}
          tone="indigo"
          icon={<CalendarIcon size={20} />}
          active={!hasActiveFilters}
          hint="Reset"
          onClick={resetFilters}
        />
        <StatCard
          label="Showing now"
          value={filtered.length}
          tone="amber"
          icon={<SearchIcon size={20} />}
          active={openOnly}
          hint={openOnly ? 'All seats' : 'Open only'}
          onClick={() => setOpenOnly((v) => !v)}
        />
        <StatCard
          label="My RSVPs"
          value={myIds.length}
          tone="emerald"
          icon={<TicketIcon size={20} />}
          active={onlyMine}
          hint={user ? (onlyMine ? 'Show all' : 'Filter') : 'Sign in'}
          onClick={() => {
            if (!user) {
              showToast('Sign in to filter by your RSVPs', 'info');
              return;
            }
            setOnlyMine((v) => !v);
          }}
        />
      </section>

      <section className="toolbar">
        <div className="toolbar-top">
          <div className="search-box">
            <span className="search-icon">
              <SearchIcon size={16} />
            </span>
            <input
              ref={searchRef}
              type="text"
              placeholder="Search by event name or club..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search events"
            />
            {search ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <XIcon size={12} />
              </button>
            ) : (
              <span className="search-kbd" title="Press / to focus search">
                /
              </span>
            )}
          </div>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort events"
          >
            <option value="soonest">Sort: Soonest date</option>
            <option value="seats">Sort: Most seats left</option>
            <option value="title">Sort: Name (A–Z)</option>
          </select>
        </div>

        <div className="toolbar-bottom">
          <div className="chip-group" role="tablist" aria-label="Filter by category">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={c === category}
                className={`chip ${c === category ? 'active' : ''}`}
                onClick={() => setCategory(c)}
              >
                <span>{c}</span>
                <span className="chip-count">{categoryCounts[c]}</span>
              </button>
            ))}
          </div>

          <div className="toggle-group">
            <label className="switch-label">
              <input
                type="checkbox"
                className="switch-input"
                checked={openOnly}
                onChange={(e) => setOpenOnly(e.target.checked)}
              />
              <span className="switch-track" />
              Open seats only
            </label>

            {user && (
              <label className="switch-label">
                <input
                  type="checkbox"
                  className="switch-input"
                  checked={onlyMine}
                  onChange={(e) => setOnlyMine(e.target.checked)}
                />
                <span className="switch-track" />
                My RSVPs
              </label>
            )}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <SearchIcon size={24} />
          </div>
          <h3>No matching events found</h3>
          <p>
            Try adjusting your search query or clearing one of your active filters to see more campus events.
          </p>
          {hasActiveFilters && (
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Reset all filters
            </button>
          )}
        </div>
      ) : (
        <section className="grid">
          {filtered.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              isRegistered={myIds.includes(e.id)}
              onToggle={user ? toggleRegister : null}
              busy={busyId === e.id}
            />
          ))}
        </section>
      )}
    </main>
  );
}
