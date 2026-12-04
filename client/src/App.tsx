import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api, type ApiResponse } from "./api";
import type { Actions } from "../../server/src/actions";

import busImg from "./assets/vehicles/bus.jpg";
import travellerImg from "./assets/vehicles/traveller.jpg";
import innovaImg from "./assets/vehicles/innova.webp";
import scorpioImg from "./assets/vehicles/scorpio.jpg";
import boleroImg from "./assets/vehicles/bolero.jpg";
import fortunerImg from "./assets/vehicles/fortuner.webp";
import dzireImg from "./assets/vehicles/dzire.webp";
import weddingImg from "./assets/vehicles/wedding.jpg";
import ertigaImg from "./assets/vehicles/ertiga.jpg";

const FIELDS = actionFields<typeof Actions>();

const PHOTOS: Record<string, string> = {
  bus: busImg,
  traveller: travellerImg,
  innova: innovaImg,
  scorpio: scorpioImg,
  bolero: boleroImg,
  fortuner: fortunerImg,
  dzire: dzireImg,
  wedding: weddingImg,
  ertiga: ertigaImg,
};

const PHOTO_OPTIONS = [
  { key: "bus", label: "Bus photo" },
  { key: "traveller", label: "Traveller photo" },
  { key: "innova", label: "Innova photo" },
  { key: "scorpio", label: "Scorpio photo" },
  { key: "bolero", label: "Bolero photo" },
  { key: "fortuner", label: "Fortuner photo" },
  { key: "dzire", label: "Sedan photo" },
  { key: "wedding", label: "Wedding car photo" },
  { key: "ertiga", label: "Ertiga photo" },
];

const VEHICLE_TYPES = [
  "All Types",
  "Bus 50 Seater",
  "Bus 35 Seater",
  "Traveller 17 Seater",
  "Traveller 12 Seater",
  "Innova",
  "Fortuner",
  "Scorpio",
  "Bolero",
  "Ertiga",
  "Swift Dzire",
  "Decorated Wedding Car",
];

const DISTRICTS = ["Aurangabad", "Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Rohtas", "Bhojpur", "Buxar"];
const PURPOSES = ["Wedding / Baraat", "Family Tour", "Airport Drop", "Station Pickup", "Outstation Trip", "School Trip", "Hospital Visit", "Daily Hire"];

type Bootstrap = ApiResponse<typeof api, "getBootstrap">;
type Vehicle = Bootstrap["vehicles"][number];
type Booking = Bootstrap["bookings"][number];
type User = Bootstrap["users"][number];
type Role = "owner" | "customer" | "admin";
type Tab = "home" | "bookings" | "owner" | "admin" | "login";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function priceForDistance(v: Vehicle, km: number): number {
  if (km <= 50) return v.rate0to50;
  if (km <= 100) return v.rate50to100;
  if (km <= 200) return v.rate100to200;
  return v.rate100to200 + (km - 200) * v.ratePerKm;
}

function estimateKm(pickup: string, drop: string): number {
  const known: Record<string, number> = {
    "aurangabad|patna": 165, "patna|aurangabad": 165,
    "aurangabad|gaya": 70, "gaya|aurangabad": 70,
    "patna|gaya": 110, "gaya|patna": 110,
    "patna|rajgir": 100, "rajgir|patna": 100,
    "aurangabad|patna airport": 170, "daudnagar|gaya": 85,
    "patna|muzaffarpur": 75, "muzaffarpur|patna": 75,
    "gaya|bodh gaya": 12, "bodh gaya|gaya": 12,
  };
  const key = `${pickup.trim().toLowerCase()}|${drop.trim().toLowerCase()}`;
  if (known[key]) return known[key];
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return 40 + (h % 160);
}

