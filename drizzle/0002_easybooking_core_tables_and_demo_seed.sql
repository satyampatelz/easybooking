DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  role TEXT NOT NULL,
  town TEXT NOT NULL DEFAULT '',
  verified INTEGER NOT NULL DEFAULT 0,
  verification_status TEXT NOT NULL DEFAULT 'none',
  aadhaar_last4 TEXT NOT NULL DEFAULT '',
  rc_number TEXT NOT NULL DEFAULT '',
  licence_number TEXT NOT NULL DEFAULT '',
  blacklisted INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE vehicles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  photo_key TEXT NOT NULL DEFAULT '',
  seats INTEGER NOT NULL,
  ac INTEGER NOT NULL DEFAULT 1,
  plate TEXT NOT NULL DEFAULT '',
  model_year INTEGER NOT NULL DEFAULT 2022,
  district TEXT NOT NULL,
  town TEXT NOT NULL,
  driver_included INTEGER NOT NULL DEFAULT 1,
  fuel_included INTEGER NOT NULL DEFAULT 0,
  toll_note TEXT NOT NULL DEFAULT 'Toll & parking extra',
  rate_0_50 INTEGER NOT NULL,
  rate_50_100 INTEGER NOT NULL,
  rate_100_200 INTEGER NOT NULL,
  rate_per_km INTEGER NOT NULL,
  full_day_rate INTEGER NOT NULL,
  night_halt INTEGER NOT NULL DEFAULT 0,
  decoration_extra INTEGER NOT NULL DEFAULT 0,
  extra_hour INTEGER NOT NULL DEFAULT 0,
  rating REAL NOT NULL DEFAULT 0,
  rating_count INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE blocked_dates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  date TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  customer_id INTEGER NOT NULL,
  owner_id INTEGER NOT NULL,
  trip_date TEXT NOT NULL,
  trip_time TEXT NOT NULL,
  pickup TEXT NOT NULL,
  "drop" TEXT NOT NULL,
  distance_km INTEGER NOT NULL,
  people INTEGER NOT NULL,
  purpose TEXT NOT NULL DEFAULT 'Travel',
  total_rent INTEGER NOT NULL,
  token_amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming',
  token_paid INTEGER NOT NULL DEFAULT 0,
  owner_confirmed INTEGER NOT NULL DEFAULT 0,
  trip_otp TEXT NOT NULL DEFAULT '',
  backup_vehicle_id INTEGER,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id INTEGER NOT NULL,
  vehicle_id INTEGER NOT NULL,
  customer_id INTEGER NOT NULL,
  stars INTEGER NOT NULL,
  text TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
