# CHW Navigator — a week as a community health worker

A self-paced, choose-your-own-adventure web game for UICOMP **EquIMED** and **UMED** students. Each student plays **Rosa**, a community health worker, through one week with **Darnell Vance**, the patient from the EquIMED Discharge Escape Room. Every choice uses one of the ten CHW Core Consensus (C3) roles. At the hardest moments the story pauses and asks: *what would have helped you right here?* Those wishes become anonymous idea cards that build a shared **idea landscape** for the CHW of the Future summit, and export straight into the Kumu conceptual model.

Same stack as `discharge-escape`: a static site on **Firebase Hosting**, **Firestore** for data, **Firebase Auth** (anonymous for students, Google for facilitators).

| Screen | URL | Who |
|---|---|---|
| Home | `/` | everyone |
| Play | `/#/play/CODE` | students, on their own time (phone or laptop) |
| Facilitator console | `/#/host` | course director (Google sign-in) |
| Projector | `/#/board/CODE` | the room screen during debrief |

## How it works

**Cohorts, not live sessions.** The facilitator creates a cohort (for example “EquIMED M2 · Spring 2027”) and shares its 5-character code. Students play whenever they like; there is no clock. Closing the cohort stops new plays and ideas.

**The week (about 15 minutes).** Ten scenes from Monday’s referral to the day-30 check-in. Each choice is tagged with a C3 role and moves three meters:

| Meter | Meaning |
|---|---|
| Darnell’s trust | Does he believe Rosa is on his side? |
| Darnell’s stability | Meds, food, follow-up and coverage in place |
| Rosa’s energy | Her time and stamina, with 55 other clients |

Four endings: *still home and you’re still here*, *running on empty* (CHW burnout), *back in the ED*, and *holding on*. Random play rarely reaches the best ending; good CHW practice does.

**Six wish prompts** (the idea harvest) sit at the friction points: reaching a new client, the kitchen-table visit, benefits paperwork, food access, CHW workload and safety, and proving value. Wishes stay on the student’s device until they choose to share.

**Idea cards.** At the end, each wish becomes a card: a name, what it does, the **pillar** of the CHW of the Future model it strengthens (Sustainable financing, Workforce development, Digital enablement, Clinical–community integration, Evidence & innovation, or Wildcard), a **horizon** (could exist now, 1–3 years, moonshot), who uses it, and what kind of idea it is. Students can add open ideas too.

**Idea landscape.** A radial map: pillars are sectors, horizons are rings, and dot size shows stars. Each student can star up to five ideas.

## Anonymity

- No names are ever asked for. Students sign in anonymously (a random Firebase id).
- Idea documents have **no author field**, so an idea can’t be traced to a player.
- Program and year are optional and stored only on the play record, which only the facilitator can read.
- Firestore rules enforce field lists and lengths, create-only ideas, and a five-star limit.

## Facilitator console

- Copy the student link; open the projector view; close or reopen the cohort.
- **Where students went:** for every scene, the share of players who chose each option, colored by CHW role.
- **CHW roles used** across the cohort, and **ideas by barrier**.
- The live idea landscape and the idea list with star counts; **Hide** anything off-topic.
- **Ideas CSV** (everything, for analysis) and **Kumu export** (two CSVs, below).

## Kumu export

`kumu-elements-CODE.csv` holds one element per visible idea (type *Student idea*, with Pillar, Horizon, Story moment, Users, Tags, Votes) plus one *Barrier* element per story moment. `kumu-connections-CODE.csv` links each idea to its pillar (*expands*) and to the barrier that sparked it (*responds to*).

Pillar labels match the CHW of the Future conceptual model exactly, so if you import into that Kumu map (elements first, then connections), student ideas attach to the existing pillar elements. Kumu matches elements on Label + Type, so the pillar elements must have type *Pillar*, as they do in that map.

## Editing the story

Everything students read is in **`src/scenario.js`**: the characters, scenes, choices, role tags, meter effects, wish prompts, endings and debrief. Run `npm test` afterward. The tests check that every scene is reachable, every role is offered, every path ends with meters in range, and every ending is reachable.

> Program names, prices and routes are illustrative. The Prairie Bridge CHW Program is fictional.

## Rehearse with no setup (demo mode)

```bash
npm install
npm run dev          # http://localhost:5173
```

While `src/config.js` still says `REPLACE_ME`, the app runs in **demo mode**: data stays in your browser and tabs share it. Open `#/host` (demo sign-in accepts any click), create a cohort, then play in another tab at `#/play/CODE`.

## Connect Firebase (about 10 minutes)

1. **Create a new project** at [console.firebase.google.com](https://console.firebase.google.com), for example `chw-navigator`. Use a new project rather than `equimed-escape`: each project has one set of Firestore rules, and deploying these would replace the escape room’s.
2. **Register a web app** (Project settings → Your apps → Web) and paste its `firebaseConfig` into **`src/config.js`**. Put the project id in **`.firebaserc`**.
3. **Turn on sign-in:** Authentication → Sign-in method → enable **Anonymous** and **Google**.
4. **Create the database:** Firestore Database → Create database (production mode, `us-central1`).
5. **Check facilitator emails** in `ADMIN_EMAILS` (`src/config.js`) and `isAdmin()` (`firestore.rules`).
6. **Deploy:** `npm install -g firebase-tools`, `firebase login`, `npm run deploy`. Or push to GitHub with the `FIREBASE_SERVICE_ACCOUNT` secret and the `FIREBASE_PROJECT_ID` variable set, and the included workflow deploys on every push to `main`.

The free Spark plan easily covers a class.

## Project layout

```
src/scenario.js      story content (edit this)
src/engine.js        story engine: meters, endings, role tally (pure, tested)
src/landscape.js     radial idea-landscape SVG (pure, tested)
src/exporter.js      ideas CSV and Kumu CSVs (tested)
src/backend/         firebase.js (live) · local.js (demo), same interface
src/views/           home · play · host · board
firestore.rules      security rules
test/                npm test
```
