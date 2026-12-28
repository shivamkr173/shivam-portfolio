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

- **Live Side Admin Panel (`admin.js`)**
  - Slide-out right-side drawer (docks beside the portfolio on wide screens, expandable to wide studio mode) — shortcut: `Ctrl + Shift + A`
  - Private Username + Password sign-in gate using salted **PBKDF2-SHA256** hashes (no plaintext credentials shown or stored in the UI; password can be changed anytime inside **Settings**)
  - **Overview**: Live metrics + complete **Link Directory** listing every resume and project URL
  - **Profile**: Live edit hero copy, summary, image (URL, preset, or local upload), contact details, socials, and metrics
  - **Projects / Experience / DSA & Edu / Skills**: Full Add, Edit, Reorder (↑/↓), and Delete with live instant sync
  - **Inbox**: View, Mark Read/Unread, Reply via email, and Delete contact form messages
  - **Settings & Backup**: Theme/Accent switchers, section visibility toggles, Export JSON, Import JSON, Copy `data.js`, and Reset to Resume Defaults

## Run Locally

```bash
cd shivam-portfolio
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Making Admin Edits Permanent

Edits made inside the Side Admin Panel auto-save to `localStorage` in your browser. To make edits permanent for all visitors before pushing to GitHub/Vercel/Netlify:

1. Open **Admin Panel → Settings → Copy `data.js`**
2. Paste into `data.js` and commit/deploy.

> **Security Note:** The Admin Panel PIN lock is a client-side gate for local/static hosting. For multi-device persistence and real server-side admin authentication, connect a backend such as Firebase Auth + Firestore.
