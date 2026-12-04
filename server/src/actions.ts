import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const vehicleOut = z.object({
  id: z.number(),
  ownerId: z.number(),
  ownerName: z.string(),
  ownerVerified: z.boolean(),
  name: z.string(),
  type: z.string(),
  photoKey: z.string(),
  seats: z.number(),
  ac: z.boolean(),
  plate: z.string(),
  modelYear: z.number(),
  district: z.string(),
  town: z.string(),
  driverIncluded: z.boolean(),
  fuelIncluded: z.boolean(),
  tollNote: z.string(),
  rate0to50: z.number(),
  rate50to100: z.number(),
  rate100to200: z.number(),
  ratePerKm: z.number(),
  fullDayRate: z.number(),
  nightHalt: z.number(),
  decorationExtra: z.number(),
  extraHour: z.number(),
  rating: z.number(),
  ratingCount: z.number(),
  active: z.boolean(),
  blockedDates: z.array(z.string()),
});

const userOut = z.object({
  id: z.number(),
  name: z.string(),
  mobile: z.string(),
  role: z.string(),
  town: z.string(),
  verified: z.boolean(),
  verificationStatus: z.string(),
  aadhaarLast4: z.string(),
  rcNumber: z.string(),
  licenceNumber: z.string(),
  blacklisted: z.boolean(),
});

const bookingOut = z.object({
  id: z.number(),
  vehicleId: z.number(),
  vehicleName: z.string(),
  vehicleType: z.string(),
  photoKey: z.string(),
  customerId: z.number(),
  customerName: z.string(),
  customerMobile: z.string(),
  ownerId: z.number(),
  ownerName: z.string(),
  ownerMobile: z.string(),
  tripDate: z.string(),
  tripTime: z.string(),
  pickup: z.string(),
  drop: z.string(),
  distanceKm: z.number(),
  people: z.number(),
  purpose: z.string(),
  totalRent: z.number(),
  tokenAmount: z.number(),
  status: z.string(),
  tokenPaid: z.boolean(),
  ownerConfirmed: z.boolean(),
  tripOtp: z.string(),
  backupVehicleId: z.number().nullable(),
  backupVehicleName: z.string(),
  hasReview: z.boolean(),
  createdAt: z.string(),
});

type VehicleRow = typeof schema.vehicles.$inferSelect;
type UserRow = typeof schema.users.$inferSelect;

function toVehicleOut(
  v: VehicleRow,
  owner: UserRow | undefined,
  blocked: string[],
) {
  return {
    id: v.id,
    ownerId: v.ownerId,
    ownerName: owner?.name ?? "Owner",
    ownerVerified: owner?.verified ?? false,
    name: v.name,
    type: v.type,
    photoKey: v.photoKey,
    seats: v.seats,
    ac: v.ac,
    plate: v.plate,
    modelYear: v.modelYear,
    district: v.district,
    town: v.town,
    driverIncluded: v.driverIncluded,
    fuelIncluded: v.fuelIncluded,
    tollNote: v.tollNote,
    rate0to50: v.rate0to50,
    rate50to100: v.rate50to100,
    rate100to200: v.rate100to200,
    ratePerKm: v.ratePerKm,
    fullDayRate: v.fullDayRate,
    nightHalt: v.nightHalt,
    decorationExtra: v.decorationExtra,
    extraHour: v.extraHour,
    rating: v.rating,
    ratingCount: v.ratingCount,
    active: v.active,
    blockedDates: blocked,
  };
}

function toUserOut(u: UserRow, opts?: { self?: boolean; admin?: boolean }) {
  const full = Boolean(opts?.self || opts?.admin);
  return {
    id: u.id,
    name: u.name,
    mobile: full ? u.mobile : "",
    role: u.role,
    town: u.town,
    verified: u.verified,
    verificationStatus: u.verificationStatus,
    // ID document numbers are never sent to the client — admin approves
    // verification from the submission status, name and town only.
    aadhaarLast4: "",
    rcNumber: "",
    licenceNumber: "",
    blacklisted: u.blacklisted,
  };
}

