# Arena: system design

> Kept up to date after every build step, so it always matches the real code.
> Each section is written to fit on one slide.
>
> **Status:** Step 2 of 8 done (setup and auto-deploy). The app shows a "coming soon" page.

---

## 1. How Arena works, in one sentence

Arena asks how your skin reacts to the sun, checks today's UV where you are, and gives you a sun / shade / pool plan that gets smarter every time you log how your skin did.

---

## 2. Architecture

```mermaid
flowchart LR
    phone["📱 Phone browser"] --> site["Arena website<br/>(Next.js on GitHub Pages)"]
    site -->|"sign in, save profile & burn logs"| supa["Supabase<br/>(login + database)"]
    site -->|"hourly UV forecast"| meteo["Open-Meteo<br/>(free weather data)"]
    github["GitHub repo<br/>islapaige/arena"] -->|"every push to main:<br/>build & publish"| site
```

- **Browser:** the app runs entirely on your phone. There's no server of our own.
- **GitHub Pages:** free hosting that serves our website's files.
- **GitHub Actions:** a robot that builds the site every time we push code.
- **Supabase:** stores accounts and data (coming in step 5).
- **Open-Meteo:** gives us the UV index for any place (coming in step 3).

---

## 3. User flow

```mermaid
flowchart TD
    A[Sign up: first name, email, password] --> B[Skin quiz: 5 questions]
    B --> C[Skin type 1–6]
    C --> D[Home: UV now + 3-day hourly forecast]
    D --> E[Plan my beach day: sun / shade / pool]
    E --> F[Beach day]
    F --> G[Burn log: fine / pink / red / painful]
    G -->|next plan adapts| E
```

---

## 4. Our data

*Coming in step 5 (login and saved profile).*

What we chose **not** to collect: photos, birthday, address, exact location, phone number.

---

## 5. How the recommendation works

*Coming in step 4.* The rule is written in [DECISIONS.md](DECISIONS.md), section 6.

---

## 6. Tech choices

| Tool | What it does | Why we picked it | Cost |
|---|---|---|---|
| **Next.js** | Builds our screens | Popular, works great on phones, and exports to plain files | Free |
| **TypeScript** | JavaScript with checks | Catches typos before users see them | Free |
| **GitHub** | Stores our code | All three of us share it | Free |
| **GitHub Pages** | Puts the site online | Free, and the link is easy to share | Free |
| **GitHub Actions** | Builds and publishes on every push | No manual steps, nothing to forget | Free |
| **Supabase** | Login + database | Free plan, built-in privacy rules | Free *(step 5)* |
| **Open-Meteo** | UV forecast | Free, no sign-up or key needed | Free *(step 3)* |

**Total cost: $0.**

- **Static export:** the whole app is turned into plain files (HTML, CSS, JavaScript) that any host can serve.

---

## 7. Safety and privacy

- Every screen that gives advice says **"Not medical advice."**
- We never say "safe tan".
- We'll collect only: email, first name, quiz answers and burn logs.
- Language choice is saved only on your phone.

---

## 8. What we'd build next with more time

From our PRD's bonus list: a clean products tab, soothing home remedies, an "Ask my skin coach" AI chat, and an "I got burned today" button.
