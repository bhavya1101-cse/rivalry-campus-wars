# RIVALRY: The Campus Wars ⚔️

> **st. Product Hackathon 2026 · Challenge 01: st. Arena**: *Beyond Winning. Build a Competitive Student Universe.*

**Your college. Your squad. Your territory. Your legacy.**

### 🎮 Play now: https://rivalry-campus-wars-hqng.vercel.app

## ✅ What's real and what's simulated

| Real (multiplayer, via our Socket.IO server) | Simulated (prototype) |
|---|---|
| **Live Duel Rooms**: 2 players see each other, ready up, play the same seeded round at the same moment, watch each other's live score, and the server decides the winner | Rival colleges attacking the map (AI bots) |
| **Squads**: real members, online dots, live squad energy, Rally alerts to every member's phone | Other students on the leaderboards |
| Online player count | Sponsor ad (3s demo) |
| Your own points, XP, streaks, titles and history (saved on your device) | Tournament opponents (bots) |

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

1. Pick a gamer tag, an avatar and one of **12 Hyderabad colleges**: BVRIT, VNR VJIET, CBIT, GRIET, JNTUH, Vasavi, MGIT, CVR, KMIT, SNIST, MREC, CMR.
2. Open the **War Room**: a hex map of 10 territories, each held by a college.
3. Tap a territory → choose a **match pot** → **Attack / Defend** by beating the rival champion's score:

| Territory | Game |
|---|---|
| ⚡ Speed Zone · The Colosseum | **Reflex Rush**: 18s, hit green targets, dodge 💣 bombs (−40, screen shake), 2X/3X combos |
| 🧠 Brain Fortress | **Pattern Lock**: repeat a growing light sequence |
| 💣 Bomb Vault | **Blind Defuse**: the timer glitches to `?.??` at 1.20s, so you cut the wire at exactly 3.00s by counting in your head (3 wires) |
| 🤡 Chaos District | **Campus Troll Test**: 75% Attendance Panic, Fake Ad Sniper, Reverse Psychology (5s each) |
| 🔢 Old Library | **Quick Calc**: pick the bigger expression, fast |
| 🎨 Neon Hall | **Color Trap**: tap the ink colour, not the word (25s) |
| 🔍 Hostel Maze | **Number Hunt**: tap 1, 2, 3… in order on a scrambled grid (30s) |
| ❓ Mystery Island | Random game, **2× energy** |
| 🔥 Streak City | Daily check-in |

A **live ghost bar** races your score against the rival's during every battle, and rivals can hit you with **sabotage curses** (Screen Flip or a fake iOS "Low Battery" alert).

## ⭐ Territory levels (so it never gets boring)

Every territory has **5 levels**: Recruit → Cadet → Warrior → Elite → Legend. Win at your highest level to unlock the next one. Higher levels have:
- a **harder game**: faster targets and more bombs, faster sequences, a timer that hides earlier, harder sums, faster attendance drain
- a **tougher rival** (+15% target per level)
- **more reward**: +25% energy and +20% XP per level

Stars on the map show your level in each territory. The Colosseum always starts one level harder.

## 📚 Tutorials (inspired by BEYND Arena)

- The **home page** explains the game flow and has **text and picture tutorials for all 8 territories**.
- A **Learn** hub shows "x/8 done", and each tutorial has a **practice round with nothing at stake**. Finishing all 8 gives +300 PTS.
- Every battle's start screen has a **"How to play"** dropdown with the territory's picture and rules.
- The territory card nudges new players: "New here? Learn it first".

## 📅 Today's Run (daily challenge)

**The same 5 rounds for everyone, new every midnight** (seeded by date). You race the "Hyderabad average", earn +100 PTS per round and a **+500 bonus** for finishing all 5, and build a run streak.

## 🪙 Points economy

| Pot | Normal battle (each side stakes 50%) | Revenge battle (each side stakes 25% + 2× bonus) |
|---|---|---|
| 1,000 | stake 500 → win 1,000 | stake 250 + 500 bonus → win 1,000 |
| 2,000 | stake 1,000 → win 2,000 | stake 500 + 1,000 bonus → win 2,000 |
| 5,000 | stake 2,500 → win 5,000 | stake 1,250 + 2,500 bonus → win 5,000 |
| 10,000 | stake 5,000 → win 10,000 | stake 2,500 + 5,000 bonus → win 10,000 |

- **Revenge needs consent:** the rival must accept. If they decline, the match is cancelled, nobody loses PTS, and the rival gets a **"Challenge Dodged"** tag with a cooldown.
- **Never a dead end:** with 0 PTS or too few for a stake, a recovery modal offers a **3s sponsor ad (+250 PTS)**, which is exactly enough for a 1K revenge battle, or **daily rewards**.
- **7-day login ladder:** 100 → 150 → 250 → 400 → 600 → 800 → **1,500**. It's loss-safe: a missed day pauses the ladder instead of resetting it.
- Duels carry the pot in the link. Tournaments have a buy-in (50% of the pot); the champion takes the full pot and the finalist gets the buy-in back.

## 🛡️ FairPlay Sentinel (anti-cheat)

- Detects **tab switching** (`visibilitychange`) and **auto-clicker speed** (5 taps in under 140ms) during live matches.
- When triggered: the match freezes, the score is voided, the stake is forfeited, the Dynamic Island shows a red alert with a siren, and a flag is logged.
- The **FairPlay Trust Score** (out of 100) and recent flags are shown on the Profile.
- Duels and tournaments use **seeded rounds**, so everyone gets identical targets, sequences and questions.

## 🔁 Retention

