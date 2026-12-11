import '../site.css';
import { Logo } from '@/components/Logo';
import { SiteFooter } from '@/components/SiteFooter';
import { SUPPORT_EMAIL } from '@/lib/config';

export const metadata = { title: 'Privacy policy | VoltRide Pool' };

export default function Privacy() {
  return (
    <>
      <header className="site-header"><div className="wrap"><Logo /></div></header>
      <main className="wrap legal">
        <h1>Privacy policy</h1>
        <p className="muted">Draft for legal review · Last updated 11 December 2026</p>
        <p>[COMPANY LEGAL NAME] (&quot;VoltRide&quot;) runs this website and the VoltRide Pool rider app. This policy explains what personal data we collect and how we use it, in line with India&apos;s Digital Personal Data Protection Act, 2023.</p>
        <h2>What we collect</h2>
        <p>Your name, mobile number, society and flat, office area and usual travel times; your bookings, passes and UPI payment references; and the trips you take.</p>
        <h2>Why we use it</h2>
        <p>To sign you in, plan routes, confirm and run your rides, verify payments, send trip messages, keep riders safe and meet our legal duties. We use your details only with your consent, which you give when you sign up.</p>
        <h2>Who we share it with</h2>
        <p>Your driver sees your first name and boarding code for your trip. We use service providers for hosting, SMS and payments, who process data only on our instructions. We do not sell your data.</p>
        <h2>How long we keep it</h2>
        <p>While your account is active, and afterwards only as long as the law requires, for example for tax records.</p>
        <h2>Your rights</h2>
        <p>You can ask to see, correct or delete your data, or withdraw consent, by writing to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Our grievance officer is [NAME], reachable at the same address.</p>
      </main>
      <SiteFooter />
    </>
  );
}
