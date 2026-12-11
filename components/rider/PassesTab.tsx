'use client';
import { useEffect, useState } from 'react';
import { errorText, getApi } from '@/lib/api';
import { BOOKING_OPEN, UPI_ID, UPI_NAME } from '@/lib/config';
import { fmtDay } from '@/lib/time';
import type { Pass, Product } from '@/lib/types';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const NAMES: Record<string, string> = { single: 'Single seat', pack10: '10-ride pack', monthly: 'Monthly pass' };

export function PassesTab({ passes, onChanged }: { passes: Pass[] | null; onChanged: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => { getApi().then((a) => a.listProducts()).then(setProducts).catch((e) => setError(errorText(e))); }, []);

  if (!passes) return <p className="muted">Loading your passes…</p>;

  const active = passes.filter((p) => p.status === 'active' && p.rides_left > 0);
  const pending = passes.filter((p) => p.status === 'pending');
  const ridesLeft = active.reduce((n, p) => n + p.rides_left, 0);
  const main = active[0];
  const product = products.find((p) => p.code === picked);
  const name = (code: string) => products.find((p) => p.code === code)?.name ?? NAMES[code] ?? code;
  const upiLink = product
    ? `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_NAME)}&am=${product.price_inr}&cu=INR&tn=${encodeURIComponent(`VoltRide ${product.name}`)}`
    : '';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    const clean = utr.replace(/\s/g, '');
    if (!/^\d{12}$/.test(clean)) return setError('The UPI reference (UTR) is the 12-digit number on your payment receipt.');
    setBusy(true); setError('');
    try {
      await (await getApi()).requestPass(product.code, clean);
      setSent(`Thanks! We're checking your ${inr(product.price_inr)} payment. Your ${product.name.toLowerCase()} will be active shortly, usually within a few hours.`);
      setPicked(null); setUtr('');
      onChanged();
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(UPI_ID); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  }

  return (
    <>
      <h1>Passes &amp; rides</h1>

      <div className="pass-hero">
        <p style={{ fontSize: 13, color: '#cfebdf' }}>{main ? `${name(main.product_code)} · Active` : 'No active pass'}</p>
        <p className="big">{ridesLeft} <span style={{ fontSize: 16, fontWeight: 500 }}>ride{ridesLeft === 1 ? '' : 's'} left</span></p>
        {main && (
          <>
            <div className="bar" role="img" aria-label={`${main.rides_left} of ${main.rides_total} rides left`}><span style={{ width: `${(main.rides_left / main.rides_total) * 100}%` }} /></div>
            <p style={{ fontSize: 13, color: '#e6f4ee' }}>Valid until {main.valid_until ? fmtDay(`${main.valid_until}T12:00:00+05:30`) : '—'}</p>
          </>
        )}
      </div>

      {sent && <p className="notice ok" role="status">{sent}</p>}
      {pending.map((p) => (
        <p key={p.id} className="notice info">{name(p.product_code)} · {inr(p.amount_inr)} · UTR {p.utr}: payment being checked.</p>
      ))}

      <h2>Buy rides</h2>
      {products.length === 0 && !error && <p className="muted">Loading prices…</p>}
      {!BOOKING_OPEN && <p className="notice info">Passes go on sale when booking opens. We&apos;ll message you.</p>}
      <div className="dep-list">
        {products.map((p) => (
          <button key={p.code} className="product" aria-pressed={picked === p.code} disabled={!BOOKING_OPEN} onClick={() => { setPicked(p.code); setError(''); setSent(''); }}>
            <span style={{ flex: 1 }}>
              <span className="strong" style={{ display: 'block' }}>{p.name}</span>
              <span className="muted" style={{ display: 'block', fontSize: 12 }}>
                {p.rides === 1 ? 'One seat, any departure' : `${p.rides} rides · about ${inr(Math.round(p.price_inr / p.rides))} a ride`} · valid {p.valid_days} days
              </span>
            </span>
            <span style={{ fontSize: 16, fontWeight: 700 }}>{inr(p.price_inr)}</span>
          </button>
        ))}
      </div>

      {product && (
        <form className="card pay-box" onSubmit={submit} noValidate>
          <p className="strong">Pay {inr(product.price_inr)} by UPI</p>
          <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Pay {inr(product.price_inr)} to the UPI ID below, or tap the button on your phone.</li>
            <li>Copy the 12-digit UPI reference (UTR) from the payment receipt.</li>
            <li>Paste it here. We activate your rides once the payment shows up.</li>
          </ol>
          <div className="upi-id"><span>{UPI_ID}</span><button type="button" className="btn secondary small" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button></div>
          <a className="btn" href={upiLink}>Pay with a UPI app</a>
          <label className="field">UPI reference (UTR)
            <input className="input" inputMode="numeric" maxLength={14} placeholder="12 digits" value={utr} onChange={(e) => setUtr(e.target.value.replace(/[^\d\s]/g, ''))} />
          </label>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="btn dark" disabled={busy}>{busy ? 'Sending…' : 'I have paid · submit UTR'}</button>
        </form>
      )}
      {!product && error && <p className="notice error" role="alert">{error}</p>}

      {passes.length > 0 && (
        <section>
          <h2 style={{ marginTop: 8 }}>Purchases</h2>
          {passes.map((p) => (
            <div key={p.id} className="list-row">
              <span>{name(p.product_code)} · {inr(p.amount_inr)}</span>
              <span className="muted">{p.status === 'active' ? `${p.rides_left}/${p.rides_total} left` : p.status === 'pending' ? 'Checking payment' : 'Not approved'}</span>
            </div>
          ))}
          <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>Prices include GST. If a payment can&apos;t be matched, we&apos;ll contact you.</p>
        </section>
      )}
    </>
  );
}
