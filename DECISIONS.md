# Arena: our decisions

What we agreed to build for the Hecho en Osa hackathon (demo day: **Dec 12**).
✅ = the team decided. 💡 = Claude's suggestion, used until we change it.

---

## 1. The app

- ✅ **Name:** Arena
- ✅ **Who it's for:** everyone, no age limit
- ✅ **Language:** Spanish and English, with an ES / EN switch
- 💡 Spanish is the language the app opens in.

## 2. Sign-up and profile

- ✅ **You must sign up to use the app.** No account = no app.
- ✅ **Sign-up:** first name + email + password.
- ✅ **We store only:** email, first name, quiz answers + skin type, burn logs.
- ✅ **Never:** photos, birthday, address, exact location.
- ✅ **"Delete my account and data"** button on the profile page.
- 💡 Forgot your password? A reset link is sent to your email.
- 💡 A **profile page** (not in our mockups yet) has: first name, skin type, "retake quiz", ES / EN, sign out, delete account.

## 3. Skin quiz

- ✅ **Six questions** (Dec 10: a skin-tone chart was added first). Each answer scores 0 (burns most) up to 4 or 5 (burns least).

| | Question | Answers (points) |
|---|---|---|
| 0 | **Skin-tone chart** (pick the closest of 6 tones, inside of your arm) | Very light 0 · Light 1 · Medium 2 · Olive/tan 3 · Brown 4 · Deep brown 5 |
| A | 30 minutes in the sun without sunscreen? | Always burn 0 · Usually burn 1 · Sometimes 2 · Rarely 3 · Never 4 |
| B | Do you tan? | Never, I just burn 0 · A little 1 · Medium 2 · Easily and deeply 3 · My skin is already deep brown 4 |
| C | Natural hair color? | Red 0 · Blonde 1 · Light brown 2 · Dark brown 3 · Black 4 |
| D | Eye color? | Light blue or grey 0 · Green or hazel 1 · Light brown 2 · Dark brown 3 · Very dark brown 4 |
| E | Freckles? | Lots 0 · Some 1 · A few 2 · None 3 |

- ✅ The eye-color answers show **real eye colors** (blue, grey, green, hazel, browns), not just skin tones.
- ✅ **Points → skin type** (may revisit later):

| Points (0–24) | 0–4 | 5–9 | 10–13 | 14–17 | 18–21 | 22–24 |
|---|---|---|---|---|---|---|
| Skin type | 1 | 2 | 3 | 4 | 5 | 6 |

The database is unchanged: it stores the **skin type** and the **5 original answers**. The skin-tone pick is used to work out the skin type but isn't stored by itself.

- ✅ **Burning wins:** "Always burn" = type 2 at most. "Usually burn" = type 3 at most.
- ✅ You can **retake** the quiz anytime. You **can't pick** a skin type yourself.

## 4. UV forecast

- ✅ First time: "Use my location?" If no, you **type a town**. The town is saved **only on your phone**.
- ✅ **3 days, hour by hour:** tabs for Today · Tomorrow · the day after.
- 💡 Data comes from **Open-Meteo** (free, no key).

## 5. Home page (top to bottom) ✅

1. "Hola, [first name]!" + your town
2. **UV right now**: big number, color, one line of advice. **UV 8+ = "Stay in the shade."**
3. Hour-by-hour UV chart you can tap
4. **"Plan my beach day"** button
5. **Expert interviews** (section 8)
6. Small line: "Not medical advice."

## 6. The sun plan (the heart of the app)

**You choose:**
- 💡 When you start (default: now) and **how long**: 1 hour · 2 hours · half day · all day
- 💡 **Color goal:** Just protect · Light glow · Some color

**The rule, step by step:**
1. **Base sun minutes per block** come from your skin type:

| Skin type | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Base minutes | 5 | 10 | 15 | 20 | 25 | 30 |

