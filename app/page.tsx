import './site.css';
import { Logo } from '@/components/Logo';
import { EarlyAccessForm } from '@/components/EarlyAccessForm';
import { SiteFooter } from '@/components/SiteFooter';
import { SUPPORT_EMAIL } from '@/lib/config';

export default function Home() {
  return (
    <>
      <header className="site-header">
        <div className="wrap">
          <Logo href="#top" />
          <nav className="site-nav" aria-label="Main">
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#societies">For societies</a>
            <a href="/app/">Sign in</a>
            <a href="#join" className="btn">Join early access</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="wrap hero">
          <div className="hero-text">
            <p className="eyebrow">Pooled electric cabs · Kondapur to HITEC City</p>
            <h1>Your seat to HITEC City, booked before you leave home.</h1>
            <p className="lead">Book a seat in a 7-seat AC electric cab from your society gate to Mindspace, Raidurg and HITEC City. Fixed departures, live tracking, from ₹99 a seat.</p>
            <div className="row">
              <a className="btn" href="#join">Join the founding riders</a>
              <a className="btn secondary" href="#how">See how it works</a>
            </div>
            <p className="muted" style={{ fontSize: 14 }}>Launching soon for selected Kondapur societies. No payment to join the list.</p>
          </div>
          <div className="hero-card-wrap" aria-hidden="true">
            <div className="card hero-card">
              <p className="muted" style={{ fontSize: 13 }}>Next departure</p>
              <p style={{ fontSize: 34, fontWeight: 800 }}>9:00</p>
              <p style={{ fontWeight: 600 }}>Gate 2 → Mindspace · 25 min</p>
              <div className="seat-bar"><span className="on" /><span className="on" /><span className="on" /><span className="on" /><span /><span /></div>
              <p style={{ fontSize: 13, color: 'var(--amber)' }}>2 seats left</p>
              <div className="btn">Book seat · ₹99</div>
            </div>
          </div>
        </section>

        <div className="band" id="how">
          <section className="wrap section">
            <h2>How it works</h2>
            <div className="grid">
              <div className="card step"><p className="num">1</p><h3>Pick a departure</h3><p>Choose your pickup gate, office drop and a fixed time. See seats left before you book.</p></div>
              <div className="card step"><p className="num">2</p><h3>Use a pass or ride pack</h3><p>Pay by UPI once, then book seats in seconds. Ride packs for hybrid weeks, monthly passes for daily riders.</p></div>
              <div className="card step"><p className="num">3</p><h3>Board at your gate</h3><p>Show your 4-digit boarding code to the driver and ride with up to 5 neighbours.</p></div>
            </div>
          </section>
        </div>

        <section className="wrap section split">
          <div>
            <h2 style={{ marginBottom: 12 }}>Safe by design</h2>
            <p className="lead" style={{ fontSize: 17 }}>Every ride is tracked from your gate to your office.</p>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            <div className="card feature"><h3>Verified drivers</h3><p>Salaried, police-verified and trained on your route.</p></div>
            <div className="card feature"><h3>Share your trip</h3><p>Send your ride details to family in one tap.</p></div>
            <div className="card feature"><h3>Boarding codes</h3><p>Only riders with a booked seat get in.</p></div>
            <div className="card feature"><h3>Help on every ride</h3><p>Call our team or emergency services from the app.</p></div>
          </div>
        </section>

        <div className="band" id="pricing">
          <section className="wrap section">
            <div>
              <h2 style={{ marginBottom: 8 }}>Simple pricing</h2>
              <p className="lead" style={{ fontSize: 17 }}>Launch prices, including GST. Founding riders get a discount on their first month.</p>
            </div>
            <div className="grid">
              <div className="card price"><h3>Single seat</h3><p className="amount">₹99</p><p className="muted">One way, any departure. Valid 30 days.</p></div>
              <div className="card price"><h3>10-ride pack</h3><p className="amount">₹890</p><p className="muted">₹89 a ride, valid 60 days. Made for hybrid weeks.</p></div>
              <div className="card price best"><h3>Monthly pass</h3><p className="amount">₹3,500</p><p className="muted">Up to 44 rides, about ₹80 a ride. Best for daily office-goers.</p></div>
            </div>
          </section>
        </div>

        <section className="wrap section" id="societies">
          <div className="audience">
            <div className="dark">
              <h2>For residents&apos; associations</h2>
              <p>Give residents a cleaner commute at no cost to the society. We only need a pickup point at your gate and permission to share a notice.</p>
              <a href={`mailto:${SUPPORT_EMAIL}?subject=VoltRide for our society`} style={{ fontWeight: 600 }}>Talk to us about your society</a>
            </div>
            <div className="card">
              <h2>For companies</h2>
              <p style={{ color: 'var(--ink-2)' }}>Electric employee transport from where your teams live. Fixed monthly contracts and an emissions report for your sustainability goals.</p>
              <a href={`mailto:${SUPPORT_EMAIL}?subject=VoltRide for our employees`} style={{ fontWeight: 600 }}>Ask for a proposal</a>
            </div>
          </div>
        </section>

        <div className="join" id="join">
          <section className="wrap section">
            <div className="join-text">
              <h2>Join the founding riders</h2>
              <p>Tell us where you live and work. We will open routes where enough neighbours sign up, and founding riders get first seats and a launch discount.</p>
            </div>
            <EarlyAccessForm />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
