INSERT INTO users (id, name, mobile, role, town, verified, verification_status, aadhaar_last4, rc_number, licence_number, blacklisted, created_at) VALUES
(8, 'Manoj Gupta', '9811001005', 'owner', 'Sasaram', 1, 'approved', '1357', 'BR24PA5005', 'DL-BR-5005', 0, 1764000000000),
(9, 'Rakesh Tiwari', '9811001006', 'owner', 'Arrah', 1, 'approved', '2468', 'BR03PA6006', 'DL-BR-6006', 0, 1764000000000),
(10, 'Sunil Yadav', '9811001007', 'owner', 'Darbhanga', 1, 'approved', '1122', 'BR07PA7007', 'DL-BR-7007', 0, 1764000000000),
(11, 'Deepak Verma', '9811001008', 'owner', 'Dehri', 1, 'approved', '3344', 'BR24PA8008', 'DL-BR-8008', 0, 1764000000000),
(12, 'Anil Kumar Singh', '9811001009', 'owner', 'Bhagalpur', 1, 'approved', '5566', 'BR10PA9009', 'DL-BR-9009', 0, 1764000000000),
(13, 'Nitesh Kumar', '9811001010', 'owner', 'Buxar', 0, 'pending', '7788', 'BR44PA1010', 'DL-BR-1010', 0, 1764000000000),
(14, 'Rahul Kumar', '9811002003', 'customer', 'Gaya', 0, 'none', '', '', '', 0, 1764000000000),
(15, 'Sneha Kumari', '9811002004', 'customer', 'Sasaram', 0, 'none', '', '', '', 0, 1764000000000),
(16, 'Vikram Raj', '9811002005', 'customer', 'Darbhanga', 0, 'none', '', '', '', 0, 1764000000000);
--> statement-breakpoint
INSERT INTO vehicles (id, owner_id, name, type, photo_key, seats, ac, plate, model_year, district, town, driver_included, fuel_included, toll_note, rate_0_50, rate_50_100, rate_100_200, rate_per_km, full_day_rate, night_halt, decoration_extra, extra_hour, rating, rating_count, active, created_at) VALUES
(10, 8, 'Rohtas Royal Bus', 'Bus 35 Seater', 'bus', 35, 1, 'BR24 PB 8831', 2022, 'Rohtas', 'Sasaram', 1, 0, 'Toll & parking extra', 7000, 11000, 16500, 80, 13000, 1200, 0, 350, 4.7, 76, 1, 1764000000000),
(11, 9, 'Arrah Express Traveller', 'Traveller 12 Seater', 'traveller', 12, 1, 'BR03 PC 4419', 2023, 'Bhojpur', 'Arrah', 1, 0, 'Toll & parking extra', 3800, 6000, 9200, 48, 7000, 900, 0, 280, 4.6, 58, 1, 1764000000000),
(12, 10, 'Mithila Innova — Darbhanga', 'Innova', 'innova', 7, 1, 'BR07 PD 9021', 2024, 'Darbhanga', 'Darbhanga', 1, 1, 'Toll included, parking extra', 3000, 4800, 7500, 40, 5800, 850, 1800, 260, 4.8, 143, 1, 1764000000000),
(13, 11, 'Dehri Scorpio King', 'Scorpio', 'scorpio', 7, 1, 'BR24 PE 2214', 2023, 'Rohtas', 'Dehri', 1, 0, 'Toll & parking extra', 2600, 4200, 6600, 36, 5100, 750, 1500, 240, 4.7, 92, 1, 1764000000000),
(14, 12, 'Silk City Dulhan Car', 'Decorated Wedding Car', 'wedding', 5, 1, 'BR10 PF 7070', 2024, 'Bhagalpur', 'Bhagalpur', 1, 1, 'Toll included, parking extra', 3900, 6000, 8800, 44, 7200, 950, 0, 320, 4.9, 61, 1, 1764000000000),
(15, 8, 'Sasaram Ertiga Family', 'Ertiga', 'ertiga', 7, 1, 'BR24 PG 3355', 2022, 'Rohtas', 'Sasaram', 1, 0, 'Toll & parking extra', 2100, 3400, 5400, 31, 4300, 650, 900, 200, 4.5, 84, 1, 1764000000000),
(16, 9, 'Bhojpur Bolero Plus', 'Bolero', 'bolero', 9, 0, 'BR03 PH 6102', 2021, 'Bhojpur', 'Arrah', 1, 0, 'Toll & parking extra', 1900, 3100, 5000, 29, 3900, 600, 0, 180, 4.4, 47, 1, 1764000000000),
(17, 10, 'Darbhanga City Dzire', 'Swift Dzire', 'dzire', 5, 1, 'BR07 PJ 8840', 2023, 'Darbhanga', 'Darbhanga', 1, 0, 'Toll & parking extra', 1300, 2100, 3400, 21, 2700, 500, 700, 160, 4.6, 129, 1, 1764000000000),
(18, 3, 'Rajdhani Luxury Bus', 'Bus 50 Seater', 'bus', 50, 1, 'BR01 PK 1212', 2023, 'Patna', 'Patna', 1, 0, 'Toll & parking extra', 10500, 16000, 23000, 105, 18500, 1600, 0, 450, 4.8, 167, 1, 1764000000000);
--> statement-breakpoint
INSERT INTO bookings (id, vehicle_id, customer_id, owner_id, trip_date, trip_time, pickup, "drop", distance_km, people, purpose, total_rent, token_amount, status, token_paid, owner_confirmed, trip_otp, backup_vehicle_id, created_at) VALUES
(5, 3, 6, 2, '2026-11-22', '08:00', 'Aurangabad', 'Gaya', 70, 6, 'Family Tour', 4500, 450, 'completed', 1, 1, '2210', NULL, 1763500000000),
(6, 8, 7, 3, '2026-11-18', '10:00', 'Patna', 'Patna', 20, 4, 'Wedding / Baraat', 6500, 650, 'completed', 1, 1, '8842', NULL, 1763200000000),
(7, 10, 14, 8, '2026-12-20', '07:00', 'Sasaram', 'Patna', 160, 32, 'Wedding / Baraat', 16500, 1650, 'upcoming', 1, 0, '3377', NULL, 1764100000000),
(8, 12, 16, 10, '2026-12-08', '06:30', 'Darbhanga', 'Patna', 190, 5, 'Outstation Trip', 7500, 750, 'confirmed', 1, 1, '5501', NULL, 1764050000000),
(9, 5, 15, 3, '2026-11-25', '09:30', 'Danapur', 'Arrah', 55, 8, 'Family Tour', 3000, 300, 'cancelled_owner', 1, 0, '6612', 16, 1763600000000),
(10, 2, 6, 3, '2026-11-29', '05:30', 'Patna', 'Bodh Gaya', 110, 14, 'Family Tour', 10500, 1050, 'trip_started', 1, 1, '9090', NULL, 1764150000000),
(11, 4, 14, 4, '2026-11-10', '07:00', 'Gaya', 'Bodh Gaya', 12, 5, 'Family Tour', 2400, 240, 'completed', 1, 1, '1123', NULL, 1762800000000);
--> statement-breakpoint
INSERT INTO reviews (id, booking_id, vehicle_id, customer_id, stars, text, created_at) VALUES
(2, 5, 3, 6, 5, 'Innova was spotless and the driver was very polite. Will book again.', 1763550000000),
(3, 6, 8, 7, 5, 'Decorated car looked beautiful in the wedding photos. Reached on time.', 1763250000000),
(4, 11, 4, 14, 4, 'Good Scorpio, driver knew all the shortcuts. AC could be a little stronger.', 1762850000000);
--> statement-breakpoint
INSERT INTO blocked_dates (vehicle_id, date) VALUES
(1, '2026-12-25'),
(3, '2026-12-24'),
(3, '2026-12-25'),
(18, '2026-12-31');
