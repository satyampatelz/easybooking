# EasyBooking — Demo Testing Guide

This guide helps you test the full EasyBooking demo in about 10 minutes. Everything is simulated — no real money, SMS or calls.

## Demo logins

| Role | How to log in |
|------|---------------|
| Customer | One-tap demo account on the login screen, OTP `1234` |
| Owner | One-tap demo account on the login screen, OTP `1234` |
| Admin (Team) | Tap the small **Team Login** link at the bottom of the login screen, enter code `9999` |

## Test 1 — Customer booking (5 minutes)

1. Open the app and search: pick a date, pickup place, drop place, vehicle type and number of people.
2. Compare vehicles by price, seats, AC/non-AC, Verified badge and rating.
3. Log in as the demo **Customer** (OTP `1234`).
4. Book a vehicle. Check the money math on the booking screen:
   - Token = **10%** of the rent
   - Balance = 90%, paid direct to the owner
   - Platform fee = **₹100 (owner) + ₹25 (customer)**
5. Pay the token on the **DEMO UPI** screen. Notice: both contact numbers unlock only after this step.
6. Start the trip with the trip OTP, then give a rating/review.

## Test 2 — Owner flow (3 minutes)

1. Log in as the demo **Owner** (OTP `1234`).
2. Check the dashboard: my vehicles, my bookings, my earnings.
3. Add a vehicle: type, seats, AC/non-AC, photo, number plate, town, and the full rent slabs (0–50 km, 50–100 km, 100–200 km, per-km, full-day, night halt, decoration, extra hour).
4. Block a date on the availability calendar and confirm that date cannot be booked.
5. Confirm a booking with the day-before confirmation button.

## Test 3 — Admin / Team (2 minutes)

1. On the login screen, tap **Team Login** and enter `9999`. Try a wrong code first — it should be rejected.
2. Approve or reject a pending owner verification.
3. See all bookings and try assigning a backup vehicle.

## Cancel rules to verify

- **Owner cancels / vehicle not sent** → 10% token back to the customer + backup vehicle.
- **Customer cancels** → 10% token goes free to the owner.

## What is NOT real in this demo

- Payments are simulated (no UPI charge).
- OTPs are fixed demo codes (`1234`, team code `9999`).
- All names, numbers and vehicles are fictional sample data.
- A real launch needs real authentication, a real payment gateway and real SMS/WhatsApp first.
