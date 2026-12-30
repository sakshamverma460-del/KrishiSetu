# KrishiSetu

**SIH 2026 · Farmer procurement and live queue management**

KrishiSetu aims to help farmers book procurement slots, follow their place in a live queue and track payments. The project includes a React and Vite frontend, an Express API, MySQL database scripts and Socket.IO integration.

> **Work in progress.** This repository contains a partial implementation. Several pages, controllers and database definitions are placeholders. The application is not ready to run end to end.

## Where to start

- Read [the technical notes](tech_wise_code.md) for code examples and design context.
- Search for `TODO` in `frontend/` and `backend/` to identify missing implementations.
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
