import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from './api';
import type { Gathering, Rsvp, RsvpStatus } from './types';
import './App.css';

function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

function toLocalInputValue(date = new Date(Date.now() + 86400000 * 3)): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function App() {
  const [gatherings, setGatherings] = useState<Gathering[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [title, setTitle] = useState('');
  const [hostName, setHostName] = useState('');
  const [location, setLocation] = useState('');
  const [startsAt, setStartsAt] = useState(toLocalInputValue());
  const [notes, setNotes] = useState('');

  const [guestName, setGuestName] = useState('');
  const [status, setStatus] = useState<RsvpStatus>('going');
  const [message, setMessage] = useState('');

  const selected = useMemo(
    () => gatherings.find((g) => g.id === selectedId) ?? null,
    [gatherings, selectedId],
  );

  async function refreshList(preferId?: string) {
    const list = await api.listGatherings();
    setGatherings(list);
    const nextId =
      preferId && list.some((g) => g.id === preferId)
        ? preferId
        : (list[0]?.id ?? null);
    setSelectedId(nextId);
    return nextId;
  }

  async function refreshRsvps(id: string | null) {
    if (!id) {
      setRsvps([]);
      return;
    }
    setRsvps(await api.listRsvps(id));
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const id = await refreshList();
        if (!cancelled) {
          await refreshRsvps(id);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedId) {
      return;
    }
    void refreshRsvps(selectedId).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'Failed to load RSVPs');
    });
  }, [selectedId]);

  async function onCreateGathering(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const created = await api.createGathering({
        title,
        hostName,
        location,
        startsAt: new Date(startsAt).toISOString(),
        notes,
      });
      setTitle('');
      setHostName('');
      setLocation('');
      setNotes('');
      setStartsAt(toLocalInputValue());
      await refreshList(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create gathering');
    } finally {
      setBusy(false);
    }
  }

  async function onAddRsvp(event: FormEvent) {
    event.preventDefault();
    if (!selectedId) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.addRsvp(selectedId, { guestName, status, message });
      setGuestName('');
      setMessage('');
      setStatus('going');
      await refreshList(selectedId);
      await refreshRsvps(selectedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save RSVP');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="atmosphere" aria-hidden="true" />

      <header className="hero">
        <p className="brand">Gatherly</p>
        <h1>Plan the night. Know who’s coming.</h1>
        <p className="lede">
          Create small gatherings, share the details, and collect RSVPs in one place.
        </p>
        <a className="cta" href="#compose">
          Host a gathering
        </a>
      </header>

      <main className="shell">
        {error ? <p className="banner error">{error}</p> : null}
        {loading ? <p className="banner">Loading gatherings…</p> : null}

        <section className="compose" id="compose">
          <h2>New gathering</h2>
          <p className="section-copy">Set the place and time. Guests can RSVP next.</p>
          <form className="form" onSubmit={onCreateGathering}>
            <label>
              Title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Rooftop supper"
                required
                maxLength={120}
              />
            </label>
            <div className="row">
              <label>
                Host
                <input
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  placeholder="Maya"
                  required
                  maxLength={80}
                />
              </label>
              <label>
                Starts
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  required
                />
              </label>
            </div>
            <label>
              Location
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Cedar & Vine rooftop"
                required
                maxLength={200}
              />
            </label>
            <label>
              Notes
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Bring a bottle or a side."
                rows={3}
                maxLength={1000}
              />
            </label>
            <button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Create gathering'}
            </button>
          </form>
        </section>

        <section className="board">
          <div className="board-heading">
            <h2>Upcoming</h2>
            <p className="section-copy">Pick a gathering to see RSVPs.</p>
          </div>

          <div className="layout">
            <ul className="gathering-list">
              {gatherings.map((gathering) => {
                const active = gathering.id === selectedId;
                return (
                  <li key={gathering.id}>
                    <button
                      type="button"
                      className={`gathering-item${active ? ' active' : ''}`}
                      onClick={() => setSelectedId(gathering.id)}
                    >
                      <span className="item-title">{gathering.title}</span>
                      <span className="item-meta">
                        {formatWhen(gathering.startsAt)} · {gathering.location}
                      </span>
                      <span className="counts">
                        <span>{gathering.rsvpCounts.going} going</span>
                        <span>{gathering.rsvpCounts.maybe} maybe</span>
                        <span>{gathering.rsvpCounts.declined} declined</span>
                      </span>
                    </button>
                  </li>
                );
              })}
              {!loading && gatherings.length === 0 ? (
                <li className="empty">No gatherings yet.</li>
              ) : null}
            </ul>

            <div className="detail">
              {selected ? (
                <>
                  <div className="detail-header">
                    <h3>{selected.title}</h3>
                    <p>
                      Hosted by <strong>{selected.hostName}</strong> ·{' '}
                      {formatWhen(selected.startsAt)}
                    </p>
                    <p className="location">{selected.location}</p>
                    {selected.notes ? <p className="notes">{selected.notes}</p> : null}
                  </div>

                  <form className="form compact" onSubmit={onAddRsvp}>
                    <h4>Add RSVP</h4>
                    <div className="row">
                      <label>
                        Guest
                        <input
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="Jordan"
                          required
                          maxLength={80}
                        />
                      </label>
                      <label>
                        Status
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value as RsvpStatus)}
                        >
                          <option value="going">Going</option>
                          <option value="maybe">Maybe</option>
                          <option value="declined">Declined</option>
                        </select>
                      </label>
                    </div>
                    <label>
                      Message
                      <input
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="I’ll bring focaccia."
                        maxLength={400}
                      />
                    </label>
                    <button type="submit" disabled={busy}>
                      Save RSVP
                    </button>
                  </form>

                  <ul className="rsvp-list">
                    {rsvps.map((rsvp) => (
                      <li key={rsvp.id} className={`rsvp ${rsvp.status}`}>
                        <div>
                          <strong>{rsvp.guestName}</strong>
                          <span className="status">{rsvp.status}</span>
                        </div>
                        {rsvp.message ? <p>{rsvp.message}</p> : null}
                      </li>
                    ))}
                    {rsvps.length === 0 ? (
                      <li className="empty">No RSVPs yet.</li>
                    ) : null}
                  </ul>
                </>
              ) : (
                <p className="empty">Select a gathering to manage RSVPs.</p>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
