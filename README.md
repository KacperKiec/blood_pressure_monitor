# Blood Pressure Monitor

A modern, offline-first blood pressure tracking application designed to help users record measurements, monitor trends, and keep their health data accessible across devices.

## Features

- **Measurement Tracking** — record systolic pressure, diastolic pressure, pulse, and measurement date.
- **Dashboard** — get an overview of your latest measurements.
- **Measurement History** — browse, sort, edit, and delete recorded measurements.
- **Statistics & Trends** — visualize blood pressure history and review average values over 7, 14, and 30-day periods.
- **Data Exporting** — export measurement data to XLSX or generate PDF report with blood pressure charts and measurement history.
- **Offline Support** — access existing measurements and record new ones without an internet connection.
- **Cloud Synchronization** — automatically synchronize measurements when an internet connection becomes available.
- **Account Management** — use the application anonymously or link an email address to preserve access to your data.
- **Progressive Web App** — install the application on supported mobile and desktop devices.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React 19, TypeScript 7 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Charts | Recharts |
| Icons | Lucide React |
| Local Database | IndexedDB, Dexie.js |
| Backend & Authentication | Supabase |
| Hosting | Vercel |
| PWA | vite-plugin-pwa |
| Testing | Vitest, Testing Library |
| Code Quality | Oxlint |
| Continuous Integration | GitHub Actions |

## Architecture Highlights

### Offline-first

The application uses IndexedDB as its primary local data store. Measurements remain available even without an internet connection.

### Cloud Synchronization

Supabase provides cloud storage and authentication. Local changes are queued and synchronized when connectivity is restored.

### Data Privacy

Each user's cloud measurements are protected using Supabase Row Level Security (RLS). Local measurement data is stored in the browser.

### Progressive Web App

The application can be installed on supported devices and provides offline access to its core functionality through local storage and service worker caching.

## Development & Quality

The project uses automated testing and continuous integration to maintain code quality and reliability.

GitHub Actions runs the following checks on pull requests targeting the production branch:

- Oxlint
- Vitest
- TypeScript checks
- Production build

## Disclaimer

Blood Pressure Monitor is intended for personal health tracking and informational purposes only.

It is not a medical device and does not provide medical diagnoses or treatment recommendations.

---

**Built with React, TypeScript, and Supabase.**

