// Demo backend: same rules as the Supabase functions, kept in this browser's storage.
import type { Api, Session } from './api';
import type {
  AdminBooking, AdminPass, Booking, Departure, EarlyAccess, Pass, Product, Profile, Route, Trip,
} from './types';
import { addDays, istDateKey, istMoment, todayKey } from './time';

interface Db {
  v: number;
  seq: number;
  session: Session | null;
  pendingPhone: string | null;
  profiles: Record<string, Profile>;
  routes: Route[];
  departures: Departure[];
  products: Product[];
  passes: Pass[];
  bookings: Booking[];
  early: EarlyAccess[];
}

const KEY = 'voltride-demo-v1';
const DEMO_OTP = '123456';

function seed(): Db {
  const routes: Route[] = [
    { id: 1, code: 'IVC-MND', name: 'Indis Viva City to Mindspace', pickup: 'Indis Viva City, Gate 2', drop_point: 'Mindspace, HITEC City', direction: 'to_office', duration_min: 25, active: true },
    { id: 2, code: 'MND-IVC', name: 'Mindspace to Indis Viva City', pickup: 'Mindspace, HITEC City', drop_point: 'Indis Viva City, Gate 2', direction: 'to_home', duration_min: 30, active: true },
    { id: 3, code: 'IVC-RDG', name: 'Indis Viva City to Raidurg', pickup: 'Indis Viva City, Gate 2', drop_point: 'Raidurg, Knowledge City', direction: 'to_office', duration_min: 30, active: true },
    { id: 4, code: 'RDG-IVC', name: 'Raidurg to Indis Viva City', pickup: 'Raidurg, Knowledge City', drop_point: 'Indis Viva City, Gate 2', direction: 'to_home', duration_min: 35, active: true },
  ];
  const departures: Departure[] = [];
  let id = 1;
  const start = todayKey();
  for (let i = 0; i < 14; i++) {
    const date = addDays(start, i);
    const dow = new Date(`${date}T12:00:00+05:30`).getUTCDay();
    if (dow === 0 || dow === 6) continue;
    for (const r of routes) {
      const times = r.direction === 'to_office' ? ['08:00', '08:30', '09:00', '09:30', '10:00'] : ['17:30', '18:00', '18:30', '19:00', '19:30'];
      for (const t of times) {
        // Some seats already taken, so the demo looks lived-in.
        const taken = (id * 5) % 7;
        departures.push({
          id: id++, route_id: r.id, depart_at: istMoment(date, t).toISOString(), seats_total: 6,
          seats_booked: Math.min(taken, 6), status: 'scheduled', vehicle: 'TS 09 UE 4521', driver_name: 'Ramesh K',
        });
      }
    }
  }
  return {
    v: 1, seq: 100, session: null, pendingPhone: null, profiles: {}, routes, departures,
    products: [
      { code: 'single', name: 'Single seat', rides: 1, price_inr: 99, valid_days: 30, sort: 1 },
      { code: 'pack10', name: '10-ride pack', rides: 10, price_inr: 890, valid_days: 60, sort: 2 },
      { code: 'monthly', name: 'Monthly pass', rides: 44, price_inr: 3500, valid_days: 31, sort: 3 },
    ],
    passes: [], bookings: [], early: [],
  };
}

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const db = JSON.parse(raw) as Db;
      if (db.v === 1) return db;
    }
  } catch { /* storage unavailable: fall through to a fresh copy */ }
  return seed();
}

