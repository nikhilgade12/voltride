'use client';
import { useState } from 'react';
import { errorText, getApi, type Session } from '@/lib/api';
import { DEMO } from '@/lib/config';

export function Login({ onDone, title = 'Sign in to VoltRide' }: { onDone: (s: Session) => void; title?: string }) {
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const digits = phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!/^[6-9]\d{9}$/.test(digits)) return setError('Enter a valid 10-digit mobile number.');
    setBusy(true);
    try {
      await (await getApi()).sendOtp(digits);
      setStep('code');
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code.');
    setBusy(true);
    try {
      onDone(await (await getApi()).verifyOtp(digits, code));
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }

  return (
    <div className="center">
      <h1>{title}</h1>
      {step === 'phone' ? (
        <form onSubmit={send} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} noValidate>
          <p className="muted">We&apos;ll send a one-time code by SMS.</p>
          <label className="field">Mobile number
            <input className="input" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" value={phone} onChange={(e) => setPhone(e.target.value)} autoFocus />
          </label>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="btn block" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
        </form>
      ) : (
        <form onSubmit={verify} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} noValidate>
          <p className="muted">Enter the code sent to +91 {digits}.{DEMO && ' Demo code: 123456.'}</p>
          <label className="field">6-digit code
            <input className="input otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus />
          </label>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="btn block" disabled={busy}>{busy ? 'Checking…' : 'Verify and continue'}</button>
          <button type="button" className="btn ghost" onClick={() => { setStep('phone'); setCode(''); setError(''); }}>Change number</button>
        </form>
      )}
    </div>
  );
}
