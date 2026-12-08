# MediSlot Clinic Appointment Booking System

Set B, ITUE301. A React/Vite client and Express/Mongoose server for patient booking and tracking. See [review.md](review.md) for the requirement map and viva guide.

## Run

1. Start MongoDB locally (or use Atlas).
2. Copy `server/.env.example` to `server/.env`; set `MONGO_URI`, a private `JWT_SECRET`, and `PORT`.
3. In `server`: `npm install`, `npm run seed`, `npm start` (equivalent to `node server.js`).
4. Copy `client/.env.example` to `client/.env` if the API is not at `http://localhost:5000/api/v1`.
5. In `client`: `npm install`, `npm run dev`.

Registration creates patient accounts only. To test doctor login, create a User with `role: "doctor"` directly in MongoDB, with a bcrypt password hash. Never commit the real `.env`.

For a viva demonstration, run `npm run seed:demo` in `server` after seeding doctors. It creates or updates a separate demo patient and five appointments covering every status and both visit types. The command prints a fresh demo password each time; keep it private. It does not change existing patient accounts or their bookings.

## Richardson Maturity Model

Level 2: distinct resources (`auth`, `doctors`, `appointments`) use HTTP methods and status codes.
The API has no hypermedia links, so it does not reach Level 3.

## Lazy-loading build evidence

| Build | Main JS bundle | Evidence |
|---|---:|---|
| Before DoctorPanel lazy loading | 271.99 kB | Temporary eager import build |
| After DoctorPanel lazy loading | 272.72 kB | `DoctorPanel-DvtXbrGH.js` is a separate 0.51 kB chunk |

Network Slow 3G screenshot requires a browser DevTools session; not captured in this workspace.

## Doctors cache response times

| Request | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 13.37 | 1.50 |
| 2 | 2.01 | 1.59 |
| 3 | 1.92 | 0.97 |
| Average | 5.77 | 1.35 |

These are three local native Fetch measurements from `server/smoke.js`, not Postman screenshots. HIT avoided a MongoDB read and averaged 4.42 ms faster in this run. The exact Postman evidence requested by the paper remains to be captured.

## Scaling analysis

With three API instances, each `node-cache` has different data, so invalidation on one leaves others stale; use shared Redis cache and publish invalidations. Each in-process EventEmitter only reaches its own process and reminders can be lost on restart; use a durable job queue. Concurrent slot checks on separate instances can both pass; the partial unique MongoDB index on active slots rejects the second write. Keep instances stateless by moving shared cache and jobs outside their memory.

## Report

The report is `output/pdf/24CS004_SetB_Report.pdf`. It contains the real application, Postman, build, Network, console and Atlas screenshots. Chrome labeled the selected throttling preset `3G`; the paper asks for `Slow 3G`. The three cache timing pairs above were measured with native Fetch; the Postman captures show one MISS and one HIT.
