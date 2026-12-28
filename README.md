# Shivam Kumar — Portfolio & Side Admin Panel

A responsive, editorial software engineering portfolio built with **HTML, Vanilla CSS, and JavaScript**, populated directly from `Shivam_Kumar__Software_Engineer_2026_.pdf` (including every hyperlink in the PDF) and paired with a **live docked Side Admin Panel**.

## Features

- **Editorial Portfolio (`index.html`, `styles.css`, `app.js`)**
  - Warm Obsidian (dark) and Warm Alabaster (light) themes with 4 accent palettes
  - Full-width responsive layout with sticky navigation, active scroll spy, and scroll progress bar
  - **Selected Projects** with category filter tabs and interactive Case Details modal (`ArcMarket`, `KRCC Chat`, `Secure User Authentication System`)
  - **Experience & Training** timeline with direct certificate links (`Codezeal Technology`, `Prodigy Info Tech`, `Internshala Trainings`)
  - **Education** section (`RTC Institute of Technology, Ormanjhi`) and coursework tags
  - **Competitive Programming (DSA)** spotlight for **Naukri Code360** (`142+` solved, 7 Specialist Badges, 7 Achiever Badges)
  - **Technical Skills** structured typographic matrix
  - **Contact** section with one-click copy email/phone and a live form connected straight to the Admin Inbox
  - **Downloadable Resume PDF** bundled at `./assets/Shivam_Kumar_Resume_2026.pdf`

- **Live Side Admin Panel (`admin.js`, `firebase-client.js`)**
  - Slide-out right-side drawer (docks beside the portfolio on wide screens, expandable to wide studio mode) — shortcut: `Ctrl + Shift + A`
  - Secured with **Firebase Auth (Google Sign-In)** — only the verified owner Google account can unlock Admin Studio, edit content, or read Inbox messages (enforced server-side by `firestore.rules`)
  - **Firestore Enterprise (`shivam-portfolio-db`)**: edits auto-sync across all devices on `/portfolio/main`, and visitor Contact form submissions stream live into the owner-only `/messages` Inbox
  - **Overview**: Live metrics + complete **Link Directory** listing every resume and project URL
  - **Profile / Projects / Experience / DSA & Edu / Skills**: Full Add, Edit, Reorder (↑/↓), and Delete with live instant preview & cloud sync
  - **Inbox**: Realtime Firestore messages — Mark Read/Unread, Reply via email, Delete, Clear Read
  - **Settings & Backup**: Theme/Accent switchers, Cursor Animations toggle, section visibility toggles, **Save to Cloud Now**, **Sign Out**, Export/Import JSON, Copy `data.js`, and Reset to Resume Defaults

## Run Locally

```bash
cd shivam-portfolio
python3 -m http.server 4173
```

Open `http://localhost:4173` (use `localhost`, not `127.0.0.1`, for Firebase Google Sign-In).

## Cloud Sync & Deployment

Push to `main` to auto-deploy on both **Render** (`render.yaml` Blueprint) and **GitHub Pages**.
All edits made in Admin Studio persist directly in **Firestore** for every visitor on every device. Use **Admin Studio → Settings → Copy `data.js`** anytime if you also want your default static fallback file updated in Git.
