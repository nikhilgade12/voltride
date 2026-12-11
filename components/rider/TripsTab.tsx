'use client';
import { useState } from 'react';
import { errorText, getApi } from '@/lib/api';
import { SUPPORT_PHONE } from '@/lib/config';
import { fmtDay, fmtTime, minutesUntil } from '@/lib/time';
import type { Trip } from '@/lib/types';
import { IconAlert, IconPhone, IconShare } from '../Icons';

const STATUS: Record<Trip['status'], [string, string]> = {
  booked: ['Booked', 'green'],
  boarded: ['Boarded', 'green'],
  cancelled: ['Cancelled', ''],
  no_show: ['Missed', 'amber'],
  refunded: ['Cancelled by us · ride returned', 'red'],
};

export function TripsTab({ trips, flash, onChanged, onBook }: { trips: Trip[] | null; flash: string; onChanged: () => void; onBook: () => void }) {
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  if (!trips) return <p className="muted">Loading your trips…</p>;

  const upcoming = trips.filter((t) => ['booked', 'boarded'].includes(t.status) && minutesUntil(t.departure.depart_at) > -120)
    .sort((a, b) => a.departure.depart_at.localeCompare(b.departure.depart_at));
  const past = trips.filter((t) => !upcoming.includes(t));

  async function cancel(t: Trip) {
    if (!confirmCancel(t)) return;
    setBusyId(t.id); setError('');
    try { await (await getApi()).cancelBooking(t.id); onChanged(); } catch (e) { setError(errorText(e)); } finally { setBusyId(null); }
  }

  async function share(t: Trip) {
    const text = `I'm riding VoltRide: ${fmtDay(t.departure.depart_at)} ${fmtTime(t.departure.depart_at)}, ${t.route.pickup} to ${t.route.drop_point}${t.departure.vehicle ? `, cab ${t.departure.vehicle}` : ''}.`;
    try {
      if (navigator.share) await navigator.share({ title: 'My VoltRide trip', text });
      else { await navigator.clipboard.writeText(text); alertCopied(); }
    } catch { /* closed the share sheet */ }
  }

  return (
    <>
      <h1>Your trips</h1>
      {flash && <p className="notice ok" role="status">{flash}</p>}
      {error && <p className="notice error" role="alert">{error}</p>}

      {upcoming.length === 0 && (
        <div className="card trip">
          <p className="strong">No upcoming trips</p>
          <p className="muted">Book a seat and your boarding code will appear here.</p>
          <button className="btn" onClick={onBook}>Book a seat</button>
        </div>
      )}

      {upcoming.map((t) => {
        const mins = minutesUntil(t.departure.depart_at);
        const canCancel = t.status === 'booked' && mins > 15;
        const [label, tone] = STATUS[t.status];
        return (
          <article key={t.id} className="card trip">
            <div className="trip-head">
              <div>
                <p className="label">{fmtDay(t.departure.depart_at)}{mins > 0 && mins < 180 ? ` · in ${mins} min` : ''}</p>
                <p style={{ fontSize: 24, fontWeight: 700 }}>{fmtTime(t.departure.depart_at)}</p>
                <span className={`badge ${tone}`}>{label}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p className="label">Boarding code</p>
                <p className="otp">{t.boarding_otp}</p>
              </div>
            </div>
            <div>
              <p className="strong">{t.route.pickup}</p>
              <p className="muted" style={{ fontSize: 14 }}>to {t.route.drop_point} · about {t.route.duration_min} min</p>
            </div>
            {(t.departure.vehicle || t.departure.driver_name) && (
              <p style={{ fontSize: 14 }}>Cab {t.departure.vehicle ?? 'to be assigned'}{t.departure.driver_name ? ` · Driver ${t.departure.driver_name}` : ''}</p>
            )}
            <div className="actions">
              <button className="btn secondary small" onClick={() => share(t)}><IconShare />Share trip</button>
              {SUPPORT_PHONE && <a className="btn secondary small" href={`tel:${SUPPORT_PHONE}`}><IconPhone />Call support</a>}
              <a className="btn danger small" href="tel:112"><IconAlert />SOS 112</a>
            </div>
            {canCancel ? (
              <button className="btn ghost" disabled={busyId === t.id} onClick={() => cancel(t)}>
                {busyId === t.id ? 'Cancelling…' : 'Cancel seat (free until 15 min before)'}
              </button>
            ) : t.status === 'booked' ? <p className="muted" style={{ fontSize: 13 }}>Free cancellation has closed for this trip.</p> : null}
          </article>
        );
      })}

      {past.length > 0 && (
        <section>
          <h2 style={{ marginTop: 8 }}>History</h2>
          {past.map((t) => (
            <div key={t.id} className="list-row">
              <span>{fmtDay(t.departure.depart_at)} · {fmtTime(t.departure.depart_at)} · to {t.route.drop_point}</span>
              <span className="muted">{STATUS[t.status][0]}</span>
            </div>
          ))}
        </section>
      )}
    </>
  );
}

function confirmCancel(t: Trip) {
  return window.confirm(`Cancel your ${fmtTime(t.departure.depart_at)} seat? The ride goes back to your pass.`);
}
function alertCopied() {
  window.alert('Trip details copied. Paste them in WhatsApp to share.');
}
