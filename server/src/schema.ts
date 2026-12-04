import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  role: text("role", { enum: ["owner", "customer", "admin"] }).notNull(),
  town: text("town").notNull().default(""),
  verified: integer("verified", { mode: "boolean" }).notNull().default(false),
  verificationStatus: text("verification_status", {
    enum: ["none", "pending", "approved", "rejected"],
  })
    .notNull()
    .default("none"),
  aadhaarLast4: text("aadhaar_last4").notNull().default(""),
  rcNumber: text("rc_number").notNull().default(""),
  licenceNumber: text("licence_number").notNull().default(""),
  blacklisted: integer("blacklisted", { mode: "boolean" })
    .notNull()
    .default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const vehicles = sqliteTable("vehicles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ownerId: integer("owner_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  photoKey: text("photo_key").notNull().default(""),
  seats: integer("seats").notNull(),
  ac: integer("ac", { mode: "boolean" }).notNull().default(true),
  plate: text("plate").notNull().default(""),
  modelYear: integer("model_year").notNull().default(2022),
  district: text("district").notNull(),
  town: text("town").notNull(),
  driverIncluded: integer("driver_included", { mode: "boolean" })
    .notNull()
    .default(true),
  fuelIncluded: integer("fuel_included", { mode: "boolean" })
    .notNull()
    .default(false),
  tollNote: text("toll_note").notNull().default("Toll & parking extra"),
  rate0to50: integer("rate_0_50").notNull(),
  rate50to100: integer("rate_50_100").notNull(),
  rate100to200: integer("rate_100_200").notNull(),
  ratePerKm: integer("rate_per_km").notNull(),
  fullDayRate: integer("full_day_rate").notNull(),
  nightHalt: integer("night_halt").notNull().default(0),
  decorationExtra: integer("decoration_extra").notNull().default(0),
  extraHour: integer("extra_hour").notNull().default(0),
  rating: real("rating").notNull().default(0),
  ratingCount: integer("rating_count").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const blockedDates = sqliteTable("blocked_dates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  vehicleId: integer("vehicle_id").notNull(),
  date: text("date").notNull(),
});

export const bookings = sqliteTable("bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  vehicleId: integer("vehicle_id").notNull(),
  customerId: integer("customer_id").notNull(),
  ownerId: integer("owner_id").notNull(),
  tripDate: text("trip_date").notNull(),
  tripTime: text("trip_time").notNull(),
  pickup: text("pickup").notNull(),
  drop: text("drop").notNull(),
  distanceKm: integer("distance_km").notNull(),
  people: integer("people").notNull(),
  purpose: text("purpose").notNull().default("Travel"),
  totalRent: integer("total_rent").notNull(),
  tokenAmount: integer("token_amount").notNull(),
  status: text("status", {
    enum: [
      "upcoming",
      "confirmed",
      "trip_started",
      "completed",
      "cancelled_customer",
      "cancelled_owner",
      "no_show",
    ],
  })
    .notNull()
    .default("upcoming"),
  tokenPaid: integer("token_paid", { mode: "boolean" })
    .notNull()
    .default(false),
  ownerConfirmed: integer("owner_confirmed", { mode: "boolean" })
    .notNull()
    .default(false),
  tripOtp: text("trip_otp").notNull().default(""),
  backupVehicleId: integer("backup_vehicle_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  bookingId: integer("booking_id").notNull(),
  vehicleId: integer("vehicle_id").notNull(),
  customerId: integer("customer_id").notNull(),
  stars: integer("stars").notNull(),
  text: text("text").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
