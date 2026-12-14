# B4Prereg — IIUM KICT Pre-Registration Planner

A fast, zero-fuss course registration timetable planner for IIUM KICT students (**BCS** and **BIT**, Batch 261+), built with Vite.

## Features
- **Weekly timetable grid** with instant clash detection, hover-to-preview sections, and lockable picks.
- **Auto-fill clash-free solver** ranked by fewest days on campus and shortest daily span, with filters (earliest start time, no Friday classes, skip sections 500+).
- **BCS & BIT Study Plan picker** (Year 1–3, Muslim/Non-Muslim, Malaysian/Nusantara/International).
- **Track-filtered Field Electives browser** grouped by KICT concentration areas (Software Engineering, AI, Cybersecurity, Data Science / Analytics, Networks, Cloud Computing, IDEx, Digital Transformation).
- **Preloaded 2026/2027 Semester 2 schedule** for KICT (`BICS`, `BIIT`, `CSCI`, `INFO`), Usrah (`CCUB 1011`–`1062`), and study-plan university courses — plus paste-from-StudentOnline and manual section entry for free electives.
- **Copy sections** for registration and **Print / PDF** timetable layout.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deployment

### Vercel (Recommended)
1. Push this folder to a GitHub repository.
2. Import the repo in [Vercel](https://vercel.com/new) — `vercel.json` is already configured (`npm run build` → `dist/`).

### GitHub Pages
1. Push to the `main` branch of a GitHub repository.
2. Go to **Settings → Pages → Source** and select **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` will automatically build and deploy `dist/` on every push to `main`.

### Cloudflare Pages / Netlify
- **Build command**: `npm run build`
- **Publish directory**: `dist`
