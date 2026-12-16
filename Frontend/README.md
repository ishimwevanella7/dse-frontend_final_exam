# Vanella_Ishimwe_ParkFlow_Day1

Candidate: **Vanella Ishimwe** — Intango TSS, DSE Software Development, Frontend Development Integrated Practical Assessment (15 Dec 2026).

React + Vite + Tailwind CSS v4 implementation of the approved ParkFlow Figma designs. Uses mock data and React state only (no Node.js backend / MySQL).

## Features
- Login with email or phone, show/hide password, validation, error messages, password reset panel
- Simulated login/logout with role-aware navigation (Owner, Manager, Attendant, Cashier)
- Dashboard: slot grid (16 slots) with All / Available / Occupied filters; occupied and reserved slots cannot be selected
- Dashboard: statistics, occupancy trend, capacity breakdown, recent entries
- Parking slots map with vehicle-type filter and slot selection
- Vehicle entry: validation, duplicate vehicle + occupied slot prevention, photo capture/preview/removal, simulated ticket, slot becomes OCCUPIED, dashboard updates
- Active sessions: search, status badges, empty state, new vehicles appear automatically
- Reports: date range + lot filters, summary cards, table, search, CSV export, empty state
- Responsive (mobile bottom nav / desktop sidebar), accessible, PWA-ready (manifest, theme colour)

## Demo accounts (password `MarketDemo26`)
| Role | Email | Access |
|---|---|---|
| Owner | owner@parkflow.rw | Dashboard, slots, sessions, reports, team, settings |
| Manager | jean@parkflow.rw | Dashboard, slots, entry, sessions, reports, team |
| Attendant | aline@parkflow.rw | Dashboard, slots, entry, sessions |
| Cashier | grace@parkflow.rw | Dashboard, sessions, reports |

## Run
```bash
npm install
npm run dev      # development
npm run lint     # ESLint
npm test         # Vitest
npm run build    # production build
```

## Deploy
Import the repo into Vercel or Netlify (build: `npm run build`, output: `dist`).

## Git workflow
Feature branch `day1-frontend`. Small commits per activity, e.g. `feat: add login`, `feat: vehicle entry form`, `test: add utils tests`, `ci: add GitHub Actions`.