export const Actions = {
  getBootstrap: defineAction({
    description:
      "Loads vehicles with blocked dates plus viewer-scoped users and bookings for the EasyBooking demo. ID details are returned only to admins, trip OTPs only to the booking's own customer, and phone numbers only to the two sides of a booking (or an admin).",
    request: z.object({
      viewerId: z.number().int().nonnegative().default(0),
    }),
    response: z.object({
      users: z.array(userOut),
      vehicles: z.array(vehicleOut),
      bookings: z.array(bookingOut),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const userRows = await db.select().from(schema.users).orderBy(asc(schema.users.id));
      const viewer = userRows.find((u) => u.id === args.viewerId);
      const viewerIsAdmin = viewer?.role === "admin";
      const vehicleRows = await db
        .select()
        .from(schema.vehicles)
        .orderBy(desc(schema.vehicles.rating));
      const blockedRows = await db.select().from(schema.blockedDates);
      const bookingRows = await db
        .select()
        .from(schema.bookings)
        .orderBy(desc(schema.bookings.id));
      const reviewRows = await db.select().from(schema.reviews);

      const userById = new Map(userRows.map((u) => [u.id, u]));
      const vehicleById = new Map(vehicleRows.map((v) => [v.id, v]));
      const blockedByVehicle = new Map<number, string[]>();
      for (const b of blockedRows) {
        const list = blockedByVehicle.get(b.vehicleId) ?? [];
        list.push(b.date);
        blockedByVehicle.set(b.vehicleId, list);
      }
      const reviewedBookings = new Set(reviewRows.map((r) => r.bookingId));

      return {
        users: userRows.map((u) =>
          toUserOut(u, { self: u.id === args.viewerId, admin: viewerIsAdmin }),
        ),
        vehicles: vehicleRows.map((v) =>
          toVehicleOut(v, userById.get(v.ownerId), blockedByVehicle.get(v.id) ?? []),
        ),
        bookings: bookingRows.map((b) => {
          const veh = vehicleById.get(b.vehicleId);
          const cust = userById.get(b.customerId);
          const own = userById.get(b.ownerId);
          const backup = b.backupVehicleId
            ? vehicleById.get(b.backupVehicleId)
            : undefined;
          const isParty =
            viewerIsAdmin ||
            args.viewerId === b.customerId ||
            args.viewerId === b.ownerId;
          return {
            id: b.id,
            vehicleId: b.vehicleId,
            vehicleName: veh?.name ?? "Vehicle",
            vehicleType: veh?.type ?? "",
            photoKey: veh?.photoKey ?? "",
            customerId: b.customerId,
            customerName: cust?.name ?? "Customer",
            customerMobile: b.tokenPaid && isParty ? (cust?.mobile ?? "") : "",
            ownerId: b.ownerId,
            ownerName: own?.name ?? "Owner",
            ownerMobile: b.tokenPaid && isParty ? (own?.mobile ?? "") : "",
            tripDate: b.tripDate,
            tripTime: b.tripTime,
            pickup: b.pickup,
            drop: b.drop,
            distanceKm: b.distanceKm,
            people: b.people,
            purpose: b.purpose,
            totalRent: b.totalRent,
            tokenAmount: b.tokenAmount,
            status: b.status,
            tokenPaid: b.tokenPaid,
            ownerConfirmed: b.ownerConfirmed,
            tripOtp: args.viewerId === b.customerId ? b.tripOtp : "",
            backupVehicleId: b.backupVehicleId ?? null,
            backupVehicleName: backup?.name ?? "",
            hasReview: reviewedBookings.has(b.id),
            createdAt: b.createdAt.toISOString(),
          };
        }),
      };
    },
  }),

  loginWithOtp: defineAction({
    description:
      "Demo login: finds a user by mobile number and role (OTP is simulated in the demo).",
    request: z.object({
      mobile: z.string().trim().min(10).max(15),
      role: z.enum(["owner", "customer", "admin"]),
    }),
    response: z.object({
      ok: z.boolean(),
      user: userOut.nullable(),
      message: z.string(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.users);
      const found = rows.find(
        (u) => u.mobile === args.mobile && u.role === args.role,
      );
      if (!found) {
        return {
          ok: false,
          user: null,
          message:
            "Number not found for this login type. Use a demo number shown below, or sign up.",
        };
      }
      if (found.blacklisted) {
        return {
          ok: false,
          user: null,
          message: "This account is blocked by admin. Please contact EasyBooking support.",
        };
      }
      return { ok: true, user: toUserOut(found, { self: true }), message: "Login successful." };
    },
  }),

  signup: defineAction({
    description: "Creates a new demo owner or customer account.",
    request: z.object({
      name: z.string().trim().min(2).max(60),
      mobile: z.string().trim().min(10).max(15),
      role: z.enum(["owner", "customer"]),
      town: z.string().trim().max(60).default(""),
    }),
    response: z.object({ user: userOut }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.users);
      const dup = existing.find(
        (u) => u.mobile === args.mobile && u.role === args.role,
      );
      if (dup) throw new Error("This number is already registered for this login type.");
      const inserted = await db
        .insert(schema.users)
        .values({
          name: args.name,
          mobile: args.mobile,
          role: args.role,
          town: args.town,
          verificationStatus: args.role === "owner" ? "none" : "none",
        })
        .returning();
      const row = inserted[0];
      if (!row) throw new Error("Signup failed. Please try again.");
      ctx.invalidateQueries();
      return { user: toUserOut(row, { self: true }) };
    },
  }),

  submitVerification: defineAction({
    description:
      "Owner submits Aadhaar, RC and licence details for verification (demo).",
    request: z.object({
      userId: z.number().int().positive(),
      aadhaarLast4: z.string().trim().min(4).max(4),
      rcNumber: z.string().trim().min(4).max(30),
      licenceNumber: z.string().trim().min(4).max(30),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.users)
        .set({
          aadhaarLast4: args.aadhaarLast4,
          rcNumber: args.rcNumber,
          licenceNumber: args.licenceNumber,
          verificationStatus: "pending",
        })
        .where(eq(schema.users.id, args.userId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setVerification: defineAction({
    description: "Admin approves or rejects an owner's verification.",
    request: z.object({
      userId: z.number().int().positive(),
      approve: z.boolean(),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.users)
        .set({
          verificationStatus: args.approve ? "approved" : "rejected",
          verified: args.approve,
        })
        .where(eq(schema.users.id, args.userId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addVehicle: defineAction({
    description: "Owner adds a new vehicle with rent slabs.",
    request: z.object({
      ownerId: z.number().int().positive(),
      name: z.string().trim().min(3).max(80),
      type: z.string().trim().min(2).max(40),
      photoKey: z.string().max(20).default("innova"),
      seats: z.number().int().min(2).max(60),
      ac: z.boolean(),
      plate: z.string().trim().max(20).default(""),
      modelYear: z.number().int().min(2005).max(2030),
      district: z.string().trim().min(2).max(40),
      town: z.string().trim().min(2).max(40),
      driverIncluded: z.boolean(),
      fuelIncluded: z.boolean(),
      tollNote: z.string().trim().max(60).default("Toll & parking extra"),
      rate0to50: z.number().int().min(0).max(500000),
      rate50to100: z.number().int().min(0).max(500000),
      rate100to200: z.number().int().min(0).max(500000),
      ratePerKm: z.number().int().min(0).max(5000),
      fullDayRate: z.number().int().min(0).max(500000),
      nightHalt: z.number().int().min(0).max(100000).default(0),
      decorationExtra: z.number().int().min(0).max(100000).default(0),
      extraHour: z.number().int().min(0).max(10000).default(0),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const owners = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.id, args.ownerId));
      const owner = owners[0];
      if (!owner || owner.role !== "owner") throw new Error("Owner account not found.");
      if (!owner.verified)
        throw new Error("Please complete verification first. Admin must approve before your vehicle goes live.");
      const inserted = await db
        .insert(schema.vehicles)
        .values({ ...args, tollNote: args.tollNote || "Toll & parking extra" })
        .returning({ id: schema.vehicles.id });
      const row = inserted[0];
      if (!row) throw new Error("Could not add vehicle.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  toggleBlockedDate: defineAction({
    description: "Owner blocks or unblocks a date for one of their vehicles.",
    request: z.object({
      vehicleId: z.number().int().positive(),
      date: z.string().min(10).max(10),
      block: z.boolean(),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      if (args.block) {
        const existing = await db
          .select()
          .from(schema.blockedDates)
          .where(eq(schema.blockedDates.vehicleId, args.vehicleId));
        if (!existing.some((b) => b.date === args.date)) {
          await db.insert(schema.blockedDates).values({
            vehicleId: args.vehicleId,
            date: args.date,
          });
        }
      } else {
        const rows = await db
          .select()
          .from(schema.blockedDates)
          .where(eq(schema.blockedDates.vehicleId, args.vehicleId));
        for (const r of rows) {
          if (r.date === args.date) {
            await db.delete(schema.blockedDates).where(eq(schema.blockedDates.id, r.id));
          }
        }
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  createBooking: defineAction({
    description:
      "Customer books a vehicle and pays the simulated 10% token (demo UPI). Numbers unlock after this.",
    request: z.object({
      vehicleId: z.number().int().positive(),
      customerId: z.number().int().positive(),
      tripDate: z.string().min(10).max(10),
      tripTime: z.string().min(4).max(8),
      pickup: z.string().trim().min(2).max(80),
      drop: z.string().trim().min(2).max(80),
      distanceKm: z.number().int().min(1).max(3000),
      people: z.number().int().min(1).max(60),
      purpose: z.string().trim().max(40).default("Travel"),
      totalRent: z.number().int().min(100).max(1000000),
    }),
    response: z.object({ id: z.number(), tripOtp: z.string(), tokenAmount: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const vehRows = await db
        .select()
        .from(schema.vehicles)
        .where(eq(schema.vehicles.id, args.vehicleId));
      const veh = vehRows[0];
      if (!veh || !veh.active) throw new Error("This vehicle is not available.");
      const blocked = await db
        .select()
        .from(schema.blockedDates)
        .where(eq(schema.blockedDates.vehicleId, args.vehicleId));
      if (blocked.some((b) => b.date === args.tripDate))
        throw new Error("This vehicle is blocked on that date. Please pick another date or vehicle.");
      const sameDay = await db
        .select()
        .from(schema.bookings)
        .where(eq(schema.bookings.vehicleId, args.vehicleId));
      if (
        sameDay.some(
          (b) =>
            b.tripDate === args.tripDate &&
            ["upcoming", "confirmed", "trip_started"].includes(b.status),
        )
      )
        throw new Error("This vehicle is already booked on that date.");
      const tokenAmount = Math.max(50, Math.round(args.totalRent * 0.1));
      const tripOtp = String(1000 + Math.floor(Math.random() * 9000));
      const inserted = await db
        .insert(schema.bookings)
        .values({
          vehicleId: args.vehicleId,
          customerId: args.customerId,
          ownerId: veh.ownerId,
          tripDate: args.tripDate,
          tripTime: args.tripTime,
          pickup: args.pickup,
          drop: args.drop,
          distanceKm: args.distanceKm,
          people: args.people,
          purpose: args.purpose,
          totalRent: args.totalRent,
          tokenAmount,
          status: "upcoming",
          tokenPaid: true,
          tripOtp,
        })
        .returning({ id: schema.bookings.id });
      const row = inserted[0];
      if (!row) throw new Error("Booking failed. Please try again.");
      ctx.invalidateQueries();
      return { id: row.id, tripOtp, tokenAmount };
    },
  }),

  ownerConfirmBooking: defineAction({
    description: "Owner taps Yes on the day-before confirmation for a booking.",
    request: z.object({ bookingId: z.number().int().positive() }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.bookings)
        .set({ ownerConfirmed: true, status: "confirmed" })
        .where(eq(schema.bookings.id, args.bookingId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  startTrip: defineAction({
    description: "Customer gives the trip OTP to start the trip; token is released to the owner.",
    request: z.object({
      bookingId: z.number().int().positive(),
      otp: z.string().trim().min(4).max(6),
    }),
    response: z.object({ ok: z.boolean(), message: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.bookings)
        .where(eq(schema.bookings.id, args.bookingId));
      const b = rows[0];
      if (!b) return { ok: false, message: "Booking not found." };
      if (b.tripOtp !== args.otp)
        return { ok: false, message: "Wrong OTP. Please check the OTP on your booking and try again." };
      await db
        .update(schema.bookings)
        .set({ status: "trip_started" })
        .where(eq(schema.bookings.id, args.bookingId));
      ctx.invalidateQueries();
      return { ok: true, message: "Trip started. Token released to the owner (demo)." };
    },
  }),

  completeTrip: defineAction({
    description: "Marks a started trip as completed after the balance is paid to the owner.",
    request: z.object({ bookingId: z.number().int().positive() }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.bookings)
        .set({ status: "completed" })
        .where(eq(schema.bookings.id, args.bookingId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  cancelBooking: defineAction({
    description:
      "Cancels a booking applying the simple rule: customer cancel → token goes to owner; owner cancel → token back to customer.",
    request: z.object({
      bookingId: z.number().int().positive(),
      by: z.enum(["customer", "owner"]),
    }),
    response: z.object({ ok: z.literal(true), message: z.string() }),
    async handler(ctx, args): Promise<{ ok: true; message: string }> {
      const db = ctx.db<typeof schema>();
      const status = args.by === "customer" ? "cancelled_customer" : "cancelled_owner";
      await db
        .update(schema.bookings)
        .set({ status })
        .where(eq(schema.bookings.id, args.bookingId));
      ctx.invalidateQueries();
      return {
        ok: true,
        message:
          args.by === "customer"
            ? "Booking cancelled. As per the simple rule, the 10% token goes to the owner (demo)."
            : "Booking cancelled by owner. The full 10% token goes back to the customer, and EasyBooking will arrange a backup vehicle (demo).",
      };
    },
  }),

  reportNoShow: defineAction({
    description:
      "Customer reports the owner did not send the vehicle: token refund, owner vehicle blocked and owner blacklisted (demo).",
    request: z.object({ bookingId: z.number().int().positive() }),
    response: z.object({ ok: z.literal(true), message: z.string() }),
    async handler(ctx, args): Promise<{ ok: true; message: string }> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.bookings)
        .where(eq(schema.bookings.id, args.bookingId));
      const b = rows[0];
      if (!b) throw new Error("Booking not found.");
      await db
        .update(schema.bookings)
        .set({ status: "no_show" })
        .where(eq(schema.bookings.id, args.bookingId));
      await db
        .update(schema.vehicles)
        .set({ active: false })
        .where(eq(schema.vehicles.id, b.vehicleId));
      await db
        .update(schema.users)
        .set({ blacklisted: true })
        .where(eq(schema.users.id, b.ownerId));
      ctx.invalidateQueries();
      return {
        ok: true,
        message:
          "No-show reported. Your full token will be refunded (demo), the owner's listing is blocked and the owner is blacklisted. Please pick a backup vehicle from the Admin / booking screen.",
      };
    },
  }),

  assignBackup: defineAction({
    description: "Admin assigns a backup vehicle to a cancelled or no-show booking.",
    request: z.object({
      bookingId: z.number().int().positive(),
      backupVehicleId: z.number().int().positive(),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.bookings)
        .set({ backupVehicleId: args.backupVehicleId })
        .where(eq(schema.bookings.id, args.bookingId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addReview: defineAction({
    description: "Customer rates a completed trip and updates the vehicle rating.",
    request: z.object({
      bookingId: z.number().int().positive(),
      vehicleId: z.number().int().positive(),
      customerId: z.number().int().positive(),
      stars: z.number().int().min(1).max(5),
      text: z.string().trim().max(300).default(""),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db.insert(schema.reviews).values({
        bookingId: args.bookingId,
        vehicleId: args.vehicleId,
        customerId: args.customerId,
        stars: args.stars,
        text: args.text,
      });
      const vehRows = await db
        .select()
        .from(schema.vehicles)
        .where(eq(schema.vehicles.id, args.vehicleId));
      const veh = vehRows[0];
      if (veh) {
        const newCount = veh.ratingCount + 1;
        const newRating =
          Math.round(((veh.rating * veh.ratingCount + args.stars) / newCount) * 10) / 10;
        await db
          .update(schema.vehicles)
          .set({ rating: newRating, ratingCount: newCount })
          .where(eq(schema.vehicles.id, args.vehicleId));
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
