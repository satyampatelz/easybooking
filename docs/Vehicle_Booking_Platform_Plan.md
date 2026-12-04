# EasyBooking — Vehicle Booking Platform Poora Plan (Bihar)

**Idea by:** Satyam Patel (29 Nov 2026)
**Status:** Planning final — demo build ka go-ahead pending
**Ek line me:** Gaadi malik seedha customer se judega, beech wala agent aur uska extra margin khatm.

---

## 1. Problem kya hai

Bihar me gaadi book karne ke liye customer agent ke paas jata hai. Agent malik se rate **X** leta hai aur customer ko **X + kuchh extra** bolta hai. Customer ko asli rate pata nahi chalta, malik ko bhi poora paisa nahi milta, aur booking ka koi pakka record nahi hota — last time gaadi na aaye to customer phas jata hai.

## 2. Solution kya hai

Ek website/app jahan:
- **Gaadi malik** apni gaadi (Bus, Traveller, Innova, Fortuner, Scorpio, Bolero, Swift Dzire, sab types) khud add karega, apna rent khud set karega.
- **Customer** date aur jagah daal ke sab gaadiyon ka rate compare karke seedha book karega.
- Booking **kabhi bhi** ke liye hai — shaadi-baraat sirf ek example hai. Tour, airport/station, hospital, outstation, daily hire — sab chalega.

## 3. Final decisions (Satyam ke)

| # | Decision | Final |
|---|----------|-------|
| 1 | Contact number | **Show nahi hoga.** Number sirf token advance ke baad unlock hoga |
| 2 | Platform ki kamai | **Malik se ₹100 + Customer se ₹25**, har booking pe |
| 3 | Token advance | **Rent ka 10%**, UPI se platform ke paas safe rahega |
| 4 | Booking kab ke liye | **Kabhi bhi** — shaadi, tour, outstation, sab |
| 5 | Malik gaadi na bheje toh | Neeche wala 4-layer protection system |

## 4. Do login

### A. Gaadi Malik Login
- Mobile number + OTP se login (password ka jhanjhat nahi — Bihar ke malik ke liye asaan)
- Pehli baar **verification**: Aadhaar, gaadi ka RC, driving licence, gaadi ki photo, number plate
- Verification pass hone par **"Verified Malik" badge** milega — bina verification listing live nahi hogi

### B. Customer Login
- Mobile number + OTP se login
- Naam, mobile, pickup address

### C. Admin (Satyam)
- Malik verification approve/reject karna
- Dispute solve karna, backup gaadi assign karna
- Booking aur paisa ka poora record dekhna

## 5. Malik gaadi kaise add karega

Har gaadi ke liye ek form:
- Gaadi type (Bus 35/50 seater, Traveller 12/17/20, Innova, Fortuner, Scorpio, Bolero, Ertiga, Swift Dzire/Aura, Dulha gaadi/decorated car, etc.)
- Seat kitne, AC / Non-AC
- Gaadi ki photo (3–4 photo)
- Number plate, model year
- Apna area — district + block/town (gaadi kahan se milegi)
- Driver ke saath hai ya bina driver (default: driver ke saath)

### Rent slab — malik khud set karega
Malik distance ke hisaab se rate dega, jaise:
- 0–50 km: ₹___
- 50–100 km: ₹___
- 100–200 km: ₹___
- Uske baad per km: ₹___
- Full day rate: ₹___
- Night halt (raat rukna pade to): ₹___
- Extra: sajawat/decoration (shaadi ke liye) ₹___, extra ghanta ₹___

Har listing pe saaf likha dikhega: **Driver included hai, fuel included hai ya nahi, toll/parking alag lagega** — baad me jhagda nahi hoga.

### Availability
Malik calendar me band din mark karega (jis din gaadi booked hai ya kharab hai). Booked din pe customer us gaadi ko book nahi kar payega.

## 6. Customer booking kaise karega

1. Customer daalega: **Date, time, kahan se (pickup), kahan tak (drop), gaadi type, kitne log**
2. List dikhegi: photo, rate (us distance ka hisaab karke), seat, AC, Verified badge, rating
3. Customer gaadi chunege, **"Book karo"** dabayega
4. **10% token UPI se platform ko** dega — booking pakki
5. Token milte hi **dono ka number unlock** hoga — customer malik se, malik customer se baat kar sakega
6. Booking wale din gaadi aane par customer **OTP dega**, trip start hoga
7. Baaki **90% paisa customer seedha malik ko** dega (cash/UPI, trip ke baad)
8. Trip ke baad customer **rating/review** dega

## 7. Paisa ka flow (example)

Bus ka rent ₹20,000 hai to:
- Customer token dega: **₹2,000 (10%)** → platform ke paas safe
- Trip start (OTP) hone par platform token malik ko dega, apna hissa kaat ke:
  - Malik se platform fee: ₹100
  - Customer se platform fee: ₹25 (token me se hi kat jayega, alag se maangna nahi)