INSERT INTO users (id, name, mobile, role, town, verified, verification_status, aadhaar_last4, rc_number, licence_number, blacklisted, created_at) VALUES
(1, 'Admin — EasyBooking', '9000000000', 'admin', 'Patna', 1, 'approved', '', '', '', 0, 1764000000000),
(2, 'Ramesh Kumar', '9811001001', 'owner', 'Aurangabad', 1, 'approved', '4321', 'BR26PA1001', 'DL-BR-1001', 0, 1764000000000),
(3, 'Suresh Yadav', '9811001002', 'owner', 'Patna', 1, 'approved', '8765', 'BR01PA2002', 'DL-BR-2002', 0, 1764000000000),
(4, 'Imran Ansari', '9811001003', 'owner', 'Gaya', 1, 'approved', '2211', 'BR02PA3003', 'DL-BR-3003', 0, 1764000000000),
(5, 'Vikash Singh', '9811001004', 'owner', 'Muzaffarpur', 0, 'pending', '9090', 'BR06PA4004', 'DL-BR-4004', 0, 1764000000000),
(6, 'Priya Sharma', '9811002001', 'customer', 'Aurangabad', 0, 'none', '', '', '', 0, 1764000000000),
(7, 'Amit Verma', '9811002002', 'customer', 'Patna', 0, 'none', '', '', '', 0, 1764000000000);
--> statement-breakpoint
INSERT INTO vehicles (id, owner_id, name, type, photo_key, seats, ac, plate, model_year, district, town, driver_included, fuel_included, toll_note, rate_0_50, rate_50_100, rate_100_200, rate_per_km, full_day_rate, night_halt, decoration_extra, extra_hour, rating, rating_count, active, created_at) VALUES
(1, 2, 'Shree Ganesh Travels Bus', 'Bus 50 Seater', 'bus', 50, 1, 'BR26 PA 4521', 2021, 'Aurangabad', 'Aurangabad', 1, 0, 'Toll & parking extra', 9000, 14000, 20000, 95, 16000, 1500, 0, 400, 4.8, 132, 1, 1764000000000),
(2, 3, 'Patna City Traveller', 'Traveller 17 Seater', 'traveller', 17, 1, 'BR01 PB 2210', 2022, 'Patna', 'Patna', 1, 0, 'Toll & parking extra', 4500, 7000, 10500, 55, 8000, 1000, 0, 300, 4.7, 98, 1, 1764000000000),
(3, 2, 'Innova Crysta — Family Special', 'Innova', 'innova', 7, 1, 'BR26 PC 7788', 2023, 'Aurangabad', 'Daudnagar', 1, 1, 'Toll included, parking extra', 2800, 4500, 7000, 38, 5500, 800, 1500, 250, 4.9, 210, 1, 1764000000000),
(4, 4, 'Scorpio Classic — Gaya', 'Scorpio', 'scorpio', 7, 1, 'BR02 PD 3344', 2022, 'Gaya', 'Gaya', 1, 0, 'Toll & parking extra', 2400, 3900, 6200, 34, 4800, 700, 1200, 220, 4.6, 87, 1, 1764000000000),
(5, 3, 'Bolero — Strong & Simple', 'Bolero', 'bolero', 9, 0, 'BR01 PE 9090', 2020, 'Patna', 'Danapur', 1, 0, 'Toll & parking extra', 1800, 3000, 4800, 28, 3800, 600, 0, 180, 4.5, 64, 1, 1764000000000),
(6, 4, 'Fortuner — Premium Ride', 'Fortuner', 'fortuner', 7, 1, 'BR02 PF 1111', 2024, 'Gaya', 'Bodh Gaya', 1, 1, 'Toll included, parking extra', 4200, 6500, 9800, 52, 7500, 1000, 2500, 350, 4.9, 156, 1, 1764000000000),
(7, 2, 'Swift Dzire — City & Airport', 'Swift Dzire', 'dzire', 5, 1, 'BR26 PG 5566', 2023, 'Aurangabad', 'Aurangabad', 1, 0, 'Toll & parking extra', 1200, 2000, 3200, 20, 2600, 500, 800, 150, 4.7, 178, 1, 1764000000000),
(8, 3, 'Dulha Special — Decorated Car', 'Decorated Wedding Car', 'wedding', 5, 1, 'BR01 PH 2020', 2023, 'Patna', 'Patna', 1, 1, 'Toll included, parking extra', 3500, 5500, 8000, 40, 6500, 900, 0, 300, 5.0, 74, 1, 1764000000000),
(9, 4, 'Ertiga — Family 7 Seater', 'Ertiga', 'ertiga', 7, 1, 'BR02 PJ 6677', 2022, 'Gaya', 'Gaya', 1, 0, 'Toll & parking extra', 2000, 3300, 5200, 30, 4200, 650, 1000, 200, 4.6, 112, 1, 1764000000000);
--> statement-breakpoint
INSERT INTO bookings (id, vehicle_id, customer_id, owner_id, trip_date, trip_time, pickup, "drop", distance_km, people, purpose, total_rent, token_amount, status, token_paid, owner_confirmed, trip_otp, backup_vehicle_id, created_at) VALUES
(1, 1, 6, 2, '2026-12-12', '06:00', 'Aurangabad', 'Patna', 165, 45, 'Wedding / Baraat', 20000, 2000, 'upcoming', 1, 0, '4821', NULL, 1764000000000),
(2, 3, 7, 2, '2026-11-20', '09:00', 'Daudnagar', 'Gaya', 85, 6, 'Family Tour', 4500, 450, 'completed', 1, 1, '7315', NULL, 1763000000000),
(3, 7, 6, 2, '2026-11-15', '07:30', 'Aurangabad', 'Patna Airport', 170, 3, 'Airport Drop', 3200, 320, 'cancelled_customer', 1, 0, '9902', NULL, 1762500000000),
(4, 2, 7, 3, '2026-12-05', '05:00', 'Patna', 'Rajgir', 100, 15, 'School Trip', 7000, 700, 'confirmed', 1, 1, '6150', NULL, 1764000000000);
--> statement-breakpoint
INSERT INTO reviews (id, booking_id, vehicle_id, customer_id, stars, text, created_at) VALUES
(1, 2, 3, 7, 5, 'Very clean car, driver was on time. Best booking experience.', 1763100000000);
