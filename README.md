# Shikhi · শিখি — frontend prototype

A daily study partner for Class 9–12 students in Bangladesh. Mobile-first prototype with sample data and its own small server. Bottom tabs on phones, a side menu on laptops.

## Run

```bash
npm install
npm run dev
```

`npm run dev` runs the app and the server together, with one-tap sample sign-in. The data lives in `server/data/shikhi.db`; delete that file to start again from the samples.

Real server: `npm run build`, then `npm run server` (http://localhost:8787). Settings:
- `SHIKHI_DEMO=1` turns on sample sign-in (off by default).
- `SHIKHI_ADMIN_PHONES=017…,018…` makes those phones Shikhi staff when they register.
- `SHIKHI_HTTPS=1` behind HTTPS, so the sign-in cookie is secure-only.

Test-mode stand-ins, to swap for real services with your own keys: bKash (payments are recorded at once), SMS (texts wait in the staff page's outbox), ID checks (staff approve by hand). Handwriting is read on the server with Tesseract.

## Live demo (Vercel)
https://shikhi-path.vercel.app · redeploy from this folder: `vercel deploy --prod --yes`
- `api/index.mjs` runs the same server as one function; `vercel.json` sends `/api/*` to it and serves the `vite build` output.
- Data is kept in the free Upstash Redis store `upstash-kv-coffee-cave`, linked to the project (`server/durable.mjs`): sign-ins and saved work survive sleeps, redeploys and several server copies. Each copy works on an in-memory SQLite, reloads when the store's version changes, and saves under one lock before replying. Without the store's settings (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) it falls back to memory only.
- Limit: one lock for all saves (about 0.5 s each from Vercel's Mumbai region), so it suits a pilot, not thousands of users at once. Upstash's free plan allows 500K commands a month. For real load, move to Postgres.
- The OCR and meaning models are off there (too big for a function): key words mark CQ, teachers mark the sheet images.
- `.vercelignore` keeps the local database (`server/data`) and test accounts out of the upload.

## Server (`server/`)

`app.mjs` uses only Node 22+ built-ins (`node:sqlite`, `node:crypto`) and the same rule files as the app, so both sides agree.
- Accounts: phone + 6-digit PIN (scrypt), 5 wrong PINs lock the account for 15 minutes, HttpOnly session cookie, JSON-only requests. Consent in Bangla; under 18 a parent confirms with a texted code.
- Each person sees only what they may: answer keys after sitting the exam, start codes only for the course's teacher, own attempts, blind re-mark papers without the name or first marks, no phone numbers.
- Every change is checked: whose course, which fields, live courses frozen, teachers can't verify themselves, grades final once released.
- Exams: server clock, start code, answers saved as you go, sheets uploaded and read on the server, late sheets refused, unfinished exams handed in by an hourly sweep.
- Money and pay: plan (Tk 99 first month, then 149), sponsoring (Tk 3,00,000), paying a student to use their project, hire fee (Tk 1,500), teacher pay and centre fees.
- Teachers can sell a chapter course (Tk 200–3,000): 80% to them, 90% through their own signed link (`#courses/<id>/via-<sig>`), paid out to bKash from Studio (test mode). Studio compares it with a coaching room. Students who sat the exam rate courses (no names shown); the list is sorted by rating. Refund within 7 days, before the exam starts.
- Also: centre teachers scan sheets for students without a camera phone (by Shikhi ID); the first teacher sees what a re-mark changed; optional gender at sign-up for the 40% girls goal (staff page); a sample sponsor on the sales course; free Jitsi rooms for defences; free YouTube lesson links on each chapter week; sample NSDA units on the proof page (`NSDA` in `uni.js`, replace with real units).
- `npm test` includes `server/app.test.mjs`, which runs these rules against a real HTTP server.

## Market-readiness fixes
- **Blind marking:** the people list no longer carries exam IDs (`sid`). Each person sees only their own; teachers see IDs only on the papers they mark.
- **Odd input:** an unknown save `kind` or sign-up `role` (even `__proto__`) gets a clean 400/403, not a 500.
- **Wrong PINs per device:** 20 misses from one IP in 15 minutes return 429, on top of the per-account lock. Behind a reverse proxy set `SHIKHI_PROXY=1`.
- **Progress follows the account:** XP, question-bank answers and saved questions go to the server (`kv`) and are kept on the phone per person for offline use.
- **No 135 MB download needed:** the practice CQ checker asks the server for the meaning check. The on-phone model is only an opt-in for offline use.
- **Offline:** `public/sw.js` (production build only) keeps the app and the last account data. Practice and the bank work offline; exams and payments need the internet. Sign-out deletes the offline copy.
- **Bangla and English everywhere:** every screen, for every role, plus the server's messages, opens in Bangla with an English switch. Pages stay written in English; `src/utils/lang.js` swaps the text as it renders, using `src/utils/bn.js` (about 880 lines, `#` = a number, `#2` = the 2nd number for Bangla word order). Names, formulas and tech terms (react, SQL) stay as written. A new English string shows in English until it gets a line in `bn.js`.

## University (new)

Sign in with a phone and PIN, or tap a sample person on the sign-in page (demo only): students (Nusrat, Arif, Tania, Rafi), teachers (Farhana, Rina who does re-marks, and Kamal who is new and not verified), industry experts (Imran, Sadia), an employer (Sample Bakery) and Shikhi staff (Ops, page `#admin`). Use **Sign out** to switch.

| Route | Who | Screen |
|---|---|---|
| `#courses` | Students | Job projects (30 seats) and chapter courses, hand-ins, checking a classmate's work, weekly timeline |
| `#exam/<course>` | Students | Timed exam: MCQ on screen, CQ written on paper and uploaded as one scanned PDF within 10 minutes of pens-down. Shikhi reads the Bangla and marks it; board-scale result |
| `#proof` | Students | Interview page for each project that passed its live defence |
| `#studio` | Faculty, industry | Roles with 20+ job posts, course design, teacher verification, publish checklist |
| `#marking` | Faculty, industry | CQ marking trial and second look at exams (faculty), final projects and live defences (industry) |

Rules: `src/utils/uni.js` (job posts, seats, checks, publishing, proof) and `src/utils/grade.js` (board marking). Checks: `npm test`.
Try it: as **Sajid**, check Arif's hand-in (Tania can't: Arif already checked hers). As **Imran**, book Tania's defence for the current minute and run it (the result opens only at the booked time). As **Arif**, open *My proof* (with sample NSDA units). As **Kamal**, fill a chapter course with the example and send it to a second teacher. As **Farhana**, review it and mark Rafi's exam.

Not included: real bKash/SMS/ID services (test mode), plagiarism checks, live bdjobs or LinkedIn feeds.

## Earlier screens (hash routes)

| Route | Screen |
|---|---|
| `#today` | Today's plan, progress ring, exam countdowns, streak, evening check-in |
| `#check` | Practice hub (school students): quick practice, your own timed test, question bank, CQ checker, XP |
| `#check/quick` | 5-question quick check in Bangla, with "জানি না", then a weak-topic result |
| `#check/test` | Test on your own rules: subjects, chapters, count, minutes, optional negative marking; explanations after |
| `#check/bank` | Question bank with three tabs: model tests (`/model`), by subject (SSC, or HSC at `/hsc`) and by institution (`/institution`); 17 papers, 168 chapters, 499 SAMPLE questions; search, saved |
| `#check/bank/inst/<id>` | Admission practice set in a typical format (sample questions from the HSC bank, not real past papers) with a timed test |
| `#check/bank/<subject>/<chapter>` | Chapter chips with counts; tap an option to see right/wrong and why; filters (not tried, wrong, saved); timed chapter test |
| `#cq` | CQ checker: stem + parts ক–ঘ (10 marks), type or snap each part, step-by-step marking with model answers. Points written in other words count (marked “in your own words”) |
| `#ask` | Ask Shikhi chat: hint first, full answer with NCTB page and "math checked" badge, photo upload |
| `#hunt` | Company simulations (sponsored 2–4 h real-work tasks, free to students) plus project hunter: today's most-wanted skills from live job boards, your next achievable project by interest + level, auto YouTube course, portfolio (incl. LinkedIn Projects.csv import) |
| `#jobs` | Job portal: Find work (verified employers, apply by typing or Bangla voice), Interview practice (Bangla/English, instant feedback) and Hire (verify business, post, see applicants and any course they helped make, match, send offers) |
| `#progress` | Weekly minutes, mastery by subject, mistakes to revisit |
| `#parent` | Weekly WhatsApp report preview, privacy promises, plans (Tk 0 / 149 / 199) |

## Structure

```
src/
  components/  Nav, ModeTabs, PageHead, PlanItem, ProgressRing, Img (photo with drawn fallback)
  pages/       Today, QuickCheck, Ask, Progress, Parent
  hooks/       useCountUp (stat counters, respects reduced motion)
  utils/       data.js (all sample data), grade.js (CQ rubric marking) + grade.test.js (`node src/utils/grade.test.js`), scan.js (PDF pages → Bangla/English text → parts ক–ঘ, sheets kept in IndexedDB) + scan.test.js, meaning.js (meaning check with a small on-device model; `npm run test:meaning`, first run downloads about 135 MB), hunter.js (skill demand, project matching, LinkedIn CSV) + hunter.test.js
  grade.js SCHEMES: SSC 2026 (CQ 40 + short 10 + MCQ 25), older formats, or custom marks. uni.js: exam room start code, per-student MCQ order (paperOrder), viva for home A+ (needsViva). downloads.js: big downloads only after the student taps Download
  studentId() in uniData.js gives every student a Shikhi ID (SP-2026-0012); sheets carry the ID, and teachers mark by ID with names hidden until they release the grade
  reader-test/ handwriting reader comparison (Tesseract, Claude Haiku/Sonnet/Opus 5.5, Google Vision) on test pages with their exact text; `npm run test:readers`, see reader-test/README.md
  styles/      global.css (tokens, light + dark), app.css (layout and components by section)
  assets/      logo.svg
```

Stack: React 18, Vite 5, Framer Motion (page and list transitions), lucide-react (icons).
Fonts: Baloo Da 2 + Hind Siliguri (Google Fonts). Photos: Unsplash (free licence), loaded by URL.

## Project hunter

- **Daily market scan**: on the first visit each day the app pulls public job feeds (Remotive, Arbeitnow), counts the skills they ask for, and caches the result. If both are unreachable it shows sample posts.
- **Achievable project**: picks from `projectTemplates` (in `data.js`) by your interest. Starter projects are always open; beyond that, a project can add at most 2 new skills and be one level above you. The most-demanded one comes first.
- **Auto course**: each project step becomes a lesson. Add a YouTube Data API key to get the top video for each lesson; without one, each lesson links to a YouTube search:
  ```bash
  echo "VITE_YT_KEY=your_key" > .env.local
  ```
- **Portfolio**: "I built it" adds the project and its skills, which unlocks harder matches. You can import past work from LinkedIn's data export (Projects.csv).
- Everything is stored in `localStorage` in this browser.

## Job portal

- Anyone can post a job (title, budget in Tk, type, details). Input is validated in `parseJob` (`hunter.js`).
- `matchTalent` ranks learners by skill overlap, then by checked projects. Only learners aged 18+ are returned, so under-18 students never appear to employers and can't apply.
- Jobs, applications and offers are stored in `localStorage`; sample employers and talent are in `data.js`.
- Not included: real accounts, employer verification, messaging and payments (these need a backend).

Not included: scraping LinkedIn (not allowed by LinkedIn's terms, and LinkedIn has no public jobs API), server-side cron or notifications, and AI-written project briefs (projects come from templates).

## Changes from the foreign-app review

- **Forage → company simulations:** every project template now has a sponsor and an hour estimate (sample companies). Sponsors pay; students don’t.
- **Khanmigo → hints inside questions:** the quick check has a Hint button per question; the Ask tab left the bottom bar (still reachable from Today for photo questions).
- **Duolingo → friend streak + streak freeze** on Today.
- **Handshake / Internshala → trust rules** in `hunter.js`: only verified employers are listed and can contact people; profiles are private by default; internships pay at least Tk 2,000 a month; posts asking workers for fees are rejected; ages follow the Labour Act tiers (16–17 internships with parent consent, 18+ all jobs, under 16 practice only).
- **Apna → voice:** applications and interview answers can be dictated in Bangla or English (browser speech-to-text, Chrome). Interview feedback is rule-based until there is a backend.