| Mechanic | Why players come back |
|---|---|
| 🚨 Revenge Protocol | Lose a territory → Dynamic Island alert, 10-minute countdown, half-stake revenge with a 2× bonus |
| 🌍 Persistent war | Rivals keep attacking while you're away, and you get a "While you were away" report |
| 📅 7-day rewards + streak shields | Daily reasons to open the app, and missing a day doesn't punish you |
| 🎯 Daily missions | Fresh goals every day with PTS and XP rewards |
| 💪 Comeback fuel | Losses still earn XP and +20% energy on the next run, with near-miss messages |
| ⚔️ Duels, 🏆 tournaments, 👥 squads | Social invites by link, with squad rally during revenge |
| 🏅 Identity | Tiers, levels, 8 titles, personal bests, history, campus rank |

## 📊 Leaderboards (3 tabs)

1. **Colleges:** rank, territories, total energy, active squads, a **fairness-adjusted score** (capped top-player average plus energy per squad, so smaller colleges can win) and a live momentum trend. Tap a college to open its board.
2. **Campus:** pick any of the 12 colleges and see students with branch and year, energy, streak, revenge wins and title. A **"You are #N"** banner shows the gap to the next rank, with 1-click **Invite to Squad**.
3. **All Hyderabad:** top players across all colleges with college badges and 1-click **Duel**.

## 🎨 Design

A dark iOS "liquid glass" look: an animated aurora mesh background, frosted glass cards (`backdrop-filter: blur saturate(180%)`), 24–28px corners, spring-bounce presses, and an **iOS Dynamic Island** that expands for revenge alerts, captures, rewards, sabotage and anti-cheat. Synthesized Web Audio SFX, with a **mute toggle** in the header.

## 🛠️ Tech stack

| Layer | Tech |
|---|---|
| UI | **React 18** + **Vite**, **Tailwind CSS v4**, React Router |
| Graphics | SVG hex war map, CSS animations, glassmorphism, `canvas-confetti` |
| Sound | Synthesized Web Audio effects (no audio files) |
| Game engine | Seeded RNG (mulberry32) for fair, reproducible rounds |
| State | React context + `localStorage` persistence, live world simulation |
| Sharing | Web Share API / clipboard / WhatsApp deep links |
| Real-time | **Socket.IO** server (Node/Express) on Render |
| Hosting | **Vercel** (frontend) + **Render** (server) |

> Frontend on **Vercel**; real-time server (`server/`, Express + Socket.IO, in-memory rooms and squads) on **Render**: https://rivalry-campus-wars.onrender.com. The client starts on HTTP polling and upgrades to WebSocket, so it works on restricted campus Wi-Fi.

## 📁 Structure

```
src/
  games/            ReactionGame, MemoryGame, LogicGame, ChaosGame, VaultGame, shared HUD, bot scoring
  pages/            Landing, WarRoom, Play, Duel, Tournaments, Squad, Ranks, Profile
  components/       Layout (Dynamic Island, rewards/ad/recovery modals), WarMap, ChallengeSession (pots, ghost bar, curses, anti-cheat), ResultScreen
  store/            GameContext: world simulation, points economy, revenge consent, FairPlay, streaks, missions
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

1. **Enter the war** → pick a tag, avatar and college (12 options).
2. **War Room** → tap an enemy territory → pick a **2K pot** → play **Reflex Rush** (watch the ghost bar and dodge the bombs) → result shows the **+PTS pot**.
3. About 25 seconds later the **Dynamic Island** expands: *"CVR took Speed Zone — Revenge Protocol."* Tap it → the rival **accepts** → half-stake revenge battle → *Comeback King*.
4. Play **Bomb Vault** (cut at 3.00s blind) or **Chaos District** for a laugh.
5. **Profile → Demo controls:** *Simulate cheat alert* (siren plus FairPlay alert) → *Drain to 0 PTS* → start a battle → recovery modal → **watch ad +250** → you can afford a 1K revenge again.
6. **Ranks** → Colleges → tap BVRIT → campus board ("You are #N") → All Hyderabad → **Duel** a rival.

## 🧲 Retention roadmap (next ideas)

| Idea | Why it brings students back |
|---|---|
| **Seasons** (4 weeks) with a college trophy and a season pass | A fresh start and a long-term goal |
| **Arena Live**: a big-screen fest mode where the whole hall plays on phones | Turns college fests into RIVALRY events |
| **Ranked duels** with a rating (ELO) | Fair matches against players of similar skill |
| **Revenge push notifications** ("CVR just took Speed Zone") | Pulls players back at the exact emotional moment |
| **Weekly college vs college finals** every Sunday | An appointment to come back to |
| **Cosmetics**: avatar frames, map skins, victory emotes | Identity and status without pay-to-win |
| **Mentor bonus**: senior + junior squads earn extra energy | Builds real campus community |
| **Streak repair** via a friend's referral | Social rescue instead of a lost streak |
| **New territories** (e.g. Spell Path, BrainSprint) plugged into the same level system | Endless content on one framework |

## 🔮 What's next

- Real-time multiplayer with Socket.IO (live squad battles, spectating)
- Server-authoritative scoring and anti-cheat
- Weekly seasons with college trophies and st. rewards
- More games plugged into the same territory system, including existing st. games like Spell Path

## 👥 Team (Bhavya Sri & teammate)

A team of two at st. Product Hackathon 2026, ST HQ Madhapur, Hyderabad: a gamer who designed the game feel and rewards, and a developer who built the platform.

---
*College names are used as factions for the demo; all standings, players and squads shown are simulated.*