- Baaki ₹18,000 customer seedha malik ko dega
- **Platform ki kamai har booking pe: ₹125**

Chhoti gaadi ₹5,000 ki ho to token ₹500, platform ko wahi ₹125. Isliye shuru me fee kam rakhi hai — malik aur customer dono ko agent ke ₹2,000–5,000 margin ke saamne ye kuchh bhi nahi lagega, platform jaldi chalega.

## 8. Cancel aur refund rule

**Simple rule (Satyam final, 29 Nov):**

| Situation | Kya hoga |
|-----------|----------|
| Malik ki galti (cancel / gaadi nahi bheja) | Security token (10%) **customer ko wapas** + platform backup gaadi dega |
| Customer cancel kare | 10% token **free me malik ko** (gaadi roki thi, uska nuksan bhara) |
| Gaadi raste me kharab ho jaye | Malik doosri gaadi dega, nahi to bache hue distance ka paisa wapas |

## 9. Malik gaadi na bheje toh — 4-layer protection

1. **Verification pehle** — bina RC/Aadhaar/photo ke listing live nahi. Dhokha dene wala pehle hi ruk jayega.
2. **Token platform ke paas** — malik ko token tabhi milega jab customer OTP deke trip start karega. Gaadi nahi aayi to malik ko ek paisa nahi milega.
3. **Ek din pehle confirm** — platform malik ko message/call karega: "Kal gaadi bhej rahe ho na?" Malik ko Haan dabana padega. Jawab nahi = turant customer ko alert + backup gaadi dhundhna shuru.
4. **Phir bhi nahi aaya** — customer ko poora token wapas, platform aas-paas ke doosre malik ko emergency booking dega (same rate pe), aur us malik ki listing band + blacklist + rating zero.

Isse customer ka paisa bhi safe, usko gaadi bhi milegi. Aur imaandaar malik ko fayda — Verified badge aur achhi rating wale ko zyada booking milegi.

## 10. Bypass kaise rukega

- Number booking se pehle dikhega hi nahi — customer seedha call karke platform ko bypass nahi kar sakta
- Baat-cheet platform ke andar (chat/call button) se hogi, number token ke baad hi khulega
- Malik ko platform se hi booking milegi, isliye usko bhi bypass ka fayda nahi — bypass karega to rating aur agli booking dono jayengi

## 11. MVP (pehla version) me kya hoga

Pehle **website (phone pe app jaise khulegi)** banegi, Play Store app baad me:

1. Home page — search (date, pickup, drop, gaadi type)
2. Gaadi list + rate compare
3. Malik login + gaadi add form + rent slab
4. Customer login + booking + 10% token (demo me simulated, real UPI baad me)
5. Number unlock + OTP trip start
6. Malik dashboard — meri gaadiyan, meri bookings, meri kamai
7. Customer dashboard — meri bookings
8. Admin panel — verification approve, bookings dekhna
9. Rating/review

**Baad wale version me:** Live gaadi tracking, Play Store app, shaadi season special package, monthly report malik ke liye.

## 12. Launch plan

1. **Pehle ek district se shuru** (apna area — Aurangabad side), wahan ke 30–50 malik pehle onboard karo — gaadi bina customer nahi aayega, isliye malik pehle
2. Malik ko free me listing + photo khichne me madad — pehle 1 mahina platform fee ₹0 rakho taaki malik judein
3. Phir customer laao — shaadi wale ghar, tent house, hotel, station/airport ke paas prachaar
4. Shaadi season me sabse zyada booking aayegi — usse pehle malik ki list taiyaar rakho

## 13. Risks aur unka ilaaj

| Risk | Ilaaj |
|------|-------|
| Malik availability update nahi karega | Har booking pe auto-block + ek din pehle confirm system |
| Fake photo/rate deke malik dhokha dega | Verification + rating + pehli galti pe listing band |
| Customer fake booking karega | 10% token — bina token booking pakki nahi |
| Fuel/toll pe jhagda | Listing pe pehle se saaf likha: kya included, kya alag |

## 14. Final decisions (29 Nov)

1. Platform ka naam: **EasyBooking**
2. Demo ki language: **Simple English** (UI labels/buttons/headings sab simple English me)
3. Demo ka design: **Premium colorful, high graphics** — maximum mehnat dikhni chahiye, quality top ho, lekin use karna simple rahe (bade easy button)

*(Security wala point final ho gaya — 10% token hi security hai: malik ki galti toh customer ko, customer cancel kare toh malik ko.)*

---

*Ye plan Satyam ke final decisions (number hide, ₹100+₹25, 10% token, kabhi-bhi booking) pe bana hai. Demo build iske baad hoga, Satyam ke go-ahead pe.*
