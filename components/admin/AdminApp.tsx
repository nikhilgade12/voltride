'use client';
import { useCallback, useEffect, useState } from 'react';
import { errorText, getApi, type Session } from '@/lib/api';
import { DEMO } from '@/lib/config';
import { addDays, fmtDay, fmtTime, istMoment, todayKey } from '@/lib/time';
import type { AdminBooking, AdminPass, Departure, EarlyAccess, Route } from '@/lib/types';
import { Login } from '../Login';
import { Logo } from '../Logo';

type Tab = 'departures' | 'passes' | 'schedule' | 'signups';
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function AdminApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>('departures');
  const [routes, setRoutes] = useState<Route[]>([]);

  useEffect(() => { getApi().then((a) => a.getSession()).then(setSession); }, []);
  useEffect(() => {
    if (!session) { setAdmin(null); return; }
    getApi().then(async (a) => { setAdmin(await a.isAdmin()); setRoutes(await a.listRoutes()); });
  }, [session]);

  let body: React.ReactNode;
  if (session === undefined) body = <p className="muted">Loading…</p>;
  else if (!session) body = <Login title="Admin sign in" onDone={setSession} />;
  else if (admin === null) body = <p className="muted">Checking access…</p>;
  else if (!admin) body = <p className="notice error">This number is not an admin. Add it in Supabase (see HOW-TO-DEPLOY.md, step 4).</p>;
  else if (tab === 'departures') body = <Departures routes={routes} />;
  else if (tab === 'passes') body = <Passes />;
  else if (tab === 'schedule') body = <Schedule routes={routes} />;
  else body = <Signups />;

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', padding: '0 20px 48px' }}>
      {DEMO && <div className="demo-bar" style={{ margin: '0 -20px' }}>Demo admin: any signed-in demo user can approve here. <a href="/app/">Back to rider app</a></div>}
      <header style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', padding: '16px 0' }}>
        <Logo href="/" />
        {admin && (
          <nav className="seg" aria-label="Admin" style={{ flex: '1 1 420px', maxWidth: 560 }}>
            {(['departures', 'passes', 'schedule', 'signups'] as Tab[]).map((t) => (
              <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
                {{ departures: 'Departures', passes: 'Pass approvals', schedule: 'Add departures', signups: 'Sign-ups' }[t]}
              </button>
            ))}
          </nav>
        )}
      </header>
      <main style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>{body}</main>
    </div>
  );
}