function todayPlus(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function Stars({ value }: { value: number }) {
  return (
    <span aria-label={`Rating ${value} out of 5`} className="text-amber-500 text-sm font-semibold">
      ★ {value.toFixed(1)}
    </span>
  );
}

function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2 py-0.5 text-[11px] font-bold text-white">
      ✓ Verified Owner
    </span>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    upcoming: "bg-amber-100 text-amber-800",
    confirmed: "bg-teal-100 text-teal-800",
    trip_started: "bg-violet-100 text-violet-800",
    completed: "bg-emerald-100 text-emerald-800",
    cancelled_customer: "bg-rose-100 text-rose-700",
    cancelled_owner: "bg-rose-100 text-rose-700",
    no_show: "bg-red-200 text-red-800",
  };
  const label: Record<string, string> = {
    upcoming: "Upcoming",
    confirmed: "Confirmed ✓",
    trip_started: "Trip Started",
    completed: "Completed",
    cancelled_customer: "Cancelled by Customer",
    cancelled_owner: "Cancelled by Owner",
    no_show: "Owner No-Show",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${map[status] ?? "bg-gray-100 text-gray-700"}`}>
      {label[status] ?? status}
    </span>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-xl font-bold text-[var(--text)]">{children}</h2>;
}

const inputCls =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)] shadow-sm outline-none transition-all duration-200 placeholder:text-[var(--dim)]/70 focus:border-[var(--accent)] focus:ring-4 focus:ring-violet-500/15";
const labelCls = "block text-sm font-semibold text-[var(--text)] mb-1";
const bigBtn =
  "w-full rounded-2xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-rose-500 px-5 py-3.5 text-base font-bold text-white shadow-lg shadow-fuchsia-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-fuchsia-500/30 hover:brightness-105 active:scale-[0.99] disabled:opacity-50 disabled:hover:brightness-100";
const softBtn =
  "rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] shadow-sm transition-all duration-200 hover:bg-[var(--surface-alt)] active:scale-[0.99] disabled:opacity-50";

/* ---------------- Vehicle card ---------------- */

function VehicleCard({
  v,
  km,
  index = 0,
  onBook,
}: {
  v: Vehicle;
  km: number;
  index?: number;
  onBook: (v: Vehicle) => void;
}) {
  const price = priceForDistance(v, km);
  const img = PHOTOS[v.photoKey];
  return (
    <article
      className="eb-fade-up group overflow-hidden rounded-3xl bg-[var(--surface)] shadow-md shadow-indigo-900/[0.07] ring-1 ring-[var(--border)] transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-900/[0.14]"
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      <div className="relative h-44 w-full overflow-hidden">
        {img ? (
          <img src={img} alt={`${v.type} — ${v.name}`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-600 to-rose-500 text-4xl">🚐</div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/35 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {v.ownerVerified && <VerifiedBadge />}
          {!v.active && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">Blocked by Admin</span>
          )}
        </div>
        <div className="absolute bottom-3 right-3 rounded-2xl bg-black/65 px-3 py-1.5 text-white backdrop-blur">
          <span className="text-[11px] font-medium opacity-80">for ~{km} km</span>{" "}
          <span className="font-display text-lg font-bold">{inr(price)}</span>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold leading-snug text-[var(--text)]">{v.name}</h3>
            <p className="text-sm text-[var(--dim)]">{v.type} • {v.town}, {v.district}</p>
          </div>
          <div className="text-right">
            <Stars value={v.rating} />
            <p className="text-[11px] text-[var(--dim)]">{v.ratingCount} trips</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[12px] font-medium text-[var(--text)]">
          <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-1">🪑 {v.seats} Seats</span>
          <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-1">{v.ac ? "❄️ AC" : "🌬️ Non-AC"}</span>
          <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-1">{v.driverIncluded ? "👨‍✈️ Driver Included" : "No Driver"}</span>
          <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-1">{v.fuelIncluded ? "⛽ Fuel Included" : "⛽ Fuel Extra"}</span>
          <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-1">📅 {v.modelYear} Model</span>
        </div>
        <p className="mt-2 text-[12px] text-[var(--dim)]">{v.tollNote} • Full day {inr(v.fullDayRate)} • Owner: {v.ownerName}</p>
        <p className="mt-1 text-[12px] font-semibold text-rose-500">🔒 Owner number hidden — unlocks after token payment</p>
        <button
          type="button"
          aria-label={`Book ${v.name}`}
          disabled={!v.active}
          onClick={() => onBook(v)}
          className="mt-3 w-full rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-5 py-3 text-base font-bold text-white shadow-md shadow-violet-500/25 transition-all duration-200 hover:shadow-lg hover:brightness-105 active:scale-[0.99] disabled:opacity-40"
        >
          {v.active ? "Book This Vehicle →" : "Not Available"}
        </button>
      </div>
    </article>
  );
}

/* ---------------- Booking modal ---------------- */

function BookingModal({
  v,
  customer,
  preset,
  onClose,
  onNeedLogin,
}: {
  v: Vehicle;
  customer: User | null;
  preset: { date: string; time: string; pickup: string; drop: string; people: number; purpose: string };
  onClose: () => void;
  onNeedLogin: () => void;
}) {
  const queryClient = useQueryClient();
  const [date, setDate] = useState(preset.date);
  const [time, setTime] = useState(preset.time);
  const [pickup, setPickup] = useState(preset.pickup);
  const [drop, setDrop] = useState(preset.drop);
  const [people, setPeople] = useState(preset.people);
  const [purpose, setPurpose] = useState(preset.purpose);
  const [step, setStep] = useState<"details" | "pay" | "done">("details");
  const [error, setError] = useState("");
  const [doneInfo, setDoneInfo] = useState<{ otp: string; token: number } | null>(null);

  const km = estimateKm(pickup || "Aurangabad", drop || "Patna");
  const rent = priceForDistance(v, km);
  const token = Math.max(50, Math.round(rent * 0.1));
  const balance = rent - token;
  const blocked = v.blockedDates.includes(date);

  const book = useMutation({
    mutationFn: async () =>
      await api.createBooking({
        vehicleId: v.id,
        customerId: customer?.id ?? 0,
        tripDate: date,
        tripTime: time,
        pickup,
        drop,
        distanceKm: km,
        people,
        purpose,
        totalRent: rent,
      }),
    onSuccess: (res) => {
      setDoneInfo({ otp: res.tripOtp, token: res.tokenAmount });
      setStep("done");
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Booking failed. Please try again."),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" role="dialog" aria-label={`Book ${v.name}`}>
      <div className="eb-pop max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--text)]">{v.name}</h3>
            <p className="text-sm text-[var(--dim)]">{v.type} • {v.town}, {v.district} • <Stars value={v.rating} /></p>
          </div>
          <button type="button" aria-label="Close booking" onClick={onClose} className="rounded-full bg-[var(--surface-alt)] px-3 py-1.5 text-sm font-bold text-[var(--text)]">✕</button>
        </div>

        {step === "details" && (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bk-date" className={labelCls}>Trip Date</label>
                <input id="bk-date" type="date" className={inputCls} value={date} min={todayPlus(0)} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label htmlFor="bk-time" className={labelCls}>Time</label>
                <input id="bk-time" type="time" className={inputCls} value={time} onChange={(e) => setTime(e.target.value)} />
              </div>
            </div>
            {blocked && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-600">This vehicle is blocked on this date. Please choose another date.</p>}
            <div>
              <label htmlFor="bk-pickup" className={labelCls}>Pickup Place</label>
              <input id="bk-pickup" {...FIELDS.createBooking.pickup} className={inputCls} value={pickup} onChange={(e) => setPickup(e.target.value)} placeholder="e.g. Aurangabad" />
            </div>
            <div>
              <label htmlFor="bk-drop" className={labelCls}>Drop Place</label>
              <input id="bk-drop" {...FIELDS.createBooking.drop} className={inputCls} value={drop} onChange={(e) => setDrop(e.target.value)} placeholder="e.g. Patna" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bk-people" className={labelCls}>People</label>
                <input id="bk-people" type="number" {...FIELDS.createBooking.people} className={inputCls} value={people} onChange={(e) => setPeople(Number(e.target.value))} />
              </div>
              <div>
                <label htmlFor="bk-purpose" className={labelCls}>Trip For</label>
                <select id="bk-purpose" className={inputCls} value={purpose} onChange={(e) => setPurpose(e.target.value)}>
                  {PURPOSES.map((p) => (<option key={p} value={p}>{p}</option>))}
                </select>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-indigo-950 to-violet-900 p-4 text-white">
              <p className="text-sm opacity-80">Distance (approx.) — {km} km</p>
              <div className="mt-1 flex items-end justify-between">
                <span className="font-display text-2xl font-bold">Total Rent {inr(rent)}</span>
                <span className="text-sm opacity-80">Owner's own price — no agent extra</span>
              </div>
              <div className="mt-3 space-y-1 border-t border-white/20 pt-3 text-sm">
                <p className="flex justify-between"><span>Pay token now (10%)</span><b>{inr(token)}</b></p>
                <p className="flex justify-between"><span>Pay to owner on trip day (90%)</span><b>{inr(balance)}</b></p>
                <p className="flex justify-between opacity-80"><span>Platform fee (from token)</span><span>₹100 owner + ₹25 you</span></p>
              </div>
            </div>

            <div className="rounded-2xl bg-teal-50 p-4 text-sm text-teal-900">
              <p className="font-bold">🛡️ Your money is safe</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                <li>Token stays safe with EasyBooking — owner gets it only when you give the trip OTP.</li>
                <li>Owner confirms one day before. No reply? We arrange a backup vehicle.</li>
                <li>Owner does not send the vehicle? Full token back to you + backup vehicle.</li>
                <li>You cancel? Token goes to the owner — simple rule, no hidden charges.</li>
              </ul>
            </div>

            {error && <p className="text-sm font-semibold text-rose-600">{error}</p>}
            {customer ? (
              <button type="button" className={bigBtn} disabled={blocked || !pickup.trim() || !drop.trim()} onClick={() => { setError(""); setStep("pay"); }}>
                Continue to Pay Token {inr(token)} →
              </button>
            ) : (
              <button type="button" className={bigBtn} onClick={onNeedLogin}>Login as Customer to Book →</button>
            )}
          </div>
        )}

        {step === "pay" && (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 p-4 text-center">
              <p className="font-display text-base font-bold text-amber-800">DEMO PAYMENT — No real money</p>
              <p className="mt-1 text-sm text-amber-700">This is a demo UPI screen. Tap Pay to book instantly.</p>
            </div>
            <div className="rounded-2xl bg-[var(--surface-alt)] p-4 text-sm text-[var(--text)]">
              <p className="flex justify-between"><span>Vehicle</span><b>{v.name}</b></p>
              <p className="flex justify-between"><span>Trip</span><b>{pickup} → {drop}</b></p>
              <p className="flex justify-between"><span>Date</span><b>{date} • {time}</b></p>
              <p className="flex justify-between"><span>Total rent</span><b>{inr(rent)}</b></p>
              <p className="flex justify-between text-base"><span>Token to pay (10%)</span><b className="text-violet-700">{inr(token)}</b></p>
              <p className="mt-1 text-[12px] text-[var(--dim)]">From this token: ₹100 owner fee + ₹25 your fee goes to EasyBooking. Rest is released to the owner when your trip starts with OTP.</p>
            </div>
            {error && <p className="text-sm font-semibold text-rose-600">{error}</p>}
            <button type="button" className={bigBtn} disabled={book.isPending} onClick={() => book.mutate()}>
              {book.isPending ? "Booking…" : `Pay ${inr(token)} with UPI (Demo) ✓`}
            </button>
            <button type="button" className={`${softBtn} w-full`} onClick={() => setStep("details")}>← Back</button>
          </div>
        )}

        {step === "done" && doneInfo && (
          <div className="mt-4 space-y-3 text-center">
            <div className="text-5xl">🎉</div>
            <h4 className="font-display text-xl font-bold text-[var(--text)]">Booking Confirmed!</h4>
            <p className="text-sm text-[var(--dim)]">Token of {inr(doneInfo.token)} paid (demo). Both mobile numbers are now unlocked — see this booking in <b>My Bookings</b>.</p>
            <div className="rounded-2xl bg-violet-50 p-4">
              <p className="text-sm font-semibold text-violet-900">Your Trip OTP — give it to the driver when the vehicle arrives</p>
              <p className="font-display text-4xl font-extrabold tracking-[0.3em] text-violet-700">{doneInfo.otp}</p>
              <p className="mt-1 text-[12px] text-violet-700">Trip starts only with this OTP. Token is released to the owner after OTP.</p>
            </div>
            <button type="button" className={bigBtn} onClick={onClose}>Done ✓</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Login ---------------- */

const DEMO_ACCOUNTS: { label: string; name: string; mobile: string; role: Role }[] = [
  { label: "Customer Demo", name: "Priya Sharma", mobile: "9811002001", role: "customer" },
  { label: "Owner Demo", name: "Ramesh Kumar", mobile: "9811001001", role: "owner" },
];

function LoginPanel({ onLogin }: { onLogin: (u: User) => void }) {
  const queryClient = useQueryClient();
  const [role, setRole] = useState<Role>("customer");
  const [mobile, setMobile] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [town, setTown] = useState("");
  const [teamOpen, setTeamOpen] = useState(false);
  const [teamCode, setTeamCode] = useState("");
  const [teamMsg, setTeamMsg] = useState("");

  const login = useMutation({
    mutationFn: async () => await api.loginWithOtp({ mobile, role }),
    onSuccess: (res) => {
      if (res.ok && res.user) {
        onLogin(res.user as User);
      } else {
        setMsg(res.message);
      }
    },
    onError: (e) => setMsg(e instanceof Error ? e.message : "Login failed."),
  });

  const signup = useMutation({
    mutationFn: async () =>
      await api.signup({ name, mobile, role: role === "admin" ? "customer" : role, town }),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
      onLogin(res.user as User);
    },
    onError: (e) => setMsg(e instanceof Error ? e.message : "Signup failed."),
  });

  const teamLogin = useMutation({
    mutationFn: async () => await api.loginWithOtp({ mobile: "9000000000", role: "admin" }),
    onSuccess: (res) => {
      if (res.ok && res.user) {
        onLogin(res.user as User);
      } else {
        setTeamMsg(res.message);
      }
    },
    onError: (e) => setTeamMsg(e instanceof Error ? e.message : "Team login failed."),
  });

  const submitTeamCode = () => {
    if (teamCode.trim() === "9999") {
      setTeamMsg("");
      teamLogin.mutate();
    } else {
      setTeamMsg("Wrong team code. Please try again.");
    }
  };

  const fillDemo = (d: (typeof DEMO_ACCOUNTS)[number]) => {
    setRole(d.role);
    setMobile(d.mobile);
    setMode("login");
    setOtpSent(false);
    setOtp("");
    setMsg("");
  };

  return (
    <div className="eb-fade-up mx-auto w-full max-w-md">
      <div className="overflow-hidden rounded-3xl bg-[var(--surface)] shadow-xl shadow-indigo-900/10 ring-1 ring-[var(--border)]">
        <div className="bg-gradient-to-r from-violet-700 via-fuchsia-600 to-rose-500 p-5 text-white">
          <h2 className="font-display text-xl font-bold">Login with Mobile + OTP</h2>
          <p className="text-sm opacity-90">No password. Demo OTP is shown on this screen.</p>
        </div>
        <div className="p-5">
          <p className={labelCls}>I am a…</p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose login type">
            {(["customer", "owner"] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                aria-label={`Login as ${r}`}
                onClick={() => { setRole(r); setOtpSent(false); setMsg(""); }}
                className={`rounded-xl px-3 py-2.5 text-sm font-bold capitalize transition-all duration-200 ${role === r ? "bg-violet-700 text-white shadow-md shadow-violet-500/30" : "bg-[var(--surface-alt)] text-[var(--text)] hover:bg-[var(--border)]"}`}
              >
                {r === "customer" ? "🧑 Customer" : "🚐 Owner"}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-amber-50 p-3">
            <p className="text-sm font-bold text-amber-800">Demo accounts — tap to fill</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((d) => (
                <button key={d.mobile} type="button" aria-label={`Fill demo login for ${d.label}`} onClick={() => fillDemo(d)} className="rounded-full bg-white px-3 py-2 text-[13px] font-semibold text-amber-900 shadow-sm ring-1 ring-amber-200 transition-all duration-200 hover:bg-amber-100 active:scale-[0.98]">
                  {d.label}: {d.mobile}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex gap-2" role="group" aria-label="Login or sign up">
            <button type="button" aria-label="Show login form" onClick={() => setMode("login")} className={`flex-1 rounded-xl px-3 py-2 text-sm font-bold transition-all duration-200 ${mode === "login" ? "bg-indigo-950 text-white shadow-md" : "bg-[var(--surface-alt)] text-[var(--text)]"}`}>Login</button>
            <button type="button" aria-label="Show sign up form" onClick={() => setMode("signup")} className={`flex-1 rounded-xl px-3 py-2 text-sm font-bold transition-all duration-200 ${mode === "signup" ? "bg-indigo-950 text-white shadow-md" : "bg-[var(--surface-alt)] text-[var(--text)]"}`}>New? Sign Up</button>
          </div>

          {mode === "signup" && (
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="su-name" className={labelCls}>Your Name</label>
                <input id="su-name" {...FIELDS.signup.name} className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
              </div>
              <div>
                <label htmlFor="su-town" className={labelCls}>Your Town</label>
                <input id="su-town" {...FIELDS.signup.town} className={inputCls} value={town} onChange={(e) => setTown(e.target.value)} placeholder="e.g. Aurangabad" />
              </div>
            </div>
          )}

          <div className="mt-3">
            <label htmlFor="login-mobile" className={labelCls}>Mobile Number</label>
            <input id="login-mobile" {...FIELDS.loginWithOtp.mobile} inputMode="numeric" className={inputCls} value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="10-digit mobile number" />
          </div>

          {!otpSent ? (
            <button
              type="button"
              className={`${bigBtn} mt-4`}
              disabled={mobile.trim().length < 10}
              onClick={() => { setOtpSent(true); setMsg(""); }}
            >
              Send OTP (Demo) →
            </button>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-teal-50 px-3 py-2 text-center text-sm font-bold text-teal-800">
                Demo OTP: 1234 — type it below
              </div>
              <div>
                <label htmlFor="login-otp" className={labelCls}>Enter OTP</label>
                <input id="login-otp" inputMode="numeric" className={`${inputCls} text-center text-xl font-bold tracking-[0.4em]`} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="••••" maxLength={4} />
              </div>
              {mode === "login" ? (
                <button type="button" className={bigBtn} disabled={otp !== "1234" || login.isPending} onClick={() => login.mutate()}>
                  {login.isPending ? "Checking…" : "Verify & Login ✓"}
                </button>
              ) : (
                <button type="button" className={bigBtn} disabled={otp !== "1234" || !name.trim() || signup.isPending} onClick={() => signup.mutate()}>
                  {signup.isPending ? "Creating…" : "Verify & Create Account ✓"}
                </button>
              )}
              {otp && otp !== "1234" && <p className="text-sm font-semibold text-rose-600">Wrong OTP — demo OTP is 1234.</p>}
            </div>
          )}
          {msg && <p className="mt-3 text-sm font-semibold text-rose-600">{msg}</p>}

          <div className="mt-5 border-t border-[var(--border)] pt-3 text-center">
            {!teamOpen ? (
              <>
                <button
                  type="button"
                  aria-label="Open team login"
                  onClick={() => { setTeamOpen(true); setTeamMsg(""); }}
                  className="text-[12px] font-medium text-[var(--dim)] underline underline-offset-2"
                >
                  Team Login
                </button>
                <p className="mt-0.5 text-[11px] text-[var(--dim)]">Demo team code: 9999</p>
              </>
            ) : (
              <div className="space-y-2 text-left">
                <label htmlFor="team-code" className={labelCls}>Team Code</label>
                <input
                  id="team-code"
                  inputMode="numeric"
                  className={`${inputCls} text-center text-xl font-bold tracking-[0.4em]`}
                  value={teamCode}
                  onChange={(e) => setTeamCode(e.target.value)}
                  placeholder="••••"
                  maxLength={4}
                />
                <button
                  type="button"
                  className={bigBtn}
                  disabled={teamCode.trim().length < 4 || teamLogin.isPending}
                  onClick={submitTeamCode}
                >
                  {teamLogin.isPending ? "Opening…" : "Open Team Dashboard →"}
                </button>
                {teamMsg && <p className="text-sm font-semibold text-rose-600">{teamMsg}</p>}
                <button
                  type="button"
                  aria-label="Close team login"
                  onClick={() => { setTeamOpen(false); setTeamCode(""); setTeamMsg(""); }}
                  className="w-full text-center text-[12px] font-medium text-[var(--dim)] underline underline-offset-2"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Booking card (dashboards) ---------------- */

function BookingCard({
  b,
  viewer,
  vehicles,
  onChanged,
}: {
  b: Booking;
  viewer: User;
  vehicles: Vehicle[];
  onChanged: () => void;
}) {
  const queryClient = useQueryClient();
  const [otp, setOtp] = useState("");
  const [note, setNote] = useState("");
  const [stars, setStars] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [backupId, setBackupId] = useState<number>(0);

  const done = (m?: string) => {
    if (m) setNote(m);
    void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    onChanged();
  };
  const fail = (e: unknown) => setNote(e instanceof Error ? e.message : "Something went wrong.");

  const confirm = useMutation({ mutationFn: async () => await api.ownerConfirmBooking({ bookingId: b.id }), onSuccess: () => done("Confirmed! Customer can relax — vehicle will come."), onError: fail });
  const start = useMutation({
    mutationFn: async () => await api.startTrip({ bookingId: b.id, otp }),
    onSuccess: (res) => (res.ok ? done(res.message) : setNote(res.message)),
    onError: fail,
  });
  const complete = useMutation({ mutationFn: async () => await api.completeTrip({ bookingId: b.id }), onSuccess: () => done("Trip completed. Thank you!"), onError: fail });
  const cancelC = useMutation({ mutationFn: async () => await api.cancelBooking({ bookingId: b.id, by: "customer" }), onSuccess: (r) => done(r.message), onError: fail });
  const cancelO = useMutation({ mutationFn: async () => await api.cancelBooking({ bookingId: b.id, by: "owner" }), onSuccess: (r) => done(r.message), onError: fail });
  const noShow = useMutation({ mutationFn: async () => await api.reportNoShow({ bookingId: b.id }), onSuccess: (r) => done(r.message), onError: fail });
  const review = useMutation({
    mutationFn: async () => await api.addReview({ bookingId: b.id, vehicleId: b.vehicleId, customerId: b.customerId, stars, text: reviewText }),
    onSuccess: () => done("Thanks for your rating!"),
    onError: fail,
  });
  const assign = useMutation({ mutationFn: async () => await api.assignBackup({ bookingId: b.id, backupVehicleId: backupId }), onSuccess: () => done("Backup vehicle assigned."), onError: fail });

  const img = PHOTOS[b.photoKey];
  const isCustomer = viewer.role === "customer";
  const isOwner = viewer.role === "owner";
  const isAdmin = viewer.role === "admin";
  const balance = b.totalRent - b.tokenAmount;
  const backupOptions = vehicles.filter((v) => v.active && v.id !== b.vehicleId);

  return (
    <article className="overflow-hidden rounded-3xl bg-[var(--surface)] shadow-md shadow-indigo-900/[0.07] ring-1 ring-[var(--border)] transition-shadow duration-300 hover:shadow-lg hover:shadow-indigo-900/10">
      <div className="flex gap-3 p-4 pb-0">
        {img && <img src={img} alt={b.vehicleName} className="h-16 w-20 rounded-2xl object-cover" />}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-base font-bold leading-snug text-[var(--text)]">{b.vehicleName}</h3>
            <StatusPill status={b.status} />
          </div>
          <p className="text-sm text-[var(--dim)]">{b.pickup} → {b.drop} • {b.tripDate} • {b.tripTime}</p>
          <p className="text-sm text-[var(--dim)]">{b.purpose} • {b.people} people • ~{b.distanceKm} km</p>
        </div>
      </div>
      <div className="p-4 pt-3">
        <div className="grid grid-cols-3 gap-2 text-center text-sm">
          <div className="rounded-xl bg-[var(--surface-alt)] px-2 py-2"><p className="text-[11px] text-[var(--dim)]">Total Rent</p><b className="text-[var(--text)]">{inr(b.totalRent)}</b></div>
          <div className="rounded-xl bg-[var(--surface-alt)] px-2 py-2"><p className="text-[11px] text-[var(--dim)]">Token (10%)</p><b className="text-violet-700">{inr(b.tokenAmount)}</b></div>
          <div className="rounded-xl bg-[var(--surface-alt)] px-2 py-2"><p className="text-[11px] text-[var(--dim)]">To Owner Later</p><b className="text-[var(--text)]">{inr(balance)}</b></div>
        </div>
        <p className="mt-2 text-[12px] text-[var(--dim)]">Platform fee inside token: ₹100 (owner) + ₹25 (customer). Customer: {b.customerName} • Owner: {b.ownerName}</p>

        {b.tokenPaid ? (
          <div className="mt-2 rounded-xl bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900">
            📞 Numbers unlocked — Owner: {b.ownerMobile} • Customer: {b.customerMobile}
          </div>
        ) : (
          <p className="mt-2 text-sm font-semibold text-rose-500">🔒 Numbers hidden — pay token to unlock</p>
        )}

        {b.backupVehicleName && (
          <p className="mt-2 rounded-xl bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-900">🚐 Backup vehicle assigned: {b.backupVehicleName}</p>
        )}

        {(b.status === "upcoming" || b.status === "confirmed") && (
          <div className="mt-3 space-y-2">
            {isOwner && !b.ownerConfirmed && (
              <div className="rounded-xl bg-amber-50 px-3 py-2">
                <p className="text-sm font-semibold text-amber-900">Day-before check: Will you send the vehicle on {b.tripDate}?</p>
                <button type="button" aria-label={`Confirm booking ${b.id}`} className="mt-2 w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white" disabled={confirm.isPending} onClick={() => confirm.mutate()}>
                  Yes, Vehicle Will Come ✓
                </button>
              </div>
            )}
            {isOwner && b.ownerConfirmed && <p className="text-sm font-semibold text-teal-700">✓ You confirmed this trip.</p>}
            {isCustomer && !b.ownerConfirmed && <p className="text-sm font-semibold text-amber-700">⏳ Waiting for owner to confirm (day-before check).</p>}
            {isCustomer && b.ownerConfirmed && <p className="text-sm font-semibold text-teal-700">✓ Owner confirmed — vehicle will come.</p>}

            {isCustomer && (
              <div className="rounded-xl bg-[var(--surface-alt)] p-3">
                <label htmlFor={`trip-otp-${b.id}`} className={labelCls}>Trip OTP (give to driver, then tap Start)</label>
                <div className="flex gap-2">
                  <input id={`trip-otp-${b.id}`} {...FIELDS.startTrip.otp} inputMode="numeric" className={`${inputCls} text-center font-bold tracking-[0.3em]`} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="4-digit OTP" />
                  <button type="button" aria-label={`Start trip for booking ${b.id}`} className="shrink-0 rounded-xl bg-violet-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50" disabled={otp.length < 4 || start.isPending} onClick={() => start.mutate()}>Start Trip</button>
                </div>
                {b.tripOtp && <p className="mt-1 text-[12px] font-semibold text-violet-700">Your OTP for this booking: {b.tripOtp} (only you can see this)</p>}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {isCustomer && (
                <>
                  <button type="button" aria-label={`Cancel booking ${b.id} as customer`} className={softBtn} disabled={cancelC.isPending} onClick={() => cancelC.mutate()}>Cancel (token → owner)</button>
                  <button type="button" aria-label={`Report no show for booking ${b.id}`} className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50" disabled={noShow.isPending} onClick={() => noShow.mutate()}>Vehicle Did Not Come</button>
                </>
              )}
              {isOwner && (
                <button type="button" aria-label={`Cancel booking ${b.id} as owner`} className={softBtn} disabled={cancelO.isPending} onClick={() => cancelO.mutate()}>Cancel (token → customer)</button>
              )}
            </div>
          </div>
        )}

        {b.status === "trip_started" && (
          <div className="mt-3">
            <p className="text-sm font-semibold text-violet-700">🚗 Trip is running. Balance {inr(balance)} is paid directly to the owner.</p>
            {(isCustomer || isOwner) && (
              <button type="button" aria-label={`Complete trip for booking ${b.id}`} className="mt-2 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50" disabled={complete.isPending} onClick={() => complete.mutate()}>
                Trip Finished — Mark Completed ✓
              </button>
            )}
          </div>
        )}

        {b.status === "completed" && isCustomer && !b.hasReview && (
          <div className="mt-3 rounded-xl bg-amber-50 p-3">
            <p className={labelCls}>Rate your trip</p>
            <div className="flex gap-1" role="group" aria-label="Choose star rating">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" aria-label={`${s} stars`} onClick={() => setStars(s)} className={`rounded-lg px-3 py-2 text-lg ${stars >= s ? "text-amber-500" : "text-gray-300"}`}>★</button>
              ))}
            </div>
            <label htmlFor={`review-${b.id}`} className={labelCls}>Your review (optional)</label>
            <input id={`review-${b.id}`} {...FIELDS.addReview.text} className={inputCls} value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="How was the vehicle and driver?" />
            <button type="button" aria-label={`Submit review for booking ${b.id}`} className="mt-2 w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50" disabled={review.isPending} onClick={() => review.mutate()}>Submit Rating ✓</button>
          </div>
        )}
        {b.status === "completed" && b.hasReview && <p className="mt-2 text-sm font-semibold text-teal-700">✓ You rated this trip. Thank you!</p>}

        {(b.status === "cancelled_owner" || b.status === "no_show") && (
          <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
            {b.status === "no_show" ? "Owner did not send the vehicle. Full token refund to customer (demo) + owner blocked." : "Owner cancelled. Full token goes back to the customer (demo). Backup vehicle can be assigned below."}
          </p>
        )}
        {b.status === "cancelled_customer" && (
          <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">Customer cancelled. The 10% token goes free to the owner (demo).</p>
        )}

        {isAdmin && (b.status === "cancelled_owner" || b.status === "no_show" || b.status === "cancelled_customer") && (
          <div className="mt-3 flex gap-2">
            <label className="sr-only" htmlFor={`backup-${b.id}`}>Backup vehicle for booking {b.id}</label>
            <select id={`backup-${b.id}`} className={inputCls} value={backupId} onChange={(e) => setBackupId(Number(e.target.value))}>
              <option value={0}>Choose backup vehicle…</option>
              {backupOptions.map((v) => (<option key={v.id} value={v.id}>{v.name} — {v.town}</option>))}
            </select>
            <button type="button" aria-label={`Assign backup for booking ${b.id}`} className="shrink-0 rounded-xl bg-indigo-950 px-4 py-2 text-sm font-bold text-white disabled:opacity-50" disabled={!backupId || assign.isPending} onClick={() => assign.mutate()}>Assign</button>
          </div>
        )}

        {note && <p className="mt-2 text-sm font-semibold text-teal-700">{note}</p>}
      </div>
    </article>
  );
}

/* ---------------- Owner dashboard ---------------- */

function OwnerDashboard({ owner, vehicles, bookings }: { owner: User; vehicles: Vehicle[]; bookings: Booking[] }) {
  const queryClient = useQueryClient();
  const [msg, setMsg] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [rc, setRc] = useState("");
  const [licence, setLicence] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [f, setF] = useState({
    name: "", type: "Innova", photoKey: "innova", seats: 7, ac: true, plate: "", modelYear: 2022,
    district: "Aurangabad", town: "", driverIncluded: true, fuelIncluded: false,
    tollNote: "Toll & parking extra", rate0to50: 2500, rate50to100: 4000, rate100to200: 6500,
    ratePerKm: 35, fullDayRate: 5000, nightHalt: 800, decorationExtra: 0, extraHour: 250,
  });
  const [blockVehicle, setBlockVehicle] = useState(0);
  const [blockDate, setBlockDate] = useState(todayPlus(7));

  const myVehicles = vehicles.filter((v) => v.ownerId === owner.id);
  const myBookings = bookings.filter((b) => b.ownerId === owner.id);
  const activeBookings = myBookings.filter((b) => ["upcoming", "confirmed", "trip_started", "completed"].includes(b.status));
  const gross = activeBookings.reduce((s, b) => s + b.totalRent, 0);
  const fee = activeBookings.length * 100;
  const tokenHeld = myBookings.filter((b) => ["upcoming", "confirmed"].includes(b.status)).reduce((s, b) => s + b.tokenAmount, 0);

  const verify = useMutation({
    mutationFn: async () => await api.submitVerification({ userId: owner.id, aadhaarLast4: aadhaar, rcNumber: rc, licenceNumber: licence }),
    onSuccess: () => { setMsg("Verification sent! The EasyBooking team will check and approve. (Demo: approve it via Team Login at the bottom of the login screen.)"); void queryClient.invalidateQueries({ queryKey: ["bootstrap"] }); },
    onError: (e) => setMsg(e instanceof Error ? e.message : "Failed."),
  });
  const add = useMutation({
    mutationFn: async () => await api.addVehicle({ ownerId: owner.id, ...f }),
    onSuccess: () => { setMsg("Vehicle added and live! Customers can book it now."); setShowAdd(false); void queryClient.invalidateQueries({ queryKey: ["bootstrap"] }); },
    onError: (e) => setMsg(e instanceof Error ? e.message : "Could not add vehicle."),
  });
  const block = useMutation({
    mutationFn: async (unblock: boolean) => await api.toggleBlockedDate({ vehicleId: blockVehicle, date: blockDate, block: !unblock }),
    onSuccess: () => { setMsg("Calendar updated."); void queryClient.invalidateQueries({ queryKey: ["bootstrap"] }); },
    onError: (e) => setMsg(e instanceof Error ? e.message : "Failed."),
  });

  const num = (label: string, key: keyof typeof f, id: string) => (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <input id={id} type="number" min={0} className={inputCls} value={Number(f[key])} onChange={(e) => setF({ ...f, [key]: Number(e.target.value) })} />
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-3xl bg-gradient-to-br from-violet-700 to-fuchsia-600 p-3 text-white"><p className="text-[11px] opacity-80">My Vehicles</p><p className="font-display text-2xl font-bold">{myVehicles.length}</p></div>
        <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-500 p-3 text-white"><p className="text-[11px] opacity-80">Bookings</p><p className="font-display text-2xl font-bold">{myBookings.length}</p></div>
        <div className="rounded-3xl bg-gradient-to-br from-amber-500 to-rose-500 p-3 text-white"><p className="text-[11px] opacity-80">Total Rent Booked</p><p className="font-display text-xl font-bold">{inr(gross)}</p></div>
      </div>
      <p className="text-center text-[12px] text-[var(--dim)]">Platform fee paid by you: {inr(fee)} (₹100 × {activeBookings.length} bookings) • Token waiting for trip start: {inr(tokenHeld)}</p>
      {msg && <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{msg}</p>}

      {!owner.verified && (
        <section className="rounded-3xl bg-[var(--surface)] p-5 ring-1 ring-[var(--border)]">
          <SectionTitle>Get Verified — then your vehicles go live</SectionTitle>
          <p className="mt-1 text-sm text-[var(--dim)]">Status: <b className="capitalize">{owner.verificationStatus}</b>. Without verification, customers cannot book your vehicles.</p>
          {owner.verificationStatus !== "pending" ? (
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="vf-aadhaar" className={labelCls}>Aadhaar Last 4 Digits</label>
                <input id="vf-aadhaar" {...FIELDS.submitVerification.aadhaarLast4} inputMode="numeric" className={inputCls} value={aadhaar} onChange={(e) => setAadhaar(e.target.value)} placeholder="e.g. 4321" />
              </div>
              <div>
                <label htmlFor="vf-rc" className={labelCls}>Vehicle RC Number</label>
                <input id="vf-rc" {...FIELDS.submitVerification.rcNumber} className={inputCls} value={rc} onChange={(e) => setRc(e.target.value)} placeholder="e.g. BR26PA1001" />
              </div>
              <div>
                <label htmlFor="vf-licence" className={labelCls}>Driving Licence Number</label>
                <input id="vf-licence" {...FIELDS.submitVerification.licenceNumber} className={inputCls} value={licence} onChange={(e) => setLicence(e.target.value)} placeholder="e.g. DL-BR-1001" />
              </div>
              <p className="text-[12px] text-[var(--dim)]">Demo: vehicle photo and number plate are added in the Add Vehicle form. No real documents are uploaded.</p>
              <button type="button" className={bigBtn} disabled={aadhaar.length !== 4 || rc.trim().length < 4 || licence.trim().length < 4 || verify.isPending} onClick={() => verify.mutate()}>
                Send for Verification →
              </button>
            </div>
          ) : (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">⏳ Sent! Waiting for team approval. (Demo tip: open Team Login at the bottom of the login screen and approve.)</p>
          )}
        </section>
      )}
      {owner.verified && <p className="rounded-2xl bg-teal-50 px-4 py-3 text-sm font-bold text-teal-800">✓ You are a Verified Owner. Your vehicles are live.</p>}

      <section>
        <div className="flex items-center justify-between">
          <SectionTitle>My Vehicles</SectionTitle>
          <button type="button" aria-label="Add a new vehicle" className="rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40" disabled={!owner.verified} onClick={() => setShowAdd(!showAdd)}>
            + Add Vehicle
          </button>
        </div>
        {!owner.verified && <p className="mt-1 text-sm text-[var(--dim)]">Complete verification to add vehicles.</p>}
        {showAdd && owner.verified && (
          <form className="mt-3 space-y-3 rounded-3xl bg-[var(--surface)] p-5 ring-1 ring-[var(--border)]" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
            <div>
              <label htmlFor="av-name" className={labelCls}>Vehicle Name</label>
              <input id="av-name" {...FIELDS.addVehicle.name} className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Sharma Travels Innova" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="av-type" className={labelCls}>Vehicle Type</label>
                <select id="av-type" className={inputCls} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
                  {VEHICLE_TYPES.slice(1).map((t) => (<option key={t} value={t}>{t}</option>))}
                </select>
              </div>
              <div>
                <label htmlFor="av-photo" className={labelCls}>Photo</label>
                <select id="av-photo" className={inputCls} value={f.photoKey} onChange={(e) => setF({ ...f, photoKey: e.target.value })}>
                  {PHOTO_OPTIONS.map((p) => (<option key={p.key} value={p.key}>{p.label}</option>))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {num("Seats", "seats", "av-seats")}
              {num("Model Year", "modelYear", "av-year")}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="av-plate" className={labelCls}>Number Plate</label>
                <input id="av-plate" {...FIELDS.addVehicle.plate} className={inputCls} value={f.plate} onChange={(e) => setF({ ...f, plate: e.target.value })} placeholder="BR26 PA 0000" />
              </div>
              <div>
                <label htmlFor="av-town" className={labelCls}>Town / Area</label>
                <input id="av-town" {...FIELDS.addVehicle.town} className={inputCls} value={f.town} onChange={(e) => setF({ ...f, town: e.target.value })} placeholder="e.g. Aurangabad" required />
              </div>
            </div>
            <div>
              <label htmlFor="av-district" className={labelCls}>District</label>
              <select id="av-district" className={inputCls} value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })}>
                {DISTRICTS.map((d) => (<option key={d} value={d}>{d}</option>))}
              </select>
            </div>
            <div className="flex flex-wrap gap-4 text-sm font-semibold text-[var(--text)]">
              <label className="flex items-center gap-2"><input type="checkbox" checked={f.ac} onChange={(e) => setF({ ...f, ac: e.target.checked })} /> AC</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={f.driverIncluded} onChange={(e) => setF({ ...f, driverIncluded: e.target.checked })} /> Driver Included</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={f.fuelIncluded} onChange={(e) => setF({ ...f, fuelIncluded: e.target.checked })} /> Fuel Included</label>
            </div>
            <div>
              <label htmlFor="av-toll" className={labelCls}>Toll / Parking Note</label>
              <input id="av-toll" {...FIELDS.addVehicle.tollNote} className={inputCls} value={f.tollNote} onChange={(e) => setF({ ...f, tollNote: e.target.value })} />
            </div>
            <p className="font-display text-sm font-bold text-[var(--text)]">Your Rent Slabs (you set the price — no agent)</p>
            <div className="grid grid-cols-2 gap-3">
              {num("0–50 km (₹)", "rate0to50", "av-r1")}
              {num("50–100 km (₹)", "rate50to100", "av-r2")}
              {num("100–200 km (₹)", "rate100to200", "av-r3")}
              {num("Per km after 200 (₹)", "ratePerKm", "av-r4")}
              {num("Full Day Rate (₹)", "fullDayRate", "av-r5")}
              {num("Night Halt (₹)", "nightHalt", "av-r6")}
              {num("Decoration Extra (₹)", "decorationExtra", "av-r7")}
              {num("Extra Hour (₹)", "extraHour", "av-r8")}
            </div>
            <button type="submit" className={bigBtn} disabled={add.isPending}>{add.isPending ? "Adding…" : "Add Vehicle — Go Live ✓"}</button>
          </form>
        )}
        <div className="mt-3 space-y-3">
          {myVehicles.length === 0 && <p className="text-sm text-[var(--dim)]">No vehicles yet. Add your first vehicle above.</p>}
          {myVehicles.map((v) => (
            <div key={v.id} className="flex items-center gap-3 rounded-3xl bg-[var(--surface)] p-3 ring-1 ring-[var(--border)]">
              {PHOTOS[v.photoKey] && <img src={PHOTOS[v.photoKey]} alt={v.name} className="h-14 w-[4.5rem] rounded-2xl object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-bold text-[var(--text)]">{v.name}</p>
                <p className="text-[12px] text-[var(--dim)]">{v.type} • {v.plate || "Plate —"} • <Stars value={v.rating} /> ({v.ratingCount})</p>
                <p className="text-[12px] text-[var(--dim)]">Full day {inr(v.fullDayRate)} • Blocked days: {v.blockedDates.length ? v.blockedDates.join(", ") : "none"}</p>
              </div>
              {!v.active && <span className="rounded-full bg-red-600 px-2 py-1 text-[11px] font-bold text-white">Blocked</span>}
            </div>
          ))}
        </div>
      </section>

      {myVehicles.length > 0 && (
        <section className="rounded-3xl bg-[var(--surface)] p-5 ring-1 ring-[var(--border)]">
          <SectionTitle>Availability — Block a Date</SectionTitle>
          <p className="mt-1 text-sm text-[var(--dim)]">Blocked dates cannot be booked by customers.</p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto_auto]">
            <div>
              <label htmlFor="blk-vehicle" className={labelCls}>Vehicle</label>
              <select id="blk-vehicle" className={inputCls} value={blockVehicle} onChange={(e) => setBlockVehicle(Number(e.target.value))}>
                <option value={0}>Choose vehicle…</option>
                {myVehicles.map((v) => (<option key={v.id} value={v.id}>{v.name}</option>))}
              </select>
            </div>
            <div>
              <label htmlFor="blk-date" className={labelCls}>Date</label>
              <input id="blk-date" type="date" className={inputCls} value={blockDate} onChange={(e) => setBlockDate(e.target.value)} />
            </div>
            <button type="button" aria-label="Block selected date" className="self-end rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40" disabled={!blockVehicle || block.isPending} onClick={() => block.mutate(false)}>Block Date</button>
            <button type="button" aria-label="Unblock selected date" className="self-end rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40" disabled={!blockVehicle || block.isPending} onClick={() => block.mutate(true)}>Unblock</button>
          </div>
        </section>
      )}

      <section>
        <SectionTitle>My Bookings & Earnings</SectionTitle>
        <div className="mt-3 space-y-3">
          {myBookings.length === 0 && <p className="text-sm text-[var(--dim)]">No bookings yet. When a customer books your vehicle, it will show here.</p>}
          {myBookings.map((b) => (<BookingCard key={b.id} b={b} viewer={owner} vehicles={vehicles} onChanged={() => {}} />))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Admin ---------------- */

function AdminPanel({ data }: { data: Bootstrap }) {
  const queryClient = useQueryClient();
  const [msg, setMsg] = useState("");
  const pending = data.users.filter((u) => u.role === "owner" && u.verificationStatus === "pending");
  const totalRent = data.bookings.filter((b) => !b.status.startsWith("cancelled")).reduce((s, b) => s + b.totalRent, 0);
  const platformEarned = data.bookings.filter((b) => ["upcoming", "confirmed", "trip_started", "completed"].includes(b.status)).length * 125;

  const setV = useMutation({
    mutationFn: async (args: { userId: number; approve: boolean }) => await api.setVerification(args),
    onSuccess: () => { setMsg("Verification updated."); void queryClient.invalidateQueries({ queryKey: ["bootstrap"] }); },
    onError: (e) => setMsg(e instanceof Error ? e.message : "Failed."),
  });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-950 to-violet-800 p-3 text-white"><p className="text-[11px] opacity-80">All Bookings</p><p className="font-display text-2xl font-bold">{data.bookings.length}</p></div>
        <div className="rounded-3xl bg-gradient-to-br from-fuchsia-600 to-rose-500 p-3 text-white"><p className="text-[11px] opacity-80">Rent Booked</p><p className="font-display text-xl font-bold">{inr(totalRent)}</p></div>
        <div className="rounded-3xl bg-gradient-to-br from-amber-500 to-orange-500 p-3 text-white"><p className="text-[11px] opacity-80">Platform Earned</p><p className="font-display text-xl font-bold">{inr(platformEarned)}</p></div>
      </div>
      {msg && <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{msg}</p>}

      <section className="rounded-3xl bg-[var(--surface)] p-5 ring-1 ring-[var(--border)]">
        <SectionTitle>Owner Verification Requests</SectionTitle>
        {pending.length === 0 && <p className="mt-2 text-sm text-[var(--dim)]">No pending requests. New owner verifications will show here.</p>}
        <div className="mt-3 space-y-3">
          {pending.map((u) => (
            <div key={u.id} className="rounded-2xl bg-[var(--surface-alt)] p-4">
              <p className="font-display font-bold text-[var(--text)]">{u.name} — {u.town}</p>
              <p className="text-sm text-[var(--dim)]">Mobile: {u.mobile} • Documents submitted: Aadhaar ✓ • RC ✓ • Driving Licence ✓ (document numbers stay private, never shown)</p>
              <div className="mt-2 flex gap-2">
                <button type="button" aria-label={`Approve verification of ${u.name}`} className="rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50" disabled={setV.isPending} onClick={() => setV.mutate({ userId: u.id, approve: true })}>Approve ✓</button>
                <button type="button" aria-label={`Reject verification of ${u.name}`} className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50" disabled={setV.isPending} onClick={() => setV.mutate({ userId: u.id, approve: false })}>Reject ✕</button>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[12px] text-[var(--dim)]">Demo seed: Vikash Singh (Muzaffarpur) is waiting for approval — approve him here, then login as owner 9811001004 to see the Verified badge.</p>
      </section>

      <section>
        <SectionTitle>All Bookings</SectionTitle>
        <p className="mt-1 text-sm text-[var(--dim)]">For cancelled / no-show bookings, assign a backup vehicle from the booking card.</p>
        <div className="mt-3 space-y-3">
          {data.bookings.map((b) => {
            const viewer = data.users.find((u) => u.role === "admin") as User;
            return <BookingCard key={b.id} b={b} viewer={viewer} vehicles={data.vehicles} onChanged={() => {}} />;
          })}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Main App ---------------- */

export function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [user, setUser] = useState<User | null>(null);
  const [bookingVehicle, setBookingVehicle] = useState<Vehicle | null>(null);
  const [sDate, setSDate] = useState(todayPlus(3));
  const [sTime, setSTime] = useState("06:00");
  const [sPickup, setSPickup] = useState("Aurangabad");
  const [sDrop, setSDrop] = useState("Patna");
  const [sType, setSType] = useState("All Types");
  const [sPeople, setSPeople] = useState(10);

  const boot = useQuery({
    queryKey: ["bootstrap", user?.id ?? 0],
    queryFn: () => api.getBootstrap({ viewerId: user?.id ?? 0 }),
  });
  const data = boot.data;
  const liveUser = user && data ? (data.users.find((u) => u.id === user.id) ?? user) : user;

  const searchKm = estimateKm(sPickup || "Aurangabad", sDrop || "Patna");
  const results = useMemo(() => {
    if (!data) return [];
    return data.vehicles
      .filter((v) => sType === "All Types" || v.type === sType)
      .filter((v) => v.seats >= sPeople)
      .sort((a, b) => b.rating - a.rating);
  }, [data, sType, sPeople]);

  const myCustomerBookings = data && liveUser?.role === "customer" ? data.bookings.filter((b) => b.customerId === liveUser.id) : [];

  const goLoginForBooking = () => {
    setTab("login");
  };

  const navBtn = (t: Tab, label: string) => (
    <button
      key={t}
      type="button"
      aria-label={`Go to ${label}`}
      onClick={() => setTab(t)}
      className={`flex-1 rounded-full px-2 py-2.5 text-[13px] font-bold transition-all duration-200 sm:text-sm ${tab === t ? "bg-white text-indigo-950 shadow-md" : "text-white/85 hover:bg-white/10 hover:text-white"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-10">
      <SafeAreaTopScrim backgroundColor="#1e1b4b" />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-br from-indigo-950 via-violet-900 to-fuchsia-800 pb-5 pt-safe shadow-lg shadow-indigo-950/20">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex items-center justify-between pt-4">
            <div>
              <p className="font-display text-2xl font-extrabold tracking-tight text-white">Easy<span className="text-amber-400">Booking</span></p>
              <p className="text-[12px] font-medium text-white/75">Bihar's direct vehicle booking — no agent, no extra charge</p>
            </div>
            {liveUser ? (
              <div className="text-right">
                <p className="text-sm font-bold text-white">{liveUser.name}</p>
                <p className="text-[11px] capitalize text-white/70">{liveUser.role} {liveUser.verified ? "• ✓ Verified" : ""}</p>
                <button type="button" aria-label="Logout" onClick={() => { setUser(null); setTab("home"); }} className="mt-1 rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold text-white">Logout</button>
              </div>
            ) : (
              <button type="button" aria-label="Go to login" onClick={() => setTab("login")} className="rounded-full bg-amber-400 px-4 py-2.5 text-sm font-bold text-indigo-950 shadow-md shadow-amber-500/30 transition-all duration-200 hover:brightness-105 active:scale-[0.98]">Login →</button>
            )}
          </div>
          <nav className="mt-4 flex gap-1 rounded-full bg-white/10 p-1 backdrop-blur" aria-label="Main">
            {navBtn("home", "🏠 Home")}
            {navBtn("bookings", "🎫 My Bookings")}
            {navBtn("owner", "🚐 Owner")}
            {navBtn("login", "👤 Login")}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4">
        {boot.isPending && <p className="py-16 text-center text-[var(--dim)]">Loading EasyBooking…</p>}
        {boot.error && (
          <div className="py-16 text-center">
            <p className="font-semibold text-rose-600">Could not load. Please try again.</p>
            <button type="button" aria-label="Retry loading" className={`${softBtn} mt-3`} onClick={() => void boot.refetch()}>Retry</button>
          </div>
        )}

        {data && tab === "home" && (
          <>
            {/* Hero + search */}
            <section className="eb-fade-up relative -mt-1 overflow-hidden rounded-b-[2rem] bg-gradient-to-br from-violet-700 via-fuchsia-600 to-rose-500 px-4 pb-6 pt-6 shadow-xl shadow-fuchsia-900/20 sm:mt-4 sm:rounded-3xl">
              <div className="grid items-center gap-4 sm:grid-cols-2">
                <div className="text-white">
                  <h1 className="font-display text-[26px] font-extrabold leading-tight sm:text-3xl">Book any vehicle directly from the owner.</h1>
                  <p className="mt-2 text-sm text-white/90">Wedding, tour, airport, outstation — any trip, any day. Owner's real price. Agent's extra charge — <b>finished</b>.</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[12px] font-bold">
                    <span className="rounded-full bg-white/20 px-3 py-1.5">✓ Verified Owners</span>
                    <span className="rounded-full bg-white/20 px-3 py-1.5">🛡️ Token Safe with Platform</span>
                    <span className="rounded-full bg-white/20 px-3 py-1.5">🚐 Backup Vehicle Promise</span>
                  </div>
                </div>
                <div className="hidden overflow-hidden rounded-3xl shadow-xl sm:block">
                  <img src={weddingImg} alt="Decorated wedding car ready for a baraat" className="h-44 w-full object-cover" />
                </div>
              </div>

              <form className="mt-5 rounded-3xl bg-white p-4 shadow-2xl shadow-indigo-950/25 ring-1 ring-black/5" onSubmit={(e) => e.preventDefault()} aria-label="Search vehicles">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="s-pickup" className={labelCls}>Pickup Place</label>
                    <input id="s-pickup" className={inputCls} value={sPickup} onChange={(e) => setSPickup(e.target.value)} placeholder="e.g. Aurangabad" />
                  </div>
                  <div>
                    <label htmlFor="s-drop" className={labelCls}>Drop Place</label>
                    <input id="s-drop" className={inputCls} value={sDrop} onChange={(e) => setSDrop(e.target.value)} placeholder="e.g. Patna" />
                  </div>
                  <div>
                    <label htmlFor="s-date" className={labelCls}>Date</label>
                    <input id="s-date" type="date" className={inputCls} value={sDate} min={todayPlus(0)} onChange={(e) => setSDate(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="s-time" className={labelCls}>Time</label>
                    <input id="s-time" type="time" className={inputCls} value={sTime} onChange={(e) => setSTime(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="s-type" className={labelCls}>Vehicle Type</label>
                    <select id="s-type" className={inputCls} value={sType} onChange={(e) => setSType(e.target.value)}>
                      {VEHICLE_TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="s-people" className={labelCls}>People</label>
                    <input id="s-people" type="number" min={1} max={60} className={inputCls} value={sPeople} onChange={(e) => setSPeople(Number(e.target.value))} />
                  </div>
                </div>
                <p className="mt-3 text-center text-sm font-semibold text-violet-700">Approx. distance: {searchKm} km — prices below are for this trip 👇</p>
              </form>
            </section>

            {/* How it works */}
            <section className="mt-6">
              <SectionTitle>How EasyBooking Works</SectionTitle>
              <div className="mt-3 grid gap-3 sm:grid-cols-4">
                {[
                  { e: "🔍", t: "1. Search & Compare", d: "See every owner's own price for your distance. No agent extra." },
                  { e: "💳", t: "2. Pay 10% Token", d: "Small token (demo UPI) makes the booking pakki. Numbers unlock." },
                  { e: "🔑", t: "3. OTP Trip Start", d: "Vehicle comes, you give the OTP, trip starts. Token goes to owner." },
                  { e: "🤝", t: "4. Pay 90% to Owner", d: "Rest of the rent goes directly to the owner. Rate your trip." },
                ].map((s) => (
                  <div key={s.t} className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-900/[0.08]">
                    <p className="text-2xl">{s.e}</p>
                    <p className="mt-1 font-display text-sm font-bold text-[var(--text)]">{s.t}</p>
                    <p className="mt-1 text-[13px] leading-snug text-[var(--dim)]">{s.d}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-500 p-4 text-white">
                  <p className="font-display font-bold">🛡️ Owner does not send the vehicle?</p>
                  <p className="mt-1 text-sm text-white/90">Full 10% token back to you + backup vehicle arranged + that owner is blocked. Owner confirms one day before your trip.</p>
                </div>
                <div className="rounded-3xl bg-gradient-to-br from-amber-500 to-rose-500 p-4 text-white">
                  <p className="font-display font-bold">Simple money rule — no confusion</p>
                  <p className="mt-1 text-sm text-white/90">Platform fee: ₹100 from owner + ₹25 from customer, from the token only. You cancel → token goes to owner. Owner's fault → token back to you.</p>
                </div>
              </div>
            </section>

            {/* Results */}
            <section className="mt-7">
              <div className="flex items-end justify-between">
                <SectionTitle>Vehicles for Your Trip</SectionTitle>
                <p className="text-sm font-semibold text-[var(--dim)]">{results.length} found</p>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((v, i) => (
                  <VehicleCard key={v.id} v={v} km={searchKm} index={i} onBook={(veh) => setBookingVehicle(veh)} />
                ))}
              </div>
              {results.length === 0 && (
                <p className="mt-3 rounded-3xl bg-[var(--surface)] p-5 text-center text-sm text-[var(--dim)] ring-1 ring-[var(--border)]">
                  No vehicle fits this search. Try "All Types" or fewer people.
                </p>
              )}
            </section>

            <p className="mt-8 text-center text-[12px] text-[var(--dim)]">EasyBooking Demo — all payments, OTPs and calls are simulated. No real money moves.</p>
          </>
        )}

        {data && tab === "bookings" && (
          <section className="mt-5">
            <SectionTitle>My Bookings</SectionTitle>
            {liveUser?.role === "customer" ? (
              <div className="mt-3 space-y-3">
                {myCustomerBookings.length === 0 && <p className="text-sm text-[var(--dim)]">No bookings yet. Go to Home and book your first vehicle!</p>}
                {myCustomerBookings.map((b) => (<BookingCard key={b.id} b={b} viewer={liveUser} vehicles={data.vehicles} onChanged={() => {}} />))}
              </div>
            ) : liveUser?.role === "owner" ? (
              <p className="mt-2 text-sm text-[var(--dim)]">You are logged in as an Owner — your bookings are in the <b>Owner</b> tab.</p>
            ) : liveUser?.role === "admin" ? (
              <p className="mt-2 text-sm text-[var(--dim)]">You are logged in as Admin — all bookings are in the <b>Admin Panel</b> (open it from the Login tab).</p>
            ) : (
              <div className="mt-3">
                <p className="mb-3 text-sm text-[var(--dim)]">Login as a Customer to see your bookings.</p>
                <LoginPanel onLogin={(u) => { setUser(u); }} />
              </div>
            )}
          </section>
        )}

        {data && tab === "owner" && (
          <section className="mt-5">
            {liveUser?.role === "owner" ? (
              <>
                <SectionTitle>Owner Dashboard — {liveUser.name}</SectionTitle>
                <div className="mt-3"><OwnerDashboard owner={liveUser} vehicles={data.vehicles} bookings={data.bookings} /></div>
              </>
            ) : (
              <div>
                <SectionTitle>Vehicle Owner Login</SectionTitle>
                <p className="mb-3 mt-1 text-sm text-[var(--dim)]">Owners: add your vehicle, set your own rent, get direct bookings.</p>
                <LoginPanel onLogin={(u) => setUser(u)} />
              </div>
            )}
          </section>
        )}

        {data && tab === "admin" && (
          <section className="mt-5">
            {liveUser?.role === "admin" ? (
              <>
                <SectionTitle>Admin Panel</SectionTitle>
                <div className="mt-3"><AdminPanel data={data} /></div>
              </>
            ) : (
              <div>
                <SectionTitle>Team Area</SectionTitle>
                <p className="mb-3 mt-1 text-sm text-[var(--dim)]">This area is only for the EasyBooking team. Use the small <b>Team Login</b> link at the bottom of the login box below and enter the team code.</p>
                <LoginPanel onLogin={(u) => setUser(u)} />
              </div>
            )}
          </section>
        )}

        {data && tab === "login" && (
          <section className="mt-5">
            {liveUser ? (
              <div className="mx-auto max-w-md rounded-3xl bg-[var(--surface)] p-6 text-center ring-1 ring-[var(--border)]">
                <p className="text-4xl">👋</p>
                <h2 className="mt-2 font-display text-xl font-bold text-[var(--text)]">Namaste, {liveUser.name}!</h2>
                <p className="mt-1 text-sm capitalize text-[var(--dim)]">Logged in as {liveUser.role} • {liveUser.mobile} {liveUser.verified ? "• ✓ Verified" : ""}</p>
                <div className="mt-4 grid gap-2">
                  {liveUser.role === "customer" && <button type="button" aria-label="Go to my bookings" className={bigBtn} onClick={() => setTab("bookings")}>My Bookings →</button>}
                  {liveUser.role === "owner" && <button type="button" aria-label="Go to owner dashboard" className={bigBtn} onClick={() => setTab("owner")}>Owner Dashboard →</button>}
                  {liveUser.role === "admin" && <button type="button" aria-label="Go to admin panel" className={bigBtn} onClick={() => setTab("admin")}>Admin Panel →</button>}
                  <button type="button" aria-label="Logout" className={softBtn} onClick={() => setUser(null)}>Logout</button>
                </div>
              </div>
            ) : (
              <LoginPanel onLogin={(u) => setUser(u)} />
            )}
          </section>
        )}
      </main>

      {bookingVehicle && data && (
        <BookingModal
          v={bookingVehicle}
          customer={liveUser?.role === "customer" ? liveUser : null}
          preset={{ date: sDate, time: sTime, pickup: sPickup, drop: sDrop, people: sPeople, purpose: "Wedding / Baraat" }}
          onClose={() => setBookingVehicle(null)}
          onNeedLogin={() => { setBookingVehicle(null); goLoginForBooking(); }}
        />
      )}
    </div>
  );
}
