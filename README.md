# IT QUEST: The IT Apprentice 🛡️

A gamified IT learning web app for BSIT students preparing for OJT. You learn **computer troubleshooting, networking, SQL, Python, and QA testing (manual QA to Playwright automation)** by *doing*: simulations, real SQL queries, real Python code, real Playwright-style tests, and realistic support tickets.

> Everything runs **locally in your browser**. No account, no backend, and no paid API.

---

## 1. How to run it (Visual Studio Code)

1. **Install Node.js** if you don't have it yet. You need **Node.js 20.19+ or 22.12+** (LTS recommended): <https://nodejs.org>
   - Check it in a terminal: `node -v`
2. **Open the project folder in VS Code:** *File → Open Folder…* → choose the `IT QUEST - WEBAPPDEV` folder (the one that contains `package.json`).
3. **Open a terminal:** *Terminal → New Terminal* (or ``Ctrl + ` ``).
4. Install the dependencies:
   ```bash
   npm install
   ```
   At the end of the install, `scripts/copy-pyodide.mjs` automatically copies the Python runtime (Pyodide) into `public/pyodide/`, so Python works even **offline**.
5. Start the development server:
   ```bash
   npm run dev
   ```
6. **Open the local URL** shown in the terminal (usually <http://localhost:5173>).

To stop the server, press `Ctrl + C` in the terminal.

## 2. Production build

```bash
npm run build     # type-check (tsc) + production build into dist/
npm run preview   # serve dist/ to test the production build (http://localhost:4173)
```

The `dist/` folder contains only static files. You can host it on any static host, but it must be served over **http/https** (the Python Web Worker does not work if you just open `index.html` from `file://`).

Other commands:

```bash
npm run typecheck   # TypeScript check only
```

---

## 3. What's in the app

### Seven phases (learning worlds)

| Phase | World | Contents |
|---|---|---|
| 1 | **IT Quest HQ** | Dashboard and game progression, the IT technician mindset, asking users the right questions, ticket priority (impact + urgency). Mission: your first printer ticket. |
| 2 | **IT Support Office** | Hardware (CPU, RAM, storage, motherboard, GPU, PSU), a simulated **Task Manager**, a simulated **Device Manager**, the 7-step troubleshooting process, Windows Updates and drivers. Mission: 3 support tickets. |
| 3 | **Network Operations Center** | Networking fundamentals (LAN/WAN, router, switch), IP addresses (private/public, gateway, subnet mask), DNS and DHCP, a simulated **terminal** (`ipconfig`, `ipconfig /all`, `ping`, `nslookup`, `tracert`…), and the **Network Builder**. Mission: "Connected to Wi-Fi but no websites!" |
| 4 | **Database Investigation Lab** | Database fundamentals, SELECT/WHERE, operators (`=`, `>`, `<`, `AND`, `OR`, `LIKE`), INSERT/UPDATE/DELETE, primary and foreign keys, JOIN. **Real SQL** (SQLite). Mission: 5 business questions. |
| 5 | **Automation Workshop** | Variables and data types, if/elif/else, for/while loops, functions, and a calculator project with input validation and division-by-zero handling. **Real Python** (Pyodide). Mission: 3 automation tickets + a code review. |
| 6 | **Your First Day as an IT Technician** | Final IT support simulation: a slow PC (malware), no internet (DHCP), a DNS problem, a database request, and a Python automation script. Ends with a **Performance Report** and an **OJT Readiness Assessment**. |
| 7 | **QA Testing Lab** | A full course from **manual QA to test automation with Playwright**: what QA does (STLC, test levels and types, the 7 principles), test scenarios and test cases, test design techniques (equivalence partitioning, boundary values, decision tables, state transitions), bug hunting and bug reports (severity vs priority), test plans, regression, and Agile QA. Then automation: meet Playwright, locators and actions, web-first assertions, hooks, and the Page Object Model. Practice on **ShopLite**, a demo store with a buggy release candidate. Mission: *Release Day* — find the bugs, decide go/no-go, and write Playwright tests that catch them. Opens right after Phase 1, so you can study it alongside the other phases. |

In total: **31 lessons + 7 missions (23 tickets)**, plus **31 sets of lesson study notes** and **39 handbook topics** in the Lesson Hub.

### Lesson Hub and Handbook

The **Lesson Hub** (sidebar → *Lesson Hub*) is your study library:

- **Lesson notes:** every lesson you finish is saved here with its key takeaways, the concept, a *Deep dive* with extra study notes, every challenge with the explanation of the right answer, and a model explanation. The same Deep dive is also available (optional) inside each lesson's Understand step.
- **Handbook topics:** 39 extra articles that cover what you need to know for OJT beyond the lessons. They open when you unlock their phase:
  - *Phase 1:* talking to users, security and the Data Privacy Act, an OJT survival guide, IT careers.
  - *Phase 2:* boot problems and BSODs, a Windows tools cheat sheet, storage and backups, malware, printers and peripherals, accounts and Active Directory, hardware safety.
  - *Phase 3:* OSI/TCP-IP, ports and protocols, cables and Wi-Fi, MAC/ARP/VLAN/NAT, network security.
  - *Phase 4:* SQL cheat sheet, creating tables, normalization and ERDs, database safety and SQL injection, real-world DBMS tools.
  - *Phase 5:* lists and dictionaries, string parsing, errors and debugging, files/CSV/JSON/dates, Python for IT automation.
  - *Phase 6:* troubleshooting playbooks, escalation and ITIL basics, interview questions with model answers, an OJT readiness checklist, an A–Z glossary.
  - *Phase 7:* QA careers and certifications (ISTQB), setting up Playwright on your PC (config, CLI, VS Code extension, GitHub Actions), a Playwright cheat sheet, API testing basics (Postman), QA document templates, Jira for testers (JQL), non-functional testing (accessibility, performance, security, compatibility), QA interview questions with model answers.
  - Most topics end with a *Check yourself* section (questions with hidden answers).
- **Case files:** after you complete a mission, its tickets are saved with the evidence, the correct reasoning, and the resolution.
- **Search** across everything, and **Try it** buttons that open any SQL, Python, or Playwright example in its playground.

With **Free Roam** on, all lesson notes and handbook topics can be read; case files still open only after the mission, because they contain the answers.

### The learning cycle of every lesson

**Scenario → Explore → Understand → Experiment → Challenge → Explain → Feedback → Apply**

- **Explore:** an initial guess with no penalty; it is revisited in the Feedback step.
- **Experiment:** a hands-on tool (simulation, SQL, Python, the ShopLite demo store, or the Playwright runner) with experiment goals.
- **Challenge:** many kinds: scenario choices, ordering, classification, real SQL queries, real Python code with hidden tests, Playwright tests (graded on a working build *and* on a buggy build: your tests must fail when the feature is broken), bug hunts, terminal investigations, and simulation tasks (e.g. "end the malicious process"). Hints are progressive; the answer can only be revealed after 3 wrong attempts.
- **Explain:** the learner's own explanation, checked with a transparent rubric (key concepts + minimum length).
- **Feedback:** score, weak concepts, and a review of the explanation.
- **Apply:** a new scenario to test whether you can transfer what you learned.

### Missions / support tickets

For each ticket: read the report → ask the user questions → inspect evidence with the tools (a minimum number of relevant findings is required before you can diagnose) → diagnosis → fix → **verify** → explain/document. Inspecting irrelevant evidence, wrong answers, and hints lower the score.

### Game system

- **XP and levels** (12 level titles), **coins**, **23 achievement badges**, **3 daily missions** (reset every day), a **learning streak**, unlockable worlds, and celebrations (level up, world unlock, mission complete).
- **Anti-XP-farming:** XP and coins are based on your performance score. When you replay a lesson or mission, you only earn the **improvement** over your best score. If your score does not go up, you get no XP. Daily missions count *distinct* SQL queries/Python programs/Playwright runs/commands, so spamming the same query does not work.
- **Mastery tracking** per concept and skill, based on mistakes, hints, and whether the answer was revealed.
- **Cosmetic avatar shop** that uses coins. No real money, no gambling mechanics.

### Screens

Dashboard · Learning Worlds (map) · World/Phase overview · Lesson · Mission · Lesson Hub (lesson notes, handbook topics, case files, search) · Simulation Labs (free play: Task Manager, Device Manager, Windows Update, Ticket Triage, Terminal + 6 "mystery network" cases, Network Builder, IP Explorer, DNS/DHCP visualizer, Hardware Explorer, ShopLite Test Sandbox, Bug Hunt, Test Case Designer) · SQL Playground · Python Playground · Playwright Playground · Achievements · Profile (stats + avatar shop) · Skills Report (mastery, weak/strong concepts, final OJT report) · Settings.

### Settings

Reduced motion (System / Reduce / Normal), larger text, celebrations on/off, **Free Roam** (unlock everything for review), **export/import of the save file (.json)**, and **reset progress** (with confirmation; you have to type `RESET`).

---

## 4. How execution works (honest notes)

| Feature | Real or simulated? | Details |
|---|---|---|
| **SQL** | ✅ **Real** | SQLite compiled to WebAssembly (**sql.js**). Queries really run against the sample *Bayanihan Corp* database (6 tables: departments, employees, projects, assignments, assets, tickets). SQL challenges are graded by **comparing the result of your query with the result of a reference query** on a fresh copy of the database. There is a "Reset database" button. |
| **Python** | ✅ **Real** | CPython 3.14 on WebAssembly (**Pyodide**), running in a **Web Worker**. The runtime is bundled with the project (`public/pyodide/`), so no code is sent to any server and it works offline. Coding challenges are graded with **hidden test cases** (different inputs, not just the example). |
| **Playwright tests** | ✅ **Real code, browser-based runner** | Your TypeScript test code really runs (compiled with **sucrase**) and really drives the ShopLite page you see. The runner is a re-implementation of the most-used part of the `@playwright/test` API with the same names and behavior: `getByRole/Label/Text/Placeholder/TestId`, `filter`, `first/nth`, strict mode, auto-waiting actions, web-first assertions that retry, `describe`, hooks, `test.step`. It is **not** the real Playwright: it does not control Chromium/Firefox/WebKit, and there are no traces, screenshots, network mocking, API `request`, or parallel workers. The handbook topic *Setting Up Playwright on Your PC* explains how to move your tests to a real Playwright project. Labeled "PLAYWRIGHT-STYLE RUNNER" in the app. |
| ShopLite demo store | 🧪 **Demo app** | A fake online store that runs only in your browser (no real orders, accounts, or payments). The release candidate build has 9 planted defects for bug hunting. |
| Task Manager, Device Manager, Windows Update | 🧪 **Simulation** | Made-up data for practice. It does **not** read or change your real Windows. Labeled "SIMULATION" in the app. |
| Terminal (`ipconfig`, `ping`, `nslookup`, `tracert`) and network tools | 🧪 **Simulation** | Realistic output based on a simulated network state. It does **not** run on your real OS or network. |
| Explanation checker | Rubric-based, **not AI** | Checks whether the key concepts are mentioned and whether the answer is long enough. Transparent: it shows which concepts you mentioned and which are missing. |

### Limitations

- **Python:** standard library only (no `pip install` of other packages). `input()` reads its answers from the "Program input (stdin)" box, one line per `input()`, because the browser console is not interactive. Code that runs longer than **5 seconds** (e.g. an infinite loop) is stopped automatically and the Python engine restarts. The first run is a bit slow (~5 seconds) while the runtime loads.
- **Explanation checker:** it is keyword-based, so it can be fooled by just listing keywords, and it can miss a correct explanation that uses different words. That is why a model answer is shown for comparison after 2 attempts.
- **Progress in the middle of a lesson or mission:** progress is saved only when a lesson or mission is *finished*. If you refresh the page halfway through, you start that lesson or mission over.
- **Playwright runner:** see the table above. Assertion timeouts are 2 seconds (real Playwright: 5 seconds). Tests are one file; you cannot `import` page objects from other files, so write them in the same file. Unsupported APIs show a friendly error message.
- **Bug Hunt:** a report is verified when you reproduced a planted defect in that area during this session and your title/actual result describe it (keyword matching, not AI).
- **Storage:** progress lives in the browser's `localStorage`. If you clear your browsing data or use another browser, it will not be there. Use **Settings → Export save** for a backup.
- The main JavaScript bundle is large (~1.3 MB, ~410 KB gzip) because all the lesson and handbook content is included. That is fine for local use.

### Privacy

No account, analytics, or tracking. All progress, SQL queries, Python code, and Playwright tests stay in your browser. No network requests go to external services.

---

## 5. Tech stack

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · React Router 7 (HashRouter) · Lucide React icons · sql.js (SQLite/WASM) · Pyodide (Python/WASM) · sucrase (TypeScript compiler for the Playwright runner) · localStorage

## 6. Project structure

```
IT QUEST - WEBAPPDEV/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── scripts/
│   └── copy-pyodide.mjs        # copies the Pyodide runtime into public/pyodide (postinstall/predev/prebuild)
├── public/
│   ├── favicon.svg
│   ├── py-worker.mjs           # Web Worker that runs Python (Pyodide)
│   └── pyodide/                # (generated by npm install; not included in the ZIP)
└── src/
    ├── main.tsx, App.tsx       # entry point and routes
    ├── types/                  # TypeScript types (lessons, challenges, tickets, game state)
    ├── data/
    │   ├── content/phase1-7.ts # all lessons and missions
    │   ├── content.ts          # content index
    │   ├── handbook/phase1-7.ts # lesson study notes + handbook topics (phase7-topics.ts too)
    │   ├── handbook.ts         # handbook index and search helpers
    │   ├── worlds.ts           # the 7 learning worlds
    │   ├── progression.ts      # levels, achievements, daily missions, avatars
    │   └── sampleDb.ts         # schema and seed data of the sample database
    ├── hooks/
    │   ├── useGame.tsx         # game engine: XP, rewards, anti-farming, unlocks, persistence
    │   └── useUi.tsx           # toasts and celebrations
    ├── features/
    │   ├── challenges/         # challenge engine (all kinds) and explanation checker
    │   ├── lesson/             # 8-step lesson player
    │   ├── mission/            # ticket/mission player and performance report
    │   ├── troubleshooting/    # Task Manager, Device Manager, Windows Update, Hardware, Support Chat, Triage
    │   ├── networking/         # terminal engine, Network Builder, IP Explorer, DNS/DHCP, Network Basics
    │   ├── sql/                # sql.js engine, grader, SQL playground
    │   ├── python/             # Pyodide runner, error explainer, Python playground
    │   ├── qa/                 # ShopLite demo store, Playwright-style runner (pwEngine), Bug Hunt, Test Case Designer
    │   └── widgets/            # WidgetHost (single entry point for all interactive tools)
    ├── components/             # Layout, UI kit, CodeEditor, ProgressionMap, Onboarding, etc.
    ├── pages/                  # Dashboard, Worlds, Lesson Hub, Labs, Playgrounds, Achievements, Profile, Report, Settings
    ├── styles/index.css        # Tailwind theme, animations, reduced motion
    └── utils/                  # scoring, text/rubric helpers, date helpers
```

## 7. How to add content

Lessons and missions are plain TypeScript data in `src/data/content/phaseN.ts`. Each `Lesson` follows the 8-step cycle. Interactive tools are referenced with `widget: { id: '…' }`, and experiment goals match events emitted by the widget (e.g. `tm:sort:cpu`, `cmd:ping:name`, `sql:run-success`). For a SQL challenge, provide the `expected` query. For a Python challenge, provide `tests` (Python `assert` statements).

Lesson study notes and handbook topics live in `src/data/handbook/phaseN.ts`. Add notes with the same id as the lesson, or a new `HandbookTopic` to the phase's `TOPICS` list. Code examples marked `code('sql', …)` or `code('python', …)` get a *Try it* button, so they must run in the playgrounds (use `code('text', …)` for anything else). The same goes for `code('playwright', …)`: it must pass against the stable ShopLite build. A Playwright challenge takes a `starter`, optional `mustUse` patterns, and `catchBugs` (the planted bugs your test must catch).

## 8. Troubleshooting

| Problem | Solution |
|---|---|
| "Could not load the Python engine" | Run `npm install` again (or `node scripts/copy-pyodide.mjs`) to copy Pyodide into `public/pyodide/`. |
| `npm` is not recognized | Install Node.js and restart VS Code. |
| Port 5173 is already in use | Vite will pick another port; use the URL shown in the terminal. |
| You want to start over | Settings → Reset progress. |
