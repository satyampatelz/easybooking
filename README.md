# EasyBooking — Vehicle Booking Platform (Bihar)

![Status: Demo](https://img.shields.io/badge/status-demo-orange)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6)
![Bun](https://img.shields.io/badge/Bun-1.3-black)
![License: MIT](https://img.shields.io/badge/license-MIT-green)
![Made for Bihar](https://img.shields.io/badge/made%20for-Bihar-purple)

EasyBooking is a vehicle booking website/app for Bihar. Vehicle owners list their vehicles (bus, traveller, Innova, Fortuner, Scorpio, Bolero, Swift Dzire and more) with their own rent for each distance range, and customers book directly — no agent in between taking extra margin.

Booking is for anytime travel: wedding/baraat, tour, airport/station, outstation and daily hire.

> **Demo notice:** This is a demo build. All payments and OTPs are simulated — no real money, SMS or calls. All names, numbers and vehicles in the demo data are fictional. A real launch needs real authentication and a real payment gateway (UPI) first.

## Screenshots

| Desktop | Mobile |
|---------|--------|
| ![EasyBooking home — desktop](docs/screenshots/home-desktop.png) | ![EasyBooking home — mobile](docs/screenshots/home-mobile.png) |

## How it works

1. **Search** — customer enters date, time, pickup place, drop place, vehicle type and number of people. The list shows each vehicle's photo, price for that distance, seats, AC/non-AC, Verified badge and rating.
2. **Two logins** — Vehicle Owner and Customer, both by mobile number + OTP.
3. **Owner verification** — Aadhaar, vehicle RC, driving licence, vehicle photo and number plate. Only verified owners go live.
4. **Rent slabs** — the owner sets the rent: 0–50 km, 50–100 km, 100–200 km, per-km after that, full-day rate, night halt, decoration and extra hour. Every listing clearly shows what is included (driver, fuel) and what is extra (toll, parking).
5. **10% token advance** — the customer pays 10% of the rent as a token. The token stays safe with the platform. Contact numbers stay hidden until the token is paid, then both numbers unlock.
6. **Trip start by OTP** — on the trip day the customer gives an OTP, the trip starts, and the token is released to the owner. The balance 90% is paid directly to the owner.
7. **Day-before confirmation** — the platform asks the owner "Are you sending the vehicle tomorrow?" No reply means a backup vehicle search starts.

## Money rules

- Platform fee: **₹100 from the owner + ₹25 from the customer** per booking, deducted from the token.
- **Owner's fault** (cancel / vehicle not sent): the 10% token goes back to the customer, and the platform arranges a backup vehicle. The owner is blocked/blacklisted.
- **Customer cancels:** the 10% token goes free to the owner.

Example: bus rent ₹20,000 → token ₹2,000 with the platform, balance ₹18,000 direct to the owner, platform earns ₹125.

## Demo logins

- **Customer / Owner:** use the one-tap demo accounts on the login screen. Demo OTP: `1234`
- **Admin (Team):** admin is hidden from normal users. Tap the small **Team Login** link at the bottom of the login screen and enter the demo team code: `9999`

## Tech

- React + TypeScript client (`client/`)
- Server actions in `server/src/actions.ts`, schema in `server/src/schema.ts`
- Drizzle SQL migrations in `drizzle/` (includes fictional demo seed data)
- Package manager: Bun

## Project structure

```
client/                 React + TypeScript app (mobile-first)
  src/                  Pages, components, API client, vehicle photos
server/                 Server actions and database schema
drizzle/                SQL migrations + fictional demo seed data
docs/                   Product plan, demo guide, roadmap, FAQ, screenshots
```

## Docs

- [Product plan](docs/Vehicle_Booking_Platform_Plan.md) — flows, money rules, launch plan
- [Demo testing guide](docs/DEMO_GUIDE.md) — test the full demo in 10 minutes
- [Roadmap](docs/ROADMAP.md) — what is done, what a real launch still needs
- [FAQ](docs/FAQ.md) — common questions from owners and customers
- [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

## License

MIT — see [LICENSE](LICENSE).
