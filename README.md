# KrishiSetu

**SIH 2026 · Farmer procurement and live queue management**

KrishiSetu aims to help farmers book procurement slots, follow their place in a live queue and track payments. The project includes a React and Vite frontend, an Express API, MySQL database scripts and Socket.IO integration.

[Open the live bilingual app](https://krishisetu-mocha.vercel.app/) · [Vercel and Supabase source](https://github.com/sakshamverma460-del/KrishiSetu/tree/deploy/vercel-supabase/hosted)

The hosted build uses Supabase. The setup below covers the local React, Express and MySQL version on the main branch.

## Original bilingual application

[Hindi homepage](docs/KrishiSetu-hi.png) · [English homepage](docs/KrishiSetu-en.png) · [Frontend source](frontend/src)

![KrishiSetu Hindi landing page](docs/KrishiSetu-hi.png)

The React app starts in Hindi. Use **EN / हिन्दी** in the header to switch languages. The original registration, farmer dashboard, booking, queue, DBT tracker, QR scanner, J-Form receipt, centre desk and admin screens are in `frontend/`.

```sh
cd frontend
npm ci
npm run dev
```

The interface expects the original Express and Socket.IO server on port 5000. The backend in this branch is incomplete. OTP verification is simulated. Use sample details only.

<details><summary>English homepage</summary>

![KrishiSetu English landing page](docs/KrishiSetu-en.png)

</details>

## Try the live queue locally

The [standalone demo](demo/) runs on Node.js 22+ without npm packages or database credentials. From the repository root:

```sh
node demo/server.mjs
```

Open [localhost](http://127.0.0.1:4178) in two tabs. Join the queue as a farmer in one tab. Select **Centre** in the other, then **Call next** and **Complete service**. Both tabs receive updates through server-sent events.

![KrishiSetu counter serving a token with a second farmer waiting](demo/preview.png)

Run `node --test demo/server.test.mjs` to check input validation, first-in-first-out service, stale requests and event delivery.

**Scope:** The local demo uses an in-memory queue for up to 100 tokens per run. Restarting clears the queue. Roles are simulated without login. Use sample data only and keep the server local.

## Full application status

The React, Express and MySQL application is a separate work in progress. Several backend controllers and database definitions are placeholders.

## Where to start

- Read [the technical notes](tech_wise_code.md) for code examples and design context.
- Search for `TODO` in `backend/` to identify missing implementations.
- Before running the backend, configure MySQL and set a unique JWT secret in `backend/.env`. Keep credentials out of Git.

## Folder layout

```
KrishiSetu/
├── README.md                     ← this file
├── tech_wise_code.md             ← Technical notes and code examples
│
├── frontend/                     ← React + Vite SPA
│   ├── index.html                ← HTML shell (Vite mounts React into #root)
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx              ← React entry point
│       ├── App.jsx               ← Root component, tab/routing state
│       ├── styles/
│       │   └── index.css         ← Design system (CSS variables, cards, buttons, etc.)
│       ├── data/
│       │   └── upDistricts.js    ← Static UP districts list
│       ├── i18n/
│       │   └── translations.js   ← Hindi/English translation strings
│       ├── context/
│       │   ├── AuthContext.jsx       ← Auth state via Context API
│       │   └── LanguageContext.jsx   ← Language toggle via Context API
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── DigitalTokenModal.jsx     ← Shows generated QR token
│       │   ├── FarmerAuthModal.jsx
│       │   ├── FlowPipelineBanner.jsx
│       │   ├── JFormReceiptModal.jsx
│       │   ├── QRScannerModal.jsx        ← Scans/verifies QR at check-in
│       │   └── SMSNotificationBanner.jsx
│       ├── pages/
│       │   ├── LandingPage.jsx
│       │   ├── farmer/
│       │   │   ├── FarmerDashboard.jsx
│       │   │   ├── BookSlot.jsx
│       │   │   ├── LiveQueueTracker.jsx  ← Real-time queue via Socket.io
│       │   │   └── PaymentTracker.jsx
│       │   ├── centre/
│       │   │   └── CentreDashboard.jsx
│       │   └── admin/
│       │       └── AdminDashboard.jsx
│       └── api/
│           └── apiClient.js      ← REST client (fetch + JWT header) + Socket.io client
│
└── backend/                      ← Node.js + Express + MySQL + Socket.io
    ├── server.js                 ← HTTP server, Express + Socket.io bootstrap
    ├── package.json
    ├── .env.example              ← Copy to .env and fill in your own values
    ├── config/
    │   └── db.js                 ← MySQL connection pool (mysql2/promise)
    ├── database/
    │   ├── schema.sql            ← Table definitions
    │   └── seed.sql              ← Sample/seed data
    ├── middleware/
    │   └── authMiddleware.js     ← JWT route protection
    ├── routes/
    │   ├── authRoutes.js
    │   ├── centreRoutes.js
    │   ├── tokenRoutes.js        ← Slot booking + QR generation endpoints
    │   ├── queueRoutes.js
    │   ├── procurementRoutes.js
    │   ├── paymentRoutes.js
    │   └── analyticsRoutes.js
    ├── controllers/
    │   ├── authController.js
    │   ├── centreController.js
    │   ├── tokenController.js    ← bookSlot() generates the QR code
    │   ├── queueController.js
    │   ├── procurementController.js
    │   ├── paymentController.js
    │   └── analyticsController.js
    └── socket/
        └── queueSocket.js        ← join_centre / join_farmer / leave_centre events
```

## Technology → Folder map

| Technology  | Where it lives |
|---|---|
| HTML        | `frontend/index.html` |
| CSS         | `frontend/src/styles/index.css` |
| JavaScript  | `frontend/src/data/`, `frontend/src/i18n/`, `frontend/vite.config.js`, core backend logic |
| React.js    | `frontend/src/**/*.jsx` |
| Node.js     | `backend/server.js` + runtime |
| Express.js  | `backend/routes/*.js`, `backend/middleware/*.js` |
| MySQL       | `backend/database/*.sql`, `backend/config/db.js`, `backend/controllers/*.js` |
| Socket.io   | `backend/socket/queueSocket.js`, `frontend/src/api/apiClient.js` |
| QR Code     | `backend/controllers/tokenController.js` (generate), `frontend/src/components/QRScannerModal.jsx` / `DigitalTokenModal.jsx` (scan/display) |
| REST API    | `backend/routes/*.js` (mounted in `server.js`), `frontend/src/api/apiClient.js` |

## Local development

Install Node.js with npm and start a local MySQL instance. Run these commands from the repository root.

```sh
(cd backend && npm install)
(cd frontend && npm install)
cp -n backend/.env.example backend/.env
```

Edit `backend/.env` with your local MySQL credentials. Replace the sample JWT secret with a unique random value. Keep this file local.

The [schema](backend/database/schema.sql) targets `sih_kisan_procure` and still has missing columns. Review and complete it before loading it into an empty development database. Check that `DB_NAME` matches the database you created.

### Start the development servers

Once the missing modules are implemented, run each command in a separate terminal from the repository root.

| Service | Command | Default address |
| --- | --- | --- |
| Express API | `cd backend && npm run dev` | http://localhost:5000 |
| Vite frontend | `cd frontend && npm run dev` | http://localhost:5173 |

If startup fails, check the first module named in the error for a placeholder export or an unfinished route.