function Departures({ routes }: { routes: Route[] }) {
  const [day, setDay] = useState(todayKey());
  const [deps, setDeps] = useState<Departure[] | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [manifest, setManifest] = useState<AdminBooking[] | null>(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    setDeps(null);
    const a = await getApi();
    setDeps(await a.adminDepartures(istMoment(day, '00:00').toISOString(), istMoment(addDays(day, 1), '00:00').toISOString()));
  }, [day]);
  useEffect(() => { load().catch((e) => setMsg(errorText(e))); }, [load]);

  async function show(id: number) {
    if (open === id) { setOpen(null); return; }
    setOpen(id); setManifest(null);
    setManifest(await (await getApi()).adminManifest(id));
  }
  async function cancel(d: Departure) {
    if (!window.confirm(`Cancel the ${fmtTime(d.depart_at)} departure? Booked riders get their ride back.`)) return;
    try { const n = await (await getApi()).adminCancelDeparture(d.id); setMsg(`Cancelled. ${n} rider${n === 1 ? '' : 's'} got their ride back. Message them now.`); load(); } catch (e) { setMsg(errorText(e)); }
  }
  async function mark(b: AdminBooking, status: 'boarded' | 'no_show' | 'booked') {
    try { await (await getApi()).adminSetBookingStatus(b.id, status); setManifest(await (await getApi()).adminManifest(b.departure_id)); } catch (e) { setMsg(errorText(e)); }
  }
  const routeName = (id: number) => routes.find((r) => r.id === id)?.name ?? `Route ${id}`;

  return (
    <>
      <div style={{ display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap' }}>
        <label className="field">Day<input className="input" type="date" value={day} onChange={(e) => setDay(e.target.value)} /></label>
        <button className="btn secondary" onClick={() => setDay(todayKey())}>Today</button>
        <button className="btn secondary" onClick={() => setDay(addDays(todayKey(), 1))}>Tomorrow</button>
      </div>
      {msg && <p className="notice info">{msg}</p>}
      {deps === null ? <p className="muted">Loading…</p> : deps.length === 0 ? <p className="muted">No departures on {fmtDay(`${day}T12:00:00+05:30`)}.</p> : deps.map((d) => (
        <div key={d.id} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <strong style={{ width: 80, fontSize: 18 }}>{fmtTime(d.depart_at)}</strong>
            <span style={{ flex: '1 1 220px' }}>{routeName(d.route_id)}</span>
            <span className={`badge ${d.status === 'cancelled' ? 'red' : d.seats_booked >= d.seats_total ? 'amber' : 'green'}`}>{d.status === 'cancelled' ? 'Cancelled' : `${d.seats_booked}/${d.seats_total} booked`}</span>
            <button className="btn secondary small" onClick={() => show(d.id)}>{open === d.id ? 'Hide riders' : 'Riders'}</button>
            {d.status === 'scheduled' && <button className="btn ghost small" onClick={() => cancel(d)}>Cancel</button>}
          </div>
          {open === d.id && (manifest === null ? <p className="muted">Loading riders…</p> : manifest.length === 0 ? <p className="muted">No bookings yet.</p> : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead><tr style={{ textAlign: 'left' }}><th>Rider</th><th>Phone</th><th>Society</th><th>Code</th><th>Status</th><th /></tr></thead>
                <tbody>{manifest.map((b) => (
                  <tr key={b.id} style={{ borderTop: '1px solid var(--line)' }}>
                    <td style={{ padding: '8px 4px' }}>{b.profile?.full_name ?? '—'}</td>
                    <td>{b.profile?.phone ? <a href={`tel:+${b.profile.phone}`}>+{b.profile.phone}</a> : '—'}</td>
                    <td>{b.profile?.society}{b.profile?.flat ? ` · ${b.profile.flat}` : ''}</td>
                    <td><strong>{b.boarding_otp}</strong></td>
                    <td>{b.status}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {['booked', 'boarded', 'no_show'].includes(b.status) && <>
                        <button className="btn ghost small" onClick={() => mark(b, 'boarded')}>Boarded</button>
                        <button className="btn ghost small" onClick={() => mark(b, 'no_show')}>No-show</button>
                      </>}
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

function Passes() {
  const [rows, setRows] = useState<AdminPass[] | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => setRows(await (await getApi()).adminPendingPasses()), []);
  useEffect(() => { load().catch((e) => setMsg(errorText(e))); }, [load]);

  async function decide(p: AdminPass, approve: boolean) {
    if (!approve && !window.confirm('Reject this request? The rider will see "Not approved".')) return;
    try { await (await getApi()).adminDecidePass(p.id, approve); setMsg(approve ? `Approved ${inr(p.amount_inr)} for ${p.profile?.full_name ?? 'rider'}.` : 'Rejected.'); load(); } catch (e) { setMsg(errorText(e)); }
  }

  return (
    <>
      <p className="muted">Approve only after the amount and UTR show up in your bank or UPI app.</p>
      {msg && <p className="notice ok">{msg}</p>}
      {rows === null ? <p className="muted">Loading…</p> : rows.length === 0 ? <p className="muted">No payments waiting.</p> : rows.map((p) => (
        <div key={p.id} className="card" style={{ padding: 14, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <div style={{ flex: '1 1 260px' }}>
            <p className="strong">{p.profile?.full_name ?? '—'} · +{p.profile?.phone}</p>
            <p className="muted" style={{ fontSize: 14 }}>{p.product_code} · {inr(p.amount_inr)} · UTR <strong>{p.utr}</strong> · {fmtDay(p.created_at)} {fmtTime(p.created_at)}</p>
          </div>
          <button className="btn small" onClick={() => decide(p, true)}>Approve</button>
          <button className="btn secondary small" onClick={() => decide(p, false)}>Reject</button>
        </div>
      ))}
    </>
  );
}

function Schedule({ routes }: { routes: Route[] }) {
  const [routeId, setRouteId] = useState<number | ''>('');
  const [from, setFrom] = useState(addDays(todayKey(), 1));
  const [days, setDays] = useState(5);
  const [times, setTimes] = useState('08:00, 08:30, 09:00, 09:30, 10:00');
  const [seats, setSeats] = useState(6);
  const [skipWeekend, setSkipWeekend] = useState(true);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const list = times.split(/[\s,]+/).filter(Boolean);
    if (!routeId) return setMsg('Pick a route.');
    if (!list.every((t) => /^\d{1,2}:\d{2}$/.test(t))) return setMsg('Times should look like 08:00, 08:30.');
    setBusy(true); setMsg('');
    try {
      const a = await getApi();
      let n = 0;
      for (let i = 0; i < days; i++) {
        const d = addDays(from, i);
        const dow = new Date(`${d}T12:00:00+05:30`).getUTCDay();
        if (skipWeekend && (dow === 0 || dow === 6)) continue;
        n += await a.adminCreateDepartures(Number(routeId), d, list.map((t) => t.padStart(5, '0')), seats);
      }
      setMsg(`Added ${n} departure${n === 1 ? '' : 's'}. Existing ones were left as they were.`);
    } catch (err) { setMsg(errorText(err)); } finally { setBusy(false); }
  }

  return (
    <form className="card" onSubmit={create} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 560 }}>
      <label className="field">Route
        <select className="input" value={routeId} onChange={(e) => setRouteId(e.target.value ? Number(e.target.value) : '')}>
          <option value="">Choose…</option>
          {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </label>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <label className="field" style={{ flex: '1 1 160px' }}>Starting<input className="input" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="field" style={{ flex: '1 1 100px' }}>Days<input className="input" type="number" min={1} max={31} value={days} onChange={(e) => setDays(Number(e.target.value))} /></label>
        <label className="field" style={{ flex: '1 1 100px' }}>Seats<input className="input" type="number" min={1} max={6} value={seats} onChange={(e) => setSeats(Number(e.target.value))} /></label>
      </div>
      <label className="field">Times (India time)<input className="input" value={times} onChange={(e) => setTimes(e.target.value)} /></label>
      <label className="check"><input type="checkbox" checked={skipWeekend} onChange={(e) => setSkipWeekend(e.target.checked)} /> Skip Saturdays and Sundays</label>
      {msg && <p className="notice info">{msg}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Adding…' : 'Add departures'}</button>
    </form>
  );
}

function Signups() {
  const [rows, setRows] = useState<EarlyAccess[] | null>(null);
  useEffect(() => { getApi().then((a) => a.adminEarlyAccess()).then(setRows); }, []);

  function download() {
    if (!rows) return;
    const head = ['name', 'phone', 'society', 'office_area', 'departure_window', 'created_at'];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [head.join(','), ...rows.map((r) => head.map((h) => esc(r[h as keyof EarlyAccess])).join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'voltride-early-access.csv'; a.click(); URL.revokeObjectURL(url);
  }

  const bySociety = Object.entries((rows ?? []).reduce<Record<string, number>>((m, r) => { m[r.society] = (m[r.society] ?? 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <p className="strong">{rows ? `${rows.length} early-access sign-up${rows.length === 1 ? '' : 's'}` : 'Loading…'}</p>
        <button className="btn secondary small" onClick={download} disabled={!rows?.length}>Download CSV</button>
      </div>
      {bySociety.length > 0 && <p className="muted" style={{ fontSize: 14 }}>By society: {bySociety.map(([s, n]) => `${s} (${n})`).join(' · ')}</p>}
      {rows?.map((r, i) => (
        <div key={i} className="list-row">
          <span>{r.name} · {r.phone} · {r.society}</span>
          <span className="muted">{r.office_area} · {r.departure_window}</span>
        </div>
      ))}
    </>
  );
}
