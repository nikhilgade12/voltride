export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

/** With no Supabase keys the site runs in demo mode: data stays in this browser. */
export const DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;

export const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID || 'yourbusiness@upi';
export const UPI_NAME = process.env.NEXT_PUBLIC_UPI_NAME || 'VoltRide';
export const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE || '';
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'hello@powercharge.in';

/** Booking and buying stay switched off until this is "true" (demo mode is always open). */
export const BOOKING_OPEN = DEMO || process.env.NEXT_PUBLIC_BOOKING_OPEN === 'true';

export const APP_VERSION = 'v2026-12-11a';