2. **Adjust for UV at that hour:** UV 0–2 → ×1.5 · UV 3–5 → ×1 · UV 6–7 → ×0.5 · **UV 8 or more → 0, shade only (always)**
3. **Adjust for your goal:** Just protect ×0.5 · Light glow ×0.75 · Some color ×1
4. **Adjust for your burn log** (section 7).
5. Round to 5 minutes. Under 5 minutes → shade instead. Never more than 30 minutes in a row.
6. The day repeats this pattern: **sun → shade 20 min → pool or sea 20 min → …**
7. **Sunscreen:** before the first sun block, every 2 hours, and after every swim.
8. ✅ Reminders appear **inside the plan** (e.g. "9:00 — reapply sunscreen"), not as phone notifications.

**Worked example:** skin type 2, UV 4 at 9:00, goal "Light glow", no burns yet → 10 × 1 × 0.75 = 7.5 → **10 minutes of sun**, then 20 minutes of shade, then 20 minutes in the pool.

**Always on the plan:** sunscreen reminders, "Not medical advice", and never the words "safe tan".

## 7. Burn log

- 💡 After a beach day: **Fine · A little pink · Red · Painful**
- 💡 It changes your next plan:
  - **Fine** 3 days in a row → sun blocks +10% (at most +30% in total)
  - **A little pink** → no change
  - **Red** → sun blocks −33%
  - **Painful** → no sun blocks at all until you log "Fine" again, plus "See a doctor if it blisters, you get a fever, or the pain won't stop."
- 💡 A **calendar** shows your last few weeks: fine / pink / red days in color.

## 8. Expert interviews

- 💡 They live in one file, `content/experts.json`, so we can add one without touching code.
- 💡 Each expert card has: **name, what they do, a short quote**, and optionally **a photo** and **a video link** (YouTube).
- 💡 On the home page: a row of cards you swipe sideways. Tap a card to see the full quote and the video.
- 💡 Placeholder cards until we have real interviews. First real one: **Lady Vitality**.

## 9. Look and feel (updated Dec 10)

- ✅ **Logo:** our coral clothesline drawing (bikinis on a line). It's also the **favicon** (the little tab icon), zoomed in on the bikini top.
- ✅ **New look, from our Pinterest board:** clean white pages like Pinterest, turquoise bikinis, hibiscus pink, pineapple, film-camera photos.
- **Colors:**
  - Shell white `#FFFAF7` (background) · White `#FFFFFF` (cards)
  - Logo coral `#DE5046` · Button coral `#C2392F`
  - Blush `#FDE8E2` · Hibiscus pink `#EE6F9F`
  - Bikini turquoise `#5CCBC6` (dark `#157873` for text)
  - Pineapple `#F5C451`
  - Text `#3D2320`
- **Fonts:** DM Serif Display (headings, magazine style) · Outfit (text) · Caveat (handwritten touches).
- **Details:** polaroid-style expert cards (white frame, slightly tilted), a light film-grain texture, rounded pill buttons.
- ✅ **Times** use am/pm (3:45 pm), never 24-hour time.
- ✅ **UV to the minute:** the home screen shows "UV right now · 3:47 pm". Open-Meteo gives one number per hour, so the app draws a straight line between hours to estimate each minute. The plan checks the UV every 15 minutes.
- **Safety choice:** the app shows the beach, sunsets and fruit, not tanned bodies, so it never looks like it promises a tan.

## 10. If we run out of time (cut in this order)

1. Expert **videos** (keep the quotes)
2. The **extra forecast days** (keep Today)
3. The **burn calendar** (keep the log itself)
4. **English** (keep Spanish)
5. "Use my location" (keep typing a town)

**Never cut:** sign-up, quiz, live UV, the plan, the burn log, the safety notes.

## 11. Gaps between the PRD and the mockups

- **Profile page:** in neither one. We need it for delete, retake, language and sign out (section 2).
- **Sign-up screen:** the mockup only has email. It now needs first name + email + password.
- **Progress view:** the PRD has it as a separate screen. In our mockups it's on the Log screen. 💡 We keep it on the Log screen.
- **Bonus features** from the PRD (clean products, home remedies, "Ask my skin coach" chat, "I got burned today" button) are not in the mockups. 💡 Only after all of the above works.
- **Half day** was missing from the mockups' time choices. Added.

## 12. How we work

- Commits come from the connected GitHub account (team co-author lines: later).
- Every build step goes straight to `main`, with a live link to test on our phones.
- Claude waits for our OK after each step.
