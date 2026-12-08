# MediSlot review and viva guide

## Overview and extracted requirements

Set B asks for Login, BookAppointment, MyAppointments and a lazy DoctorPanel; a reusable AppointmentCard, NavBar and ProtectedRoute; JWT/bcrypt login; eight REST routes; three Mongoose collections; validation and booking rules; a 60-second doctor cache; and nonblocking reminder logs. The source is `question.txt` (no PDF was present in the workspace).

## Requirement checklist and file map

| Requirement | Files | State |
|---|---|---|
| Login/register, JWT, patient-only registration, bcrypt | `client/src/pages/LoginPage.jsx`, `server/controllers/authController.js`, `server/routes/authRoutes.js` | Implemented |
| Auth state, protected routes, role check, NavBar | `client/src/context/AuthContext.jsx`, `client/src/components/ProtectedRoute.jsx`, `client/src/components/NavBar.jsx`, `client/src/main.jsx` | Implemented |
| Booking form, derived fee, doctor API, loading/error/success | `client/src/pages/BookAppointmentPage.jsx`, `client/src/services/api.js` | Implemented |
| My appointments, combined filters, cancel without refetch | `client/src/pages/MyAppointmentsPage.jsx`, `client/src/components/AppointmentCard.jsx` | Implemented |
| Lazy DoctorPanel and fallback | `client/src/main.jsx`, `client/src/pages/DoctorPanel.jsx` | Implemented; build measured |
| Eight REST routes and middleware | `server/routes/*`, `server/controllers/*`, `server/middleware/*` | Implemented |
| User, Doctor, Appointment validation and indexes | `server/models/*`, `server/middleware/validateAppointment.js` | Implemented |
| Three doctors, one unavailable | `server/seed.js` | Script implemented; run requires MongoDB |
| Separate demo patient and status examples | `server/seedDemo.js` | Seeded in Atlas for viva; safe to rerun |
| Cache and reminder event | `server/controllers/doctorController.js`, `server/events/appointmentEvents.js`, `server/listeners/reminderListener.js` | Implemented; local smoke evidence captured |
| Responsive monochrome UI with terracotta accent | `client/src/styles.css` | Implemented |

## Actual folder structure and responsibilities

`client/src/components` contains UI pieces, `pages` contains routes, `context/AuthContext.jsx` owns session state, and `services/api.js` wraps Fetch. `server/routes` maps HTTP paths to `controllers`; controllers use `models` for MongoDB. `middleware` handles logging, JWT, roles, validation and errors. `config/db.js` connects Mongoose. `events` emits booking events; `listeners` performs reminder work. `seed.js` inserts doctors. `server.js` starts the server.

```mermaid
flowchart LR
 Browser[React pages] --> Fetch[services/api.js] --> Routes[Express routes]
 Routes --> Middleware[Auth, role, validation] --> Controllers
 Controllers --> Models[Mongoose models] --> MongoDB
 Controllers --> Events[EventEmitter] --> Reminder[Reminder listener]
 Controllers --> Cache[node-cache]
```

```mermaid
flowchart TD
 AuthContext --> NavBar
 AuthContext --> ProtectedRoute
 ProtectedRoute --> BookAppointmentPage
 ProtectedRoute --> MyAppointmentsPage
 ProtectedRoute --> DoctorPanel
 MyAppointmentsPage --> AppointmentCard
 BookAppointmentPage --> API[Fetch API]
 MyAppointmentsPage --> API
```

## React connections and state

`AuthProvider` stores `{ user, token, role }` in React state and localStorage; `login` saves it, `logout` clears it. `ProtectedRoute` reads the token and required role. `BookAppointmentPage` uses controlled fields for doctor, date, slot and visit type; `fee` is calculated on each render. `MyAppointmentsPage` uses `appointments`, `loading`, `error`, `status` and `type` state. Its filters run on the loaded array. `AppointmentCard` receives `appointmentNo`, `doctorName`, `date`, `timeSlot`, `visitType`, `status`, `fee` and `onCancel`; it does not fetch. `DoctorPanel` is loaded by `React.lazy` and `Suspense`.

## Request flows

Registration sends name/email/phone/password to POST `/auth/register`; login sends credentials to POST `/auth/login` and stores the JWT. Booking first fetches doctors, then posts a booking with Bearer JWT; the server validates and computes the fee, saves it, responds 201, and emits a reminder event. MyAppointments fetches the current patient's list with Bearer JWT. Cancellation PATCHes by database ID, and the returned appointment replaces one item in React state. A 401 logs out and redirects to `/`.

## API endpoints

| Method/path under `/api/v1` | Controller | Model | Access |
|---|---|---|---|
| POST `/auth/register` | `authController.register` | User | Public |
| POST `/auth/login` | `authController.login` | User | Public |
| GET `/doctors` | `doctorController.list` | Doctor | Public |
| PATCH `/doctors/:id` | `doctorController.toggle` | Doctor | Doctor |
| POST `/appointments` | `appointmentController.book` | Doctor, Appointment | Patient |
| GET `/appointments/my` | `appointmentController.mine` | Appointment, Doctor | Patient |
| PATCH `/appointments/:id/cancel` | `appointmentController.cancel` | Appointment | Patient owner |
| PATCH `/appointments/:id/status` | `appointmentController.advance` | Appointment | Doctor |

