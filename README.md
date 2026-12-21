# Shikhi · শিখি — frontend prototype

A daily study partner for Class 9–12 students in Bangladesh. Mobile-first static prototype with sample data; no backend. On phones it fills the screen; on desktop it shows inside a phone frame.

Live Link: https://shikhi-eight.vercel.app/

## Run

```bash
npm install
npm run dev
```

Build: `npm run build` (output in `dist/`).

## Screens (hash routes)

| Route | Screen |
|---|---|
| `#today` | Today's plan, progress ring, exam countdowns, streak, evening check-in |
| `#check` | 5-question quick check in Bangla, with "জানি না", then a weak-topic result |
| `#cq` | CQ checker: stem + parts ক–ঘ (10 marks), type or snap each part, step-by-step marking with model answers |
| `#ask` | Ask Shikhi chat: hint first, full answer with NCTB page and "math checked" badge, photo upload |
| `#progress` | Weekly minutes, mastery by subject, mistakes to revisit |
| `#parent` | Weekly WhatsApp report preview, privacy promises, plans (Tk 0 / 149 / 199) |

## Structure

```
src/
  components/  Nav, ModeTabs, PageHead, PlanItem, ProgressRing, Img (photo with drawn fallback)
  pages/       Today, QuickCheck, Ask, Progress, Parent
  hooks/       useCountUp (stat counters, respects reduced motion)
  utils/       data.js (all sample data), grade.js (CQ rubric marking) + grade.test.js (`node src/utils/grade.test.js`)
  styles/      global.css (tokens, light + dark), app.css (layout and components by section)
  assets/      logo.svg
```

Stack: React 18, Vite 5, Framer Motion (page and list transitions), lucide-react (icons).
Fonts: Baloo Da 2 + Hind Siliguri (Google Fonts). Photos: Unsplash (free licence), loaded by URL.
