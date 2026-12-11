import '../site.css';
import { Logo } from '@/components/Logo';
import { SiteFooter } from '@/components/SiteFooter';
import { SUPPORT_EMAIL } from '@/lib/config';

export const metadata = { title: 'Terms | VoltRide Pool' };

export default function Terms() {
  return (
    <>
      <header className="site-header"><div className="wrap"><Logo /></div></header>
      <main className="wrap legal">
        <h1>Terms of use</h1>
        <p className="muted">Draft for legal review · Last updated 11 December 2026</p>
        <p>These terms apply when you use the VoltRide Pool website and rider app, run by [COMPANY LEGAL NAME].</p>
        <h2>Passes and ride packs</h2>
        <p>Passes are bought by UPI and become active once we confirm your payment. Each booked seat uses one ride. Unused rides expire at the end of the validity shown when you buy.</p>
        <h2>Booking and boarding</h2>
        <p>Book at least 10 minutes before departure. Be at the pickup gate on time and show your boarding code; the cab may leave on schedule without you.</p>
        <h2>Cancellations and refunds</h2>
        <p>Cancel up to 15 minutes before departure and the ride returns to your pass. If we cancel a departure, the ride returns automatically.</p>
        <h2>Conduct and safety</h2>
        <p>Wear a seat belt, be respectful to other riders and the driver, and do not carry anything unsafe. We may suspend accounts that break these rules.</p>
        <h2>Contact</h2>
        <p>Questions or complaints: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
      </main>
      <SiteFooter />
    </>
  );
}
