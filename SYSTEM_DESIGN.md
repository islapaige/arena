# Arena: system design

> Kept up to date after every build step, so it always matches the real code.
> Each section is written to fit on one slide.
>
> **Status (Dec 4):** all 8 build steps are coded and live. Login and saving use **Supabase** (tested: sign up → quiz → log out → log in → data still there; delete account works).

---

## 1. How Arena works, in one sentence

Arena asks how your skin reacts to the sun, checks the UV where you are, and gives you a sun / shade / pool plan that gets more careful every time you log a burn.

---

## 2. Architecture

```mermaid
flowchart LR
    phone["📱 Phone browser"] -->|opens| site["Arena website<br/>Next.js on GitHub Pages"]
    site -->|"sign up, log in,<br/>save quiz + burn logs"| supa["Supabase<br/>login + database"]
    site -->|"UV for the next 3 days,<br/>town search"| meteo["Open-Meteo<br/>free weather data"]
    repo["GitHub repo<br/>islapaige/arena"] -->|"every push to main:<br/>build + publish"| site
```

- **Phone browser:** the whole app runs on your phone. We have no server of our own.
- **GitHub Pages:** free hosting for our website's files.
- **GitHub Actions:** a robot that rebuilds the site every time we push code.
- **Supabase:** keeps accounts, quiz results and burn logs.
- **Open-Meteo:** gives the UV index, hour by hour, for any place on Earth.

---

## 3. User flow

```mermaid
flowchart TD
    A["Sign up<br/>first name, email, password"] --> B["Skin quiz<br/>skin-tone chart + 5 questions"]
    B --> C["Skin type 1–6"]
    C --> D["Home<br/>UV now + 3 days hour by hour"]
    D --> E["Plan my beach day<br/>sun / shade / pool / sunscreen"]
    E --> F["Beach day ☀️"]
    F --> G["Burn log<br/>fine · pink · red · painful"]
    G -->|"next plan adapts"| E
```

---

## 4. Our data

**Table `profiles`**: one row per person

| Field | Example | Why we need it |
|---|---|---|
| `id` | `a1b2…` | Links the row to the login |
| `first_name` | `Ceci` | "¡Hola, Ceci!" on the home page |
| `skin_type` | `2` | The plan's starting point |
| `quiz_answers` | `[0, 1, 1, 2, 1]` | The 5 behavior answers, so we can explain the skin type (the skin-tone pick counts toward the skin type but isn't stored) |
| `created_at` | `2026-12-03` | Added automatically |

**Table `burn_logs`**: one row per person per beach day

| Field | Example | Why we need it |
|---|---|---|
| `user_id` | `a1b2…` | Whose log it is |
| `day` | `2026-12-06` | Which beach day |
| `result` | `red` | Fine / pink / red / painful: changes the next plan |

**Login** (email + password) is handled by Supabase. The password is stored scrambled ("hashed"), and we never see it.

**What we chose NOT to collect:** photos, birthday, address, phone number, exact location. Your town is saved **only on your phone**. "Use my location" is rounded to about 1 km and never leaves the phone, except to ask Open-Meteo for the UV.

---

## 5. How the recommendation works

**Inputs:** skin type (1–6) · UV at each minute (Open-Meteo's hourly numbers, with a straight line drawn between hours) · when you arrive · how long you stay · your goal · your burn log

**The rule:**
1. **Base sun minutes** from skin type: 5, 10, 15, 20, 25, 30
2. **× UV:** UV 0–2 → 1.5 · UV 3–5 → 1 · UV 6–7 → 0.5 · **UV 8+ → 0 (shade only, always)**
3. **× Goal:** just protect 0.5 · light glow 0.75 · some color 1
4. **× Burn log:** red → ×0.67 · 3 "fine" days in a row → ×1.1 (never more than ×1.3) · painful → no sun at all until a "fine" day
5. Round to 5 minutes. Under 5 → shade. Never more than 30 minutes in a row.
6. Repeat: **sun → shade 20 min → pool 20 min → sunscreen**. Sunscreen also at the start and every 2 hours.
7. During shade, the UV is checked again every 15 minutes.

**Worked example:** skin type 2 · UV 4 at 9:00 · "light glow" · no burns
→ 10 × 1 × 0.75 × 1 = 7.5 → rounds to **10 minutes of sun**, then 20 minutes of shade, then 20 minutes in the pool, then sunscreen again.

**Same day at 11:00 am, UV 8:** → 10 × **0** = 0 → **shade** until the UV drops below 8.

The code is in `lib/plan.ts`.

---

## 6. Tech choices

| Tool | What it does | Why we picked it | Cost |
|---|---|---|---|
| **Next.js** | Builds our screens | Popular, great on phones, exports to plain files | Free |
| **TypeScript** | JavaScript with spell-check | Catches mistakes before users see them | Free |
| **GitHub** | Stores our code | All three of us share it | Free |
| **GitHub Pages** | Puts the site online | Free, easy link to share | Free |
| **GitHub Actions** | Builds and publishes on every push | Nothing to do by hand | Free |
| **Supabase** | Login + database | Free plan, built-in privacy rules | Free |
| **Open-Meteo** | UV forecast + town search | Free, no sign-up or key | Free |

**Total cost: $0.**

- **Static export:** the whole app becomes plain files (HTML, CSS, JavaScript) that any host can serve.
- **API:** a website that answers questions from other programs, like "what's the UV in Puerto Jiménez?"

---

## 7. Safety and privacy

- **UV 8 or higher always means shade.** No setting can change that.
- Every plan starts with **sunscreen**, and repeats it every 2 hours and after every swim.
- **"Not medical advice"** on every screen that gives advice.
- **"Painful"** in the burn log stops all sun and says **see a doctor if it blisters**, you get a fever, or the pain won't stop.
- We never say "safe tan". The plan says: *"No tan is 100% safe."*
- The quiz asks how your skin **behaves**, never about race.
- **Row Level Security:** a database rule so each person can only read and change their own rows.
- **"Delete my account and data"** erases everything at once.
- **Keys are never in the code.** They live in GitHub Actions secrets.
- **Test mode (backup):** if the Supabase keys are ever missing, the app saves only on the phone and shows a banner.

---

## 8. What we'd build next with more time

From our PRD's bonus list:
1. A **clean products** tab with Lady Vitality's recommendations
2. **Soothing home remedies** (aloe, cool showers), with "see a doctor if it blisters"
3. An **"Ask my skin coach"** AI chat that knows your skin type and burn history
4. An **"I got burned today"** button that changes the plan right away
5. **Reminders** as phone notifications
