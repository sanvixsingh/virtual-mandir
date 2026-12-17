# Virtual Mandir

A walkable 3D model of the Shri Ram Janmabhoomi Mandir, Ayodhya, built as a full stack web app.
Visitors walk through the temple in the browser, light a diya with a prayer (saved to the database and shown in the courtyard), and book seats for aarti. Admins manage aarti slots and announcements.

**Stack:** React + Vite + Three.js · Node + Express · MongoDB (Mongoose) · JWT auth

## Features

| Area | What it does |
| --- | --- |
| 3D temple | East gate, 32 steps, five mandapas, garbhagriha with shikhara, parkota and shrines. Touch joystick or WASD, aerial view, minimap, sunrise/day/night, bell and aarti with sound |
| Auth | Sign up, log in, JWT sessions, user and admin roles |
| Diyas | Light a diya with an optional prayer (public or private). Each one appears as a flame in the courtyard. Edit or remove your own |
| Aarti | Admin creates slots with a capacity; users book and cancel seats |
| Announcements | Admin posts, everyone sees them on the home page |
| Admin | Counts of users, diyas and bookings, plus slot and announcement management |

## Project layout

```
client/            React app (Vite)
  src/temple/      the 3D scene (scene.js), its HUD markup and styles
  src/pages/       Landing, AuthPage, Temple, Profile, Admin
server/            Express API
  src/models/      User, Diya, AartiSlot, Booking, Announcement
  src/routes/      auth, diyas, aarti, announcements, admin
  src/seed.js      creates the admin user and sample data
```

## Run it locally

1. Install Node 20+ and make a free MongoDB Atlas cluster (or run MongoDB locally).
2. Install dependencies from the repo root:
   ```bash
   npm install
   ```
3. Set up the API environment:
   ```bash
   cp server/.env.example server/.env
   # then fill in MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
   ```
4. Seed the admin account and sample aarti slots:
   ```bash
   npm run seed
   ```
5. Start both apps:
   ```bash
   npm run dev
   ```
   The site runs on http://localhost:5173 and the API on http://localhost:4000 (Vite proxies `/api`).

## API

| Method | Path | Who |
| --- | --- | --- |
| POST | /api/auth/register, /api/auth/login | anyone |
| GET | /api/auth/me | logged in |
| GET | /api/diyas | anyone |
| GET | /api/diyas/mine | logged in |
| POST · PATCH · DELETE | /api/diyas, /api/diyas/:id | owner (admin can delete) |
| GET | /api/aarti/slots | anyone |
| POST · DELETE | /api/aarti/slots, /api/aarti/slots/:id | admin |
| POST · DELETE | /api/aarti/slots/:id/book | logged in |
| GET | /api/aarti/bookings/mine | logged in |
| GET · POST · PATCH · DELETE | /api/announcements | read: anyone, write: admin |
| GET | /api/admin/stats | admin |

## Deploy

- **Database:** MongoDB Atlas (free tier).
- **API:** Render web service, root `server`, start command `npm start`. Set the same env vars as `.env`, with `CLIENT_ORIGIN` = your Vercel URL.
- **Client:** Vercel, root `client`, set `VITE_API_URL` to the Render URL. Add a rewrite of all paths to `/index.html` so routes like `/temple` work on refresh.

## Roadmap

- [x] Base: auth, diyas, aarti booking, announcements, admin, 3D temple
- [ ] Show a diya's name and prayer when you walk up to it
- [ ] Mandapa descriptions served from the API and editable by admin
- [ ] Live visitors with Socket.io (other people as glowing orbs)
- [ ] Festival mode (extra diyas and decorations on Diwali, Ram Navami)
- [ ] Port the scene to react-three-fiber
- [ ] Tests (Vitest + Supertest)
