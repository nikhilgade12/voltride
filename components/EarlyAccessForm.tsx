'use client';
import { useState } from 'react';
import { errorText, getApi } from '@/lib/api';

const OFFICES = ['Mindspace', 'Raidurg', 'HITEC City', 'Financial District', 'Other'];
const WINDOWS = ['8:00–8:30', '8:30–9:00', '9:00–9:30', '9:30–10:30'];

export function EarlyAccessForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [society, setSociety] = useState('');
  const [office, setOffice] = useState(OFFICES[0]);
  const [slot, setSlot] = useState(WINDOWS[2]);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const digits = phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!name.trim() || !society.trim()) return setError('Please fill in your name and society.');
    if (!/^[6-9]\d{9}$/.test(digits)) return setError('Please enter a valid 10-digit mobile number.');
    if (!consent) return setError('Please tick the box so we can contact you.');
    setBusy(true);
    try {
      const api = await getApi();
      await api.submitEarlyAccess({ name: name.trim(), phone: digits, society: society.trim(), office_area: office, departure_window: slot, consent: true });
      setDone(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="join-form" role="status">
        <h3 style={{ fontSize: 22 }}>You&apos;re on the list, {name.split(' ')[0]}.</h3>
        <p className="muted">We&apos;ll message you on {phone} when your route opens. Share VoltRide with neighbours who work nearby: routes open faster when more people from your society sign up.</p>
        <a className="btn" href="/app/">Open the rider app</a>
      </div>
    );
  }

  return (
    <form className="join-form" onSubmit={submit} noValidate>
      <label className="field">Name<input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
      <label className="field">Mobile number<input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" /></label>
      <div className="two">
        <label className="field">Your society<input className="input" value={society} onChange={(e) => setSociety(e.target.value)} /></label>
        <label className="field">Office area
          <select className="input" value={office} onChange={(e) => setOffice(e.target.value)}>{OFFICES.map((o) => <option key={o}>{o}</option>)}</select>
        </label>
      </div>
      <label className="field">Usual departure time
        <select className="input" value={slot} onChange={(e) => setSlot(e.target.value)}>{WINDOWS.map((o) => <option key={o}>{o}</option>)}</select>
      </label>
      <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree to VoltRide contacting me about the service and using these details to plan routes.</label>
      {error && <p className="notice error" role="alert">{error}</p>}
      <button className="btn dark" disabled={busy} type="submit">{busy ? 'Saving…' : 'Join early access'}</button>
    </form>
  );
}