export function createDemoApi(): Api {
  let db = load();
  const listeners = new Set<(s: Session | null) => void>();

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* private mode: keep in memory */ }
  };
  const delay = <T>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 150));
  const fail = (m: string): never => { throw new Error(m); };
  const uid = () => db.session?.userId ?? fail('Please sign in first');
  const nextId = () => ++db.seq;
  const profileOf = (userId: string) => {
    const p = db.profiles[userId];
    return p ? { full_name: p.full_name, phone: p.phone, society: p.society, flat: p.flat } : null;
  };

  return {
    async getSession() { return delay(db.session); },
    onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
    async sendOtp(phone10) {
      if (!/^[6-9]\d{9}$/.test(phone10)) fail('Enter a valid 10-digit mobile number');
      db.pendingPhone = phone10; save();
      return delay(undefined);
    },
    async verifyOtp(phone10, code) {
      if (code !== DEMO_OTP) fail('That code is wrong. In the demo, the code is 123456.');
      const userId = `demo-${phone10}`;
      if (!db.profiles[userId]) {
        db.profiles[userId] = { id: userId, phone: `91${phone10}`, full_name: null, society: null, flat: null, consent_at: null };
      }
      db.session = { userId, phone: `91${phone10}` };
      save(); listeners.forEach((l) => l(db.session));
      return delay(db.session);
    },
    async signOut() { db.session = null; save(); listeners.forEach((l) => l(null)); },

    async getProfile() { return delay(db.session ? db.profiles[db.session.userId] ?? null : null); },
    async saveProfile(fullName, society, flat) {
      const p = db.profiles[uid()];
      if (!fullName.trim() || !society.trim()) fail('Name and society are required');
      Object.assign(p, { full_name: fullName.trim(), society: society.trim(), flat: flat.trim() || null, consent_at: p.consent_at ?? new Date().toISOString() });
      save(); return delay({ ...p });
    },

    async listRoutes() { return delay(db.routes.filter((r) => r.active)); },
    async listDepartures(routeId, fromIso, toIso) {
      return delay(db.departures.filter((d) => d.route_id === routeId && d.depart_at >= fromIso && d.depart_at < toIso)
        .sort((a, b) => a.depart_at.localeCompare(b.depart_at)));
    },
    async listProducts() { return delay([...db.products].sort((a, b) => a.sort - b.sort)); },

    async myPasses() {
      const me = uid();
      return delay(db.passes.filter((p) => p.user_id === me).sort((a, b) => b.created_at.localeCompare(a.created_at)));
    },
    async requestPass(code, utr) {
      const me = uid();
      const pr = db.products.find((p) => p.code === code) ?? fail('This product is not available');
      if (!/^\d{12}$/.test(utr)) fail('The UPI reference (UTR) should be 12 digits');
      if (db.passes.some((p) => p.utr === utr && p.status !== 'rejected')) fail('This UPI reference has already been used');
      const pass: Pass = { id: nextId(), user_id: me, product_code: pr.code, rides_total: pr.rides, rides_left: 0, amount_inr: pr.price_inr, utr, status: 'pending', valid_from: null, valid_until: null, created_at: new Date().toISOString() };
      db.passes.push(pass); save(); return delay(pass);
    },
    async myTrips() {
      const me = uid();
      const trips: Trip[] = db.bookings.filter((b) => b.user_id === me).map((b) => {
        const departure = db.departures.find((d) => d.id === b.departure_id)!;
        return { ...b, departure, route: db.routes.find((r) => r.id === departure.route_id)! };
      });
      return delay(trips.sort((a, b) => b.created_at.localeCompare(a.created_at)));
    },
    async bookSeat(departureId) {
      const me = uid();
      const d = db.departures.find((x) => x.id === departureId);
      if (!d || d.status !== 'scheduled') fail('This departure is not available');
      if (new Date(d!.depart_at).getTime() < Date.now() + 10 * 60000) fail('Booking has closed for this departure');
      if (d!.seats_booked >= d!.seats_total) fail('This departure is full');
      if (db.bookings.some((b) => b.user_id === me && b.departure_id === departureId && ['booked', 'boarded'].includes(b.status))) fail('You already have a seat on this departure');
      const day = istDateKey(d!.depart_at);
      const pass = db.passes.filter((p) => p.user_id === me && p.status === 'active' && p.rides_left > 0 && (p.valid_until ?? '') >= day)
        .sort((a, b) => (a.valid_until ?? '').localeCompare(b.valid_until ?? ''))[0];
      if (!pass) fail('No rides left. Buy a pass or ride pack first.');
      pass.rides_left -= 1; d!.seats_booked += 1;
      const b: Booking = { id: nextId(), user_id: me, departure_id: departureId, pass_id: pass.id, status: 'booked', boarding_otp: String(Math.floor(Math.random() * 10000)).padStart(4, '0'), created_at: new Date().toISOString() };
      db.bookings.push(b); save(); return delay(b);
    },
    async cancelBooking(bookingId) {
      const me = uid();
      const b = db.bookings.find((x) => x.id === bookingId && x.user_id === me && x.status === 'booked') ?? fail('Booking not found');
      const d = db.departures.find((x) => x.id === b.departure_id)!;
      if (new Date(d.depart_at).getTime() < Date.now() + 15 * 60000) fail('Free cancellation closes 15 minutes before departure');
      b.status = 'cancelled'; d.seats_booked = Math.max(0, d.seats_booked - 1);
      const p = db.passes.find((x) => x.id === b.pass_id); if (p) p.rides_left += 1;
      save(); return delay({ ...b });
    },

    async submitEarlyAccess(e) {
      if (!/^[6-9]\d{9}$/.test(e.phone)) fail('Enter a valid 10-digit mobile number');
      db.early.unshift({ ...e, created_at: new Date().toISOString() }); save();
      return delay(undefined);
    },

    // In the demo, anyone signed in can open Admin to try approvals.
    async isAdmin() { return delay(!!db.session); },
    async adminDepartures(fromIso, toIso) {
      return delay(db.departures.filter((d) => d.depart_at >= fromIso && d.depart_at < toIso).sort((a, b) => a.depart_at.localeCompare(b.depart_at)));
    },
    async adminManifest(departureId) {
      const rows: AdminBooking[] = db.bookings.filter((b) => b.departure_id === departureId).map((b) => ({ ...b, profile: profileOf(b.user_id) }));
      return delay(rows);
    },
    async adminPendingPasses() {
      const rows: AdminPass[] = db.passes.filter((p) => p.status === 'pending').map((p) => ({ ...p, profile: profileOf(p.user_id) }));
      return delay(rows);
    },
    async adminDecidePass(passId, approve) {
      const p = db.passes.find((x) => x.id === passId && x.status === 'pending') ?? fail('This request is no longer pending');
      if (approve) {
        const pr = db.products.find((x) => x.code === p.product_code)!;
        Object.assign(p, { status: 'active', rides_left: p.rides_total, valid_from: todayKey(), valid_until: addDays(todayKey(), pr.valid_days) });
      } else p.status = 'rejected';
      save(); return delay(undefined);
    },
    async adminCreateDepartures(routeId, date, times, seats) {
      let n = 0;
      for (const t of times) {
        const at = istMoment(date, t).toISOString();
        if (db.departures.some((d) => d.route_id === routeId && d.depart_at === at)) continue;
        db.departures.push({ id: nextId(), route_id: routeId, depart_at: at, seats_total: seats, seats_booked: 0, status: 'scheduled', vehicle: null, driver_name: null });
        n++;
      }
      save(); return delay(n);
    },
    async adminCancelDeparture(departureId) {
      const d = db.departures.find((x) => x.id === departureId) ?? fail('Departure not found');
      let n = 0;
      for (const b of db.bookings) {
        if (b.departure_id === departureId && b.status === 'booked') {
          b.status = 'refunded'; n++;
          const p = db.passes.find((x) => x.id === b.pass_id); if (p) p.rides_left += 1;
        }
      }
      d.status = 'cancelled'; d.seats_booked = 0; save();
      return delay(n);
    },
    async adminSetBookingStatus(bookingId, status) {
      const b = db.bookings.find((x) => x.id === bookingId) ?? fail('Booking not found');
      b.status = status; save(); return delay(undefined);
    },
    async adminEarlyAccess() { return delay([...db.early]); },
  };
}

/** Clears the demo data (used by the "Reset demo" link). */
export function resetDemo() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
