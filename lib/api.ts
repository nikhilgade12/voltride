import type {
  AdminBooking, AdminPass, Booking, Departure, EarlyAccess, Pass, Product, Profile, Route, Trip,
} from './types';
import { DEMO } from './config';

export interface Session { userId: string; phone: string | null }

/** Everything the site needs from the backend. Two versions: Supabase (live) and demo (this browser). */
export interface Api {
  getSession(): Promise<Session | null>;
  onAuthChange(cb: (s: Session | null) => void): () => void;
  sendOtp(phone10: string): Promise<void>;
  verifyOtp(phone10: string, code: string): Promise<Session>;
  signOut(): Promise<void>;

  getProfile(): Promise<Profile | null>;
  saveProfile(fullName: string, society: string, flat: string): Promise<Profile>;

  listRoutes(): Promise<Route[]>;
  listDepartures(routeId: number, fromIso: string, toIso: string): Promise<Departure[]>;
  listProducts(): Promise<Product[]>;

  myPasses(): Promise<Pass[]>;
  requestPass(productCode: string, utr: string): Promise<Pass>;
  myTrips(): Promise<Trip[]>;
  bookSeat(departureId: number): Promise<Booking>;
  cancelBooking(bookingId: number): Promise<Booking>;

  submitEarlyAccess(e: EarlyAccess): Promise<void>;

  isAdmin(): Promise<boolean>;
  adminDepartures(fromIso: string, toIso: string): Promise<Departure[]>;
  adminManifest(departureId: number): Promise<AdminBooking[]>;
  adminPendingPasses(): Promise<AdminPass[]>;
  adminDecidePass(passId: number, approve: boolean): Promise<void>;
  adminCreateDepartures(routeId: number, date: string, times: string[], seats: number): Promise<number>;
  adminCancelDeparture(departureId: number): Promise<number>;
  adminSetBookingStatus(bookingId: number, status: 'boarded' | 'no_show' | 'booked'): Promise<void>;
  adminEarlyAccess(): Promise<EarlyAccess[]>;
}

let cached: Promise<Api> | null = null;

/** Loads the right version once. Called only in the browser. */
export function getApi(): Promise<Api> {
  if (!cached) {
    cached = DEMO
      ? import('./demoApi').then((m) => m.createDemoApi())
      : import('./supabaseApi').then((m) => m.createSupabaseApi());
  }
  return cached;
}

/** Turns any thrown value into a sentence for the rider. */
export function errorText(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message);
  return 'Something went wrong. Please try again.';
}
