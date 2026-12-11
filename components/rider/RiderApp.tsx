'use client';
import { useCallback, useEffect, useState } from 'react';
import { errorText, getApi, type Session } from '@/lib/api';
import { APP_VERSION, DEMO, SUPPORT_EMAIL, SUPPORT_PHONE } from '@/lib/config';
import type { Pass, Profile, Trip } from '@/lib/types';
import { Login } from '../Login';
import { Logo } from '../Logo';
import { IconBook, IconPass, IconTrips, IconUser } from '../Icons';
import { BookTab } from './BookTab';
import { TripsTab } from './TripsTab';
import { PassesTab } from './PassesTab';

type Tab = 'book' | 'trips' | 'passes' | 'account';

export function RiderApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tab, setTab] = useState<Tab>('book');
  const [passes, setPasses] = useState<Pass[] | null>(null);
  const [trips, setTrips] = useState<Trip[] | null>(null);
  const [flash, setFlash] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let off = () => {};
    getApi().then(async (api) => {
      setSession(await api.getSession());
      off = api.onAuthChange((s) => setSession(s));
    }).catch((e) => { setError(errorText(e)); setSession(null); });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => off();
  }, []);

  const refresh = useCallback(async () => {
    try {
      const api = await getApi();
      const [p, ps, ts] = await Promise.all([api.getProfile(), api.myPasses(), api.myTrips()]);
      setProfile(p); setPasses(ps); setTrips(ts);
    } catch (e) { setError(errorText(e)); }
  }, []);

  useEffect(() => { if (session) refresh(); else { setProfile(null); setPasses(null); setTrips(null); } }, [session, refresh]);

  const ridesLeft = (passes ?? []).filter((p) => p.status === 'active').reduce((n, p) => n + p.rides_left, 0);
  const go = (t: Tab) => { setTab(t); setFlash(''); window.scrollTo(0, 0); };

  let body: React.ReactNode;
  if (session === undefined) body = <p className="muted">Loading…</p>;
  else if (!session) body = <Login onDone={(s) => setSession(s)} />;
  else if (!profile) body = error ? <p className="notice error">{error}</p> : <p className="muted">Loading your account…</p>;
  else if (!profile.full_name || !profile.consent_at) body = <Onboarding onSaved={setProfile} />;
  else if (tab === 'book') body = <BookTab ridesLeft={ridesLeft} onBuy={() => go('passes')} onBooked={async () => { await refresh(); go('trips'); setFlash('Seat booked. Show the boarding code to your driver.'); }} />;
  else if (tab === 'trips') body = <TripsTab trips={trips} flash={flash} onChanged={refresh} onBook={() => go('book')} />;
  else if (tab === 'passes') body = <PassesTab passes={passes} onChanged={refresh} />;
  else body = <Account profile={profile} onSignOut={async () => { await (await getApi()).signOut(); setSession(null); go('book'); }} />;

  const showTabs = !!session && !!profile?.full_name && !!profile?.consent_at;

  return (
    <div className="rider">
      {DEMO && <div className="demo-bar">Demo mode: data stays in this browser. Sign-in code is 123456. <a href="/admin/">Open admin</a> to approve passes.</div>}
      <header className="rider-top">
        <Logo href="/" />
        {showTabs && <span className="badge green">{ridesLeft} ride{ridesLeft === 1 ? '' : 's'}</span>}
      </header>
      <main className="rider-main">{body}</main>
      {showTabs && (
        <nav className="tabbar" aria-label="App">
          <div className="tabbar-inner">
            <button aria-current={tab === 'book' ? 'page' : undefined} onClick={() => go('book')}><IconBook />Book</button>
            <button aria-current={tab === 'trips' ? 'page' : undefined} onClick={() => go('trips')}><IconTrips />Trips</button>
            <button aria-current={tab === 'passes' ? 'page' : undefined} onClick={() => go('passes')}><IconPass />Passes</button>
            <button aria-current={tab === 'account' ? 'page' : undefined} onClick={() => go('account')}><IconUser />Account</button>
          </div>
        </nav>
      )}
    </div>
  );
}

function Onboarding({ onSaved }: { onSaved: (p: Profile) => void }) {
  const [name, setName] = useState('');
  const [society, setSociety] = useState('');
  const [flat, setFlat] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !society.trim()) return setError('Please enter your name and society.');
    if (!consent) return setError('Please tick the box to continue.');
    setBusy(true); setError('');
    try { onSaved(await (await getApi()).saveProfile(name, society, flat)); } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }

  return (
    <form className="center" onSubmit={save} noValidate>
      <h1>Welcome to VoltRide</h1>
      <p className="muted">A few details so your driver knows where to find you.</p>
      <label className="field">Your name<input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
      <label className="field">Society<input className="input" value={society} onChange={(e) => setSociety(e.target.value)} placeholder="e.g. Indis Viva City" /></label>
      <label className="field">Flat or tower (optional)<input className="input" value={flat} onChange={(e) => setFlat(e.target.value)} /></label>
      <label className="check" style={{ fontSize: 13 }}><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree to the <a href="/terms/">terms</a> and to VoltRide using my details to run my rides, as in the <a href="/privacy/">privacy policy</a>.</label>
      {error && <p className="notice error" role="alert">{error}</p>}
      <button className="btn block" disabled={busy}>{busy ? 'Saving…' : 'Continue'}</button>
    </form>
  );
}

function Account({ profile, onSignOut }: { profile: Profile; onSignOut: () => void }) {
  return (
    <>
      <h1>Account</h1>
      <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <p className="strong">{profile.full_name}</p>
        <p className="muted">+{profile.phone}</p>
        <p className="muted">{profile.society}{profile.flat ? ` · ${profile.flat}` : ''}</p>
      </div>
      <h2>Help</h2>
      <div className="actions">
        {SUPPORT_PHONE && <a className="btn secondary small" href={`tel:${SUPPORT_PHONE}`}>Call support</a>}
        <a className="btn secondary small" href={`mailto:${SUPPORT_EMAIL}`}>Email us</a>
      </div>
      <p className="muted" style={{ fontSize: 14 }}>To change your name or society, or to delete your account, email {SUPPORT_EMAIL}.</p>
      <p style={{ fontSize: 14 }}><a href="/terms/">Terms</a> · <a href="/privacy/">Privacy policy</a></p>
      <button className="btn secondary" onClick={onSignOut}>Sign out</button>
      {DEMO && <button className="btn ghost" onClick={async () => { (await import('@/lib/demoApi')).resetDemo(); location.reload(); }}>Reset demo data</button>}
      <p className="muted" style={{ fontSize: 12 }}>{APP_VERSION}</p>
    </>
  );
}
