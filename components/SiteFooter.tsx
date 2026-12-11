import { SUPPORT_EMAIL, SUPPORT_PHONE } from '@/lib/config';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p>© 2026 VoltRide · Hyderabad</p>
        <p>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          {SUPPORT_PHONE && <> · <a href={`tel:${SUPPORT_PHONE}`}>{SUPPORT_PHONE}</a></>}
        </p>
        <p><a href="/privacy/">Privacy policy</a> · <a href="/terms/">Terms</a></p>
      </div>
    </footer>
  );
}
