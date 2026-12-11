export type Direction = 'to_office' | 'to_home';

export interface Profile {
  id: string;
  phone: string | null;
  full_name: string | null;
  society: string | null;
  flat: string | null;
  consent_at: string | null;
}

export interface Route {
  id: number;
  code: string;
  name: string;
  pickup: string;
  drop_point: string;
  direction: Direction;
  duration_min: number;
  active: boolean;
}

export interface Departure {
  id: number;
  route_id: number;
  depart_at: string;
  seats_total: number;
  seats_booked: number;
  status: 'scheduled' | 'cancelled' | 'completed';
  vehicle: string | null;
  driver_name: string | null;
}

export interface Product {
  code: string;
  name: string;
  rides: number;
  price_inr: number;
  valid_days: number;
  sort: number;
}

export interface Pass {
  id: number;
  user_id: string;
  product_code: string;
  rides_total: number;
  rides_left: number;
  amount_inr: number;
  utr: string;
  status: 'pending' | 'active' | 'rejected';
  valid_from: string | null;
  valid_until: string | null;
  created_at: string;
}

export interface Booking {
  id: number;
  user_id: string;
  departure_id: number;
  pass_id: number | null;
  status: 'booked' | 'cancelled' | 'boarded' | 'no_show' | 'refunded';
  boarding_otp: string;
  created_at: string;
}

export interface EarlyAccess {
  name: string;
  phone: string;
  society: string;
  office_area: string;
  departure_window: string;
  consent: boolean;
  created_at?: string;
}

/** A booking with its departure and route, as the rider sees it. */
export interface Trip extends Booking {
  departure: Departure;
  route: Route;
}

export interface AdminBooking extends Booking {
  profile: Pick<Profile, 'full_name' | 'phone' | 'society' | 'flat'> | null;
}

export interface AdminPass extends Pass {
  profile: Pick<Profile, 'full_name' | 'phone' | 'society'> | null;
}
