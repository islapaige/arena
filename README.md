# Arena · Team 12 · Zero to Hero

Arena turns today's UV into a sun plan made for your skin, so beach lovers whose skin burns fast know when to tan, when to hide, and when to swim.

*dolce vita, no sunburn* · Arielle · Ceiba · Isla · Hecho en Osa 2026

## What we solve
Arena solves sunburn from guessing how long to stay in the sun for people who love the beach but burn fast. For example:

1. **The beach-weekend teen.** "This weekend we went to the beach and I was red." Arena checks today's UV and plans her beach day: sun, shade, the sea and sunscreen reminders.
2. **The person who burns in minutes.** Fair skin, freckles, burns before lunch. The quiz gives her skin type 1, and Arena says shade when the UV hits 8 or more. No guessing.
3. **The tourist on day one.** She just landed, still pale. She types "Ojochal", gets a careful plan, logs "a little pink", and tomorrow's plan gets shorter.

## How we built it
**Tools:** Claude Pro (connected to GitHub), Next.js, GitHub Pages, Supabase and the Open-Meteo API. Total cost: $0.

**What we gave the AI:** our PRD ([Sun-Safe-Tanning-App-PRD.pdf](Sun-Safe-Tanning-App-PRD.pdf)), our clickable mockups ([mockups/](mockups/index.html)), our Pinterest board ([inspirations/](inspirations/)), and our answers when Claude interviewed us before writing any code. Everything we decided is in [DECISIONS.md](DECISIONS.md).

**One thing the AI got wrong:** people could sign up, but their quiz and burn logs didn't save. Claude forgot to give users permission to save. We caught it by testing log out → log in, and fixed it.

## How it works inside
**What people see:** sign up → skin quiz → today's UV → sun plan → burn log. Plus expert tips (Lady Vitality) and DIY recipes, coming soon.

**The rules:**
- The quiz gives you a skin type from 1 (always burns) to 6 (never burns).
- Your skin type and the UV for each hour decide how many minutes of sun you get, then shade, then the sea, with sunscreen at the start and after every swim.
- **UV 8 or more always means shade.**
- Your burn log changes the next plan: red means shorter sun, painful means no sun until you log "fine" again.

**The data:** Supabase saves our users and their logins: first name, email, quiz answers and skin diary. Each person sees only their own. No photos, no address. We connected it ourselves.

**Where it lives:** online at https://islapaige.github.io/arena/. It updates by itself every time we push to `main`. Diagrams and tech details: [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md).

## What we learned and next steps
**Who tried it and what we changed:** [who tested it without our help, what confused them, what we changed]

**What works:** login, skin quiz, live UV for 3 days, the sun plan, the burn log, Spanish + English.

**What's still broken:** expert cards are placeholders until our interviews are in.

**What's next:** expert articles (Lady Vitality first), DIY recipes for after-sun, lessons on skin damage, and a guide to clean sun-care products.

> Arena is not medical advice. No tan is 100% safe.

## Try it
Live link: https://islapaige.github.io/arena/

How to run it on your computer:
1. Install [Node.js](https://nodejs.org) (version 20 or newer)
2. `git clone https://github.com/islapaige/arena.git`, then `cd arena`
3. `npm install`
4. Create a file called `.env.local` with your Supabase keys (see [SUPABASE_SETUP.md](SUPABASE_SETUP.md)):
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
   No keys? The app still runs in test mode and saves only on your device.
5. `npm run dev`, then open http://localhost:3000/arena

More: [add an expert interview](content/README.md) · [app screenshots](docs/screenshots/)
