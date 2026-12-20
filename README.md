# RIVALRY: The Campus Wars ⚔️

> **st. Product Hackathon 2026 · Challenge 01: st. Arena**: *Beyond Winning. Build a Competitive Student Universe.*

**Your college. Your squad. Your territory. Your legacy.**

### 🎮 Play now: https://rivalry-campus-wars-hqng.vercel.app

RIVALRY turns st. Arena from a collection of games into a living campus war. Every college is a faction. Students play short skill battles to capture territories on a shared campus map. When your college loses ground, the **Revenge Protocol** gives you a reason to come straight back.

---

## 🎯 The problem

Students play a quick game, check the leaderboard and leave. There is:
- **no reason to return tomorrow**, because the game ends when the match ends
- **no bigger cause**, since individual scores don't connect to friends or college
- **no comeback path**, so losing feels like the end
- **no identity**: no reputation, titles or history to build

## 💡 Our answer

| st. Arena today | RIVALRY |
|---|---|
| A score on a leaderboard | Every point is **energy for your college's territory** |
| Losing = game over | Losing starts the **Revenge Protocol** (10 minutes, 2× energy) |
| Play alone | **Squads**, one-link **duels** and **tournaments** |
| Static profile | **Tiers, titles, streaks, personal bests, match history** |
| Nothing changes when you leave | The **war keeps going**, and you get a "while you were away" report |

## 🕹️ How to play

1. **Pick a gamer tag, an avatar and your college** (BVRIT, VNR, CBIT, CMR, MGIT).
2. Open the **War Room**: a hex map of 8 campus territories, each held by a college.
3. Tap a territory and **Attack**, **Defend** or **Reinforce** it by playing its challenge:

| Territory | Challenge |
|---|---|
| ⚡ Speed Zone · The Colosseum | **Reflex Rush**: tap glowing targets before they vanish (30s, combos) |
| 🧠 Brain Fortress · Old Library | **Pattern Lock**: repeat a growing light sequence |
| 🔢 Cyber District · Night Market | **Quick Calc**: pick the bigger expression, fast (40s, streaks) |
| ❓ Mystery Island | Random challenge, **2× energy** |
| 🔥 Streak City | Daily check-in, held by the most loyal college |

4. Your score becomes **energy**. The college with the most energy owns the territory.
5. Rival colleges keep attacking in real time. Hold your ground or take theirs.

## 🔁 Retention: why students come back tomorrow

| Mechanic | What it does |
|---|---|
| 🚨 **Revenge Protocol** | Lose a territory → red alert, 10-minute countdown, **2× energy** to strike back. Winning unlocks *Comeback King* + 150 coins + 150 XP |
| 🌍 **A persistent war** | Rival colleges keep fighting while you're away. Returning shows a **"While you were away"** report with what you lost |
| 🔥 **Daily streaks + shields** | Every 3-day streak earns a **shield** that protects the streak if you miss a day |
| 🎯 **Daily missions** | 3 fresh missions every day (play, earn energy, duel a friend) with XP and coin rewards |
| 💪 **Comeback fuel** | Losing still gives XP **and +20% energy on your next run**. Near-miss messages show how close you came |
| ⚔️ **One-link duels** | Send a link; your friend plays the **same seeded game** and has to beat your score. They can send revenge back |
| 🏆 **Tournaments** | 8-player brackets (QF → SF → Final), shareable codes, and a one-tap **rematch tournament** if you're knocked out |
| 👥 **Squads** | Squads of 3–5, MVP highlight, squad rankings, and a **Rally** button during Revenge Protocol |
| 🏅 **Identity** | Tiers (Bronze → Diamond), levels, 8 titles (*First Blood, Conqueror, Territory Defender, Comeback King, Duelist, Squad Leader, Champion, Loyal Warrior*), personal bests, match history |
| 📡 **Live feed** | Captures, attacks and revenges stream in as they happen |

## 🛡️ Fair play

- **Seeded games:** duels and tournament rounds use the same seed, so both players get identical targets, sequences and questions. It comes down to skill alone.
- **Time-boxed rounds**, validated scoring and combo rules sit inside the game engine.
- *Production next step:* server-side validation (re-simulating a run from recorded inputs and its seed) plus rate limits.

## 🛠️ Tech stack

| Layer | Tech |
|---|---|
| UI | **React 18** + **Vite**, **Tailwind CSS v4**, React Router |
| Graphics | SVG hex war map, CSS animations, `canvas-confetti` |
| Sound | Synthesized Web Audio effects (no audio files) |
| Game engine | Seeded RNG (mulberry32) for fair, reproducible rounds |
| State | React context + `localStorage` persistence, live world simulation |
| Sharing | Web Share API / clipboard / WhatsApp deep links |
| Hosting | **Vercel** (static SPA) |

> The prototype is fully client-side, so the demo link always works with no backend to fail. Other colleges, players and squads are **simulated demo data**.

## 📁 Structure

```
src/
  games/            ReactionGame, MemoryGame, LogicGame, shared HUD, bot scoring
  pages/            Landing, WarRoom, Play, Duel, Tournaments, Squad, Ranks, Profile
  components/       Layout (nav, Revenge banner, away report), WarMap, ChallengeSession, ResultScreen
  store/            GameContext: world simulation, XP, streaks, missions, titles
  data/world.js     Colleges, territories, tiers, titles
  lib/              Seeded RNG, sound, confetti, share helpers
public/             favicon, social preview image, web manifest
```

## 🚀 Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## 🎬 3-minute demo script

1. **Landing → Enter the war** → pick a tag, avatar and college.
2. **War Room**: show the map, standings, missions and live feed.
3. Tap an enemy territory → **Attack** → play **Reflex Rush** → result screen (energy, XP, title unlocked).
4. About 25 seconds later a rival attacks → **Revenge Protocol** banner with countdown → **Strike back** at 2× → *Comeback King* 🎉
   (Or use **Profile → Demo controls → Simulate a rival attack**.)
5. **Duel a friend** → share the link → a judge plays the same game on their phone.
6. **Tournaments** → create → play the quarterfinal → bracket updates.
7. **Squad** → create → invite and Rally.

## 🔮 What's next

- Real-time multiplayer with Socket.IO (live squad battles, spectating)
- Server-authoritative scoring and anti-cheat
- Weekly seasons with college trophies and st. rewards
- More games plugged into the same territory system, including existing st. games like Spell Path

## 👥 Team

A team of two at st. Product Hackathon 2026, ST HQ Madhapur, Hyderabad: a gamer who designed the game feel and rewards, and a developer who built the platform.

---
*College names are used as factions for the demo; all standings, players and squads shown are simulated.*