## MongoDB collections

Exact collection names are `User`, `Doctor`, and `Appointment`. User has required name, lowercase unique email, required hidden bcrypt password, 10-digit phone, and patient/doctor/admin role. Doctor has required name and specialization, consultationFee 100–5000, and available flag. Appointment has unique appointmentNo, User patientId and Doctor doctorId references, date, one of eight half-hour slots from 09:00–12:30, in-person/video type, nonnegative fee, and booked/checked-in/in-consultation/completed/cancelled status. All have timestamps. Appointment has `{doctorId,date,timeSlot}` and `{patientId,date:-1}` indexes plus a partial unique index for active slots.

## Decisions and alternatives

React Context suffices for a small session; Redux would add complexity. Native Fetch avoids Axios. `node-cache` matches the examination but is process-local; Redis is appropriate for multiple instances. The partial unique MongoDB index closes the race that a `findOne` clash check alone cannot. The reminder is deliberately in-process as requested; a durable queue would be safer in production. Video fees use `Math.round(consultationFee * 0.8)` on both sides, with the server authoritative. The Doctor Panel is a placeholder because the paper explicitly says it only needs a heading and placeholder.

## Environment and commands

Use `server/.env.example` for `MONGO_URI`, `JWT_SECRET`, `PORT` and `client/.env.example` for `VITE_API_URL`. Start MongoDB, then in `server` run `npm install`, `npm run seed`, `npm start`. In `client` run `npm install`, `npm run dev`. `npm run build` makes the production frontend.

For the demo, `npm run seed:demo` creates a separate patient with five appointments: one each in booked, checked-in, in-consultation, completed and cancelled states. It prints a new password on every run. The script updates only records with its fixed demo appointment numbers. The Atlas-backed login and GET `/appointments/my` were verified to return all five appointments and both visit types.

## Viva questions and answers

1. What is MERN? MongoDB, Express, React and Node.js.
2. Why Vite? It provides a fast React development server and production bundler.
3. What is a controlled input? Its value comes from React state.
4. Where is the fee calculated? During render in BookAppointmentPage and authoritatively in `book`.
5. Why calculate the fee again on the server? A client can change request data.
6. What does Context store? Current user, JWT and role plus login/logout functions.
7. How is a route protected? ProtectedRoute redirects when no token or wrong role.
8. What is lazy loading? Loading DoctorPanel code only when its route renders.
9. What does Suspense do? Displays a fallback while the chunk loads.
10. Why use `useEffect` in MyAppointments? It fetches data after mounting or token change.
11. Why filter locally? The list is already fetched; dropdown changes need no network call.
12. Why use Bearer JWT? It identifies the caller on protected API requests.
13. What is bcrypt? A password hashing algorithm used before storage and for verification.
14. Why `select:false` on password? Normal User queries omit the hash.
15. What does `authorize` do? Returns 403 if the JWT role is not allowed.
16. Why store midnight UTC dates? It makes same-day slot comparisons consistent.
17. What does a compound index do? It indexes multiple fields together for slot and patient queries.
18. Why a partial unique index? It blocks concurrent active double bookings while allowing cancelled slots to be reused.
19. What is `populate`? It replaces the doctor reference with selected doctor fields.
20. What does `X-Cache: HIT` mean? The doctor list came from node-cache.
21. Why invalidate cache on toggle? The availability shown by GET must be fresh.
22. What is EventEmitter used for? It dispatches the booking event to the reminder listener.
23. Why is the reminder nonblocking? Its timer runs after the response path proceeds.
24. What does the error handler return? Structured JSON without stack traces.
25. What Richardson level is this API? Level 2: resources, verbs and status codes, without hypermedia.

## Testing and limitations

`npm run build` passed: eager main bundle 271.99 kB; lazy main bundle 272.72 kB and a separate 0.51 kB DoctorPanel chunk. Vite dev and production preview both returned HTTP 200. `server/smoke.js` passed against local MongoDB: register, login, 403 role check, 400 invalid appointment, 201 booking, 409 clash, populated listing, 400 skipped status, 200 cancellation, rebooking a cancelled slot, 401 missing token, cache MISS/HIT and invalidation. Three MISS times were 13.37, 2.01, 1.92 ms; HIT times were 1.50, 1.59, 0.97 ms. The user captured real Postman 201/409 and MISS/HIT screenshots, a production build chunk, Chrome Network showing the DoctorPanel chunk under a preset labeled 3G, a console log showing POST 201 at 274.2 ms before reminder done, and Atlas persistence. These are assembled in `output/pdf/24CS004_SetB_Report.pdf`. The paper's exact Slow 3G label and three Postman timing pairs are not evidenced; README timings used native Fetch. The Doctor Panel intentionally contains only the required placeholder. Doctor accounts must be created directly in MongoDB with a bcrypt hash; public registration cannot grant that role.
