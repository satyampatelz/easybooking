# Data Plan

## Context provenance
- `Name rakho EasyBooking And lagunga simple English` (verbatim build request; name + simple English UI everywhere)
- `Bhai design premium colorful bhai high graphics Maximum lga ke banaoo bhai` (verbatim build request; premium colorful high-graphics direction, big easy buttons)
- Full plan file `workspace/goals/billion-scale-startup-selection/files/Vehicle_Booking_Platform_Plan.md` read in full: final decisions — numbers hidden until token, platform fee Rs 100 owner + Rs 25 customer per booking, token = 10% of rent held by platform, booking for anytime travel (wedding only an example), owner-fault → token to customer + backup vehicle, customer cancels → token free to owner, OTP trip start, day-before owner confirmation, verification (Aadhaar/RC/licence/photo/plate) before listing goes live, rent slabs 0-50/50-100/100-200/per-km/full-day/night-halt/decoration/extra-hour, driver/fuel/toll clarity, availability blocked days, owner + customer + admin roles, MVP scope sections 1-9.
- Build spec handoff adds: demo OTP shown on screen, one-tap demo credentials, simulated UPI marked DEMO, seed 6-8 vehicles across Bihar towns with photos/rates/ratings, sample bookings in upcoming/completed/cancelled states, admin approve/reject + backup assignment.

## Tested sources
### Image search CLI (vehicle photos)
**Used by**: build-time asset download into `client/src/assets/` (owned bytes, imported by client); seeded vehicle rows reference these local assets via a photo key, never remote URLs at runtime.
**Test command**: `/opt/hatch/bin/image-search "Toyota Innova Crysta India car" --max-results 3` plus Scorpio, bus, Tempo Traveller, Bolero, Fortuner, Swift Dzire, wedding car, Ertiga queries.
**Sample output**: Innova `https://imgd.aeplcdn.com/1056x594/cw/ec/23134/Toyota-Innova-Crysta-Exterior-static7-71528.jpg?v=201711021421&wm=1&q=80` (silver Innova Crysta, front 3/4); Scorpio `https://cargraze.com/assets/admin/img/car-gallery/66f54da4098d5.jpg` (dark grey Scorpio at dusk); Bus `https://gst-contracts.s3.ap-southeast-1.amazonaws.com/uploads/bcc/cms/asset/avatar/110233/gallery_g2.jpg` (green India coach); Traveller `https://bhatitoursandhotels.com//images/tampo.jpg` (white Force Traveller, mountain road); Bolero `https://images.drivespark.com/ml/img/2022/10/mahindra-bolero-rear-view-1665375475.jpg`; Fortuner `https://img.autocarindia.com/ExtraImages/20220324110505_Fortuner.jpg?w=700&c=1`; Dzire `https://imgd.aeplcdn.com/1056x594/cw/ec/22718/Maruti-Suzuki-Swift-Dzire-Left-Front-Three-Quarter-69777.jpg?v=201711021421&`; Wedding car `https://www.mytravelpartner.in/assets/img/attractions/wedding-car.jpg`; Ertiga `https://www.popularmaruti.com/storage/upload/vehicle/colors/1650456604_prime-oxford-blue.png`.
**Processing**: At Build, preflight each candidate with `curl -fsSLI -A Mozilla -H Referer:<other-origin>`; download accepted bytes (JPEG/PNG/WEBP only, verify with `gm identify`, long edge >= ~800px for cards) into `client/src/assets/vehicles/`. Reject hotlink-blocked/403/watermarked results and fall back to the next result for that query. One hero image (wedding/Innova wide shot) plus one distinct photo per seeded vehicle (8 vehicles). If a slot fails all candidates, that vehicle renders a clean imageless gradient card — never a wrong-vehicle photo.

## Long-term data behavior
- **Refresh policy**: No external refresh; all data is user/demo state in ctx.db. No cron.
- **Growth**: Users (owner/customer/admin demo accounts), vehicles, bookings, reviews, blocked dates grow via UI actions only. Seeding happens once in a migration guarded so it never overwrites user edits; seed rows are explicitly requested demo content per the build spec.
- **Seed round 2 (migration 0003, user-requested "add more sample data")**: +6 owners (Sasaram, Arrah, Darbhanga, Dehri, Bhagalpur + 1 pending in Buxar), +3 customers, +9 vehicles (18 total, incl. a second decorated wedding car and a second 50-seater bus), +7 bookings across upcoming/confirmed/trip_started/completed/cancelled_owner states (one with a backup vehicle already assigned), +3 reviews, +4 blocked dates. All fictional demo data, inserted once by migration.
- **Admin access (user-approved change)**: Admin is hidden from the login screen (Customer/Owner only, no Admin nav button). A small "Team Login" link at the bottom of the login panel opens a code box; demo team code 9999 is shown in small text beside the link for the user's own testing (per his explicit instruction); a correct code signs in as the seeded admin account. Real launch must replace this with real authentication — demo only.
- **Ordering**: Vehicles by rating desc then price; bookings newest first; dashboards scoped to the signed-in demo user.
- **Time semantics**: Trip date/time stored as plain date + time strings in Asia/Kolkata context (display only, no timezone conversion); created_at as instants rendered viewer-local.

## Rejected approaches
- **Tried**: Remote/CDN image URLs rendered directly.
  **Why rejected**: Expiring/hotlink-blocked URLs break after publish; artifact must own image bytes in `client/src/assets/`.
- **Tried**: Real OTP/SMS/UPI.
  **Why rejected**: Spec requires fully simulated demo — OTP shown on screen, UPI marked DEMO, no real money or messages.
