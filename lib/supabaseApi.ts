import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Api, Session } from './api';
import type { AdminBooking, AdminPass, Departure, Route, Trip } from './types';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config';

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export function createSupabaseApi(): Api {
  const sb: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true },
  });

  const toSession = (u: { id: string; phone?: string | null } | null | undefined): Session | null =>
    u ? { userId: u.id, phone: u.phone ?? null } : null;

  return {
    async getSession() {
      const { data } = await sb.auth.getSession();
      return toSession(data.session?.user);
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((_e, s) => cb(toSession(s?.user)));
      return () => data.subscription.unsubscribe();
    },
    async sendOtp(phone10) {
      const { error } = await sb.auth.signInWithOtp({ phone: `+91${phone10}` });
      if (error) throw new Error(error.message);
    },
    async verifyOtp(phone10, code) {
      const { data, error } = await sb.auth.verifyOtp({ phone: `+91${phone10}`, token: code, type: 'sms' });
      if (error) throw new Error(error.message === 'Token has expired or is invalid' ? 'That code is wrong or has expired' : error.message);
      return toSession(data.user)!;
    },
    async signOut() {
      await sb.auth.signOut();
    },

    async getProfile() {
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return null;
      return check(await sb.from('profiles').select('*').eq('id', u.user.id).maybeSingle());
    },
    async saveProfile(fullName, society, flat) {
      return check(await sb.rpc('save_profile', { p_full_name: fullName, p_society: society, p_flat: flat }));
    },

    async listRoutes() {
      return check(await sb.from('routes').select('*').eq('active', true).order('id'));
    },
    async listDepartures(routeId, fromIso, toIso) {
      return check(
        await sb.from('departures').select('*').eq('route_id', routeId)
          .gte('depart_at', fromIso).lt('depart_at', toIso).order('depart_at'),
      );
    },
    async listProducts() {
      return check(await sb.from('products').select('*').eq('active', true).order('sort'));
    },

    async myPasses() {
      return check(await sb.from('passes').select('*').order('created_at', { ascending: false }));
    },
    async requestPass(productCode, utr) {
      return check(await sb.rpc('request_pass', { p_product: productCode, p_utr: utr }));
    },
    async myTrips() {
      const rows = check(
        await sb.from('bookings')
          .select('*, departure:departures(*, route:routes(*))')
          .order('created_at', { ascending: false }).limit(60),
      ) as unknown as (Trip & { departure: Departure & { route: Route } })[];
      return rows.map((r) => ({ ...r, route: r.departure.route }));
    },
    async bookSeat(departureId) {
      return check(await sb.rpc('book_seat', { p_departure: departureId }));
    },
    async cancelBooking(bookingId) {
      return check(await sb.rpc('cancel_booking', { p_booking: bookingId }));
    },

    async submitEarlyAccess(e) {
      const { error } = await sb.from('early_access').insert(e);
      if (error) throw new Error('We could not save your details. Please check your mobile number and try again.');
    },

    async isAdmin() {
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return false;
      const res = await sb.from('admins').select('user_id').eq('user_id', u.user.id).maybeSingle();
      return !!res.data;
    },
    async adminDepartures(fromIso, toIso) {
      return check(await sb.from('departures').select('*').gte('depart_at', fromIso).lt('depart_at', toIso).order('depart_at'));
    },
    async adminManifest(departureId) {
      return check(
        await sb.from('bookings').select('*, profile:profiles(full_name, phone, society, flat)')
          .eq('departure_id', departureId).order('created_at'),
      ) as unknown as AdminBooking[];
    },
    async adminPendingPasses() {
      return check(
        await sb.from('passes').select('*, profile:profiles(full_name, phone, society)')
          .eq('status', 'pending').order('created_at'),
      ) as unknown as AdminPass[];
    },
    async adminDecidePass(passId, approve) {
      check(await sb.rpc('admin_decide_pass', { p_pass: passId, p_approve: approve }));
    },
    async adminCreateDepartures(routeId, date, times, seats) {
      return check(await sb.rpc('admin_create_departures', { p_route: routeId, p_date: date, p_times: times, p_seats: seats }));
    },
    async adminCancelDeparture(departureId) {
      return check(await sb.rpc('admin_cancel_departure', { p_departure: departureId }));
    },
    async adminSetBookingStatus(bookingId, status) {
      check(await sb.rpc('admin_set_booking_status', { p_booking: bookingId, p_status: status }));
    },
    async adminEarlyAccess() {
      return check(await sb.from('early_access').select('*').order('created_at', { ascending: false }));
    },
  };
}
