'use client';
import { useEffect, useMemo, useState } from 'react';
import { errorText, getApi } from '@/lib/api';
import { BOOKING_OPEN } from '@/lib/config';
import { addDays, dayLabel, fmtTime, istDateKey, istMoment, todayKey } from '@/lib/time';
import type { Departure, Direction, Route } from '@/lib/types';

export function BookTab({ ridesLeft, onBooked, onBuy }: { ridesLeft: number; onBooked: () => void; onBuy: () => void }) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [direction, setDirection] = useState<Direction>(() => (new Date().getHours() >= 13 ? 'to_home' : 'to_office'));
  const [routeId, setRouteId] = useState<number | null>(null);
  const [deps, setDeps] = useState<Departure[] | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => { getApi().then((a) => a.listRoutes()).then(setRoutes).catch((e) => setError(errorText(e))); }, []);

  const options = routes.filter((r) => r.direction === direction);
  const route = options.find((r) => r.id === routeId) ?? options[0];

  useEffect(() => {
    if (!route) return;
    setDeps(null); setPicked(null);
    const from = new Date().toISOString();
    const to = istMoment(addDays(todayKey(), 8), '00:00').toISOString();
    getApi().then((a) => a.listDepartures(route.id, from, to)).then(setDeps).catch((e) => setError(errorText(e)));
  }, [route?.id, reload]); // eslint-disable-line react-hooks/exhaustive-deps

  const days = useMemo(() => Array.from(new Set((deps ?? []).map((d) => istDateKey(d.depart_at)))).slice(0, 5), [deps]);
  const activeDay = day && days.includes(day) ? day : days[0];
  const list = (deps ?? []).filter((d) => istDateKey(d.depart_at) === activeDay);
  const chosen = list.find((d) => d.id === picked);

  async function book() {
    if (!chosen) return;
    setBusy(true); setError('');
    try {
      await (await getApi()).bookSeat(chosen.id);
      onBooked();
    } catch (e) {
      setError(errorText(e));
      setReload((n) => n + 1);
    } finally { setBusy(false); }
  }

  return (
    <>
      <h1>Book your seat</h1>
      <div className="seg" role="group" aria-label="Direction">
        <button aria-pressed={direction === 'to_office'} onClick={() => { setDirection('to_office'); setRouteId(null); }}>To office</button>
        <button aria-pressed={direction === 'to_home'} onClick={() => { setDirection('to_home'); setRouteId(null); }}>To home</button>
      </div>

      {route && (
        <div className="card route-card">
          <div className="route-dots" aria-hidden="true"><span className="a" /><span className="l" /><span className="b" /></div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
            <div><p className="label">Pickup</p><p className="strong">{route.pickup}</p></div>
            <div style={{ borderTop: '1px solid #edf0ee', paddingTop: 8 }}>
              <label className="label" htmlFor="route-select">Drop</label>
              {options.length > 1 ? (
                <select id="route-select" className="input" style={{ height: 40, marginTop: 4 }} value={route.id} onChange={(e) => setRouteId(Number(e.target.value))}>
                  {options.map((r) => <option key={r.id} value={r.id}>{r.drop_point}</option>)}
                </select>
              ) : <p className="strong">{route.drop_point}</p>}
            </div>
          </div>
        </div>
      )}

      {days.length > 0 && (
        <div className="chips" role="group" aria-label="Day">
          {days.map((d) => <button key={d} className="chip" aria-pressed={d === activeDay} onClick={() => { setDay(d); setPicked(null); }}>{dayLabel(d)}</button>)}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h2>Departures</h2>
        {route && <p className="muted" style={{ fontSize: 12 }}>About {route.duration_min} min ride</p>}
      </div>

      {deps === null && !error && <p className="muted">Loading departures…</p>}
      {deps && list.length === 0 && <p className="muted">No departures scheduled in the next few days on this route.</p>}

      <div className="dep-list">
        {list.map((d) => {
          const left = d.seats_total - d.seats_booked;
          const closed = d.status !== 'scheduled' || new Date(d.depart_at).getTime() < Date.now() + 10 * 60000;
          const arrive = new Date(new Date(d.depart_at).getTime() + (route?.duration_min ?? 25) * 60000);
          const note = d.status === 'cancelled' ? 'Cancelled' : closed ? 'Booking closed' : left <= 0 ? 'Full' : `${left} seat${left === 1 ? '' : 's'} left`;
          return (
            <button key={d.id} className="dep" disabled={closed || left <= 0} aria-pressed={picked === d.id} onClick={() => setPicked(d.id)}>
              <span className="t">{fmtTime(d.depart_at)}</span>
              <span className="mid">
                <span style={{ display: 'block', fontSize: 14, fontWeight: 500 }}>Arrives {fmtTime(arrive)}</span>
                <span className={left <= 2 && !closed && left > 0 ? 'few' : 'muted'} style={{ display: 'block', fontSize: 12 }}>{note}</span>
              </span>
            </button>
          );
        })}
      </div>

      {error && <p className="notice error" role="alert">{error}</p>}

      <div className="sticky-cta">
        {!BOOKING_OPEN ? (
          <p className="notice info">Booking opens soon. You&apos;re signed in, so we&apos;ll message you when your route goes live.</p>
        ) : ridesLeft > 0 ? (
          <>
            <p className="muted" style={{ fontSize: 13 }}>Uses 1 ride · {ridesLeft} ride{ridesLeft === 1 ? '' : 's'} left</p>
            <button className="btn block" disabled={!chosen || busy} onClick={book}>
              {busy ? 'Booking…' : chosen ? `Book ${fmtTime(chosen.depart_at)} seat` : 'Pick a departure'}
            </button>
          </>
        ) : (
          <>
            <p className="muted" style={{ fontSize: 13 }}>You need a pass or ride pack to book.</p>
            <button className="btn block" onClick={onBuy}>Buy rides</button>
          </>
        )}
      </div>
    </>
  );
}
