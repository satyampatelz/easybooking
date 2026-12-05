# Changelog

All notable changes to EasyBooking are recorded here.

## [0.2.0] — 2026-11-29

### Added
- More demo sample data: 18 vehicles (was 9) across 9 Bihar towns — Aurangabad, Patna, Gaya, Sasaram, Dehri, Arrah, Muzaffarpur, Darbhanga, Bhagalpur — with 16 users, 11 bookings, 4 reviews and blocked dates.

### Changed
- Admin is now hidden from normal users: the login screen shows only **Customer** and **Owner**. A small **Team Login** link opens a code box (demo team code `9999`) for the admin panel.
- Premium interface polish: sticky header, smooth fade-up card entrances, hover lift and photo zoom on vehicle cards, pop-in booking modal, focus rings, softer layered shadows and button transitions, reduced-motion support.

## [0.1.0] — 2026-11-29

### Added
- First demo build: home search (date, time, pickup, drop, vehicle type, people) with 9 sample vehicles.
- Mobile + OTP login for Customer and Owner (demo OTP `1234`), with one-tap demo accounts.
- Owner verification (Aadhaar, RC, licence, photo, number plate) with Verified badge.
- Add-vehicle form with distance rent slabs (0–50 km, 50–100 km, 100–200 km, per-km, full-day, night halt, decoration, extra hour).
- Booking flow: 10% token advance (simulated UPI), contact numbers unlock after token, day-before owner confirmation, OTP trip start, balance paid direct to owner, rating/review.
- Money rules in the UI: ₹100 owner + ₹25 customer platform fee; owner fault → token back to customer + backup vehicle; customer cancel → token to owner.
- Owner dashboard (vehicles, bookings, earnings), customer dashboard (my bookings), admin panel (verification approve/reject, all bookings, backup assignment).

> All payments and OTPs are simulated. All demo data is fictional.
