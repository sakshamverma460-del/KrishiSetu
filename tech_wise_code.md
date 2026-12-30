# KrishiSetu Project — Technology-wise Code Breakdown
### (SIH 2026 – Smart Farmer Procurement & Live Queue Management System)

> Note: Maine project ka zip check kiya. Isme **Firebase use nahi hua hai** (`package.json` aur code me kahin firebase import/dependency nahi mili). Baaki saari technologies — HTML, CSS, JavaScript, React.js, Node.js, Express.js, MySQL, Socket.io, QR Code, REST API — use hui hain. Neeche har technology ka code alag-alag section me diya gaya hai.

---

## 1. HTML

**File:** `frontend/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,..." />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>KrishiSetu - Smart Farmer Procurement & Live Queue Platform</title>
    <meta name="description" content="Smart Slot Booking, Real-time Mandi Queue Tracking, Digital Quality Inspection, J-Form Generation and DBT Payment Settlement." />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

Ye single HTML shell hai (Vite + React SPA pattern) — poora UI iske andar `<div id="root">` me React se mount hota hai.

---

## 2. CSS

**File:** `frontend/src/styles/index.css` (design system + responsive styling)

```css
:root {
  --primary: #15803d;
  --primary-dark: #14532d;
  --primary-light: #22c55e;
  --secondary: #d97706;
  --accent: #0284c7;
  --success: #16a34a;
  --warning: #eab308;
  --danger: #dc2626;
  --bg-main: #f8fafc;
  --bg-card: #ffffff;
  --text-main: #0f172a;
  --radius-sm: 8px;
  --radius-lg: 18px;
  --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.08);
}
```

Is file me CSS variables, cards, modals, navbar, buttons, badges, queue-tracker animations, responsive media queries — sab kuch define hai. Ye pure CSS3 hai (koi framework/Tailwind nahi), inline className-based styling React components ke sath.

---

## 3. JavaScript (Vanilla / Utility Logic)

Non-React plain JS files jo data & config handle karte hain:

- `frontend/src/data/upDistricts.js` — UP ke districts ki static list (dropdowns ke liye)
- `frontend/src/i18n/translations.js` — Hindi/English translation strings object
- `frontend/vite.config.js` — build tool config

```js
// frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: true }
});
```

Backend side pure Node.js/JS logic (non-Express specific) — DB pooling, JWT, QR generation — in sab me core JavaScript (async/await, promises, array/object methods) use hua hai.

---

## 4. React.js

**Component/Page files (`.jsx`)** — total 15 files:

```
frontend/src/main.jsx
frontend/src/App.jsx
frontend/src/context/AuthContext.jsx
frontend/src/context/LanguageContext.jsx
frontend/src/components/Navbar.jsx
frontend/src/components/DigitalTokenModal.jsx
frontend/src/components/FarmerAuthModal.jsx
frontend/src/components/FlowPipelineBanner.jsx
frontend/src/components/JFormReceiptModal.jsx
frontend/src/components/QRScannerModal.jsx
frontend/src/components/SMSNotificationBanner.jsx
frontend/src/pages/LandingPage.jsx
frontend/src/pages/farmer/FarmerDashboard.jsx
frontend/src/pages/farmer/BookSlot.jsx
frontend/src/pages/farmer/LiveQueueTracker.jsx
frontend/src/pages/farmer/PaymentTracker.jsx
frontend/src/pages/centre/CentreDashboard.jsx
frontend/src/pages/admin/AdminDashboard.jsx
```

**Entry point:**
```jsx
// frontend/src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**App.jsx (Hooks + component composition):**
```jsx
import React, { useState } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
...
function AppContent() {
  const [activeTab, setActiveTab] = useState('landing');
  const { lang, t } = useLanguage();
  ...
}
```

React ke concepts jo use hue: `useState`, `useEffect`, Context API (`AuthContext`, `LanguageContext`), component props, conditional rendering, modals as components.

---

## 5. Node.js

**File:** `backend/server.js` (Node runtime entry — HTTP server + Socket.io attach)

```js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🌾 SIH 2026 Kisan Procure Server running on http://localhost:${PORT}`);
});
```

`backend/package.json` confirms Node.js runtime dependencies: `express`, `mysql2`, `socket.io`, `jsonwebtoken`, `qrcode`, `cors`, `dotenv`, `morgan`.

---

## 6. Express.js

**Routing layer** (`backend/routes/*.js` — 7 files) + **Middleware** (`backend/middleware/authMiddleware.js`)

```js
// backend/routes/tokenRoutes.js
const express = require('express');
const router = express.Router();
const tokenController = require('../controllers/tokenController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/book', authMiddleware, tokenController.bookSlot);
router.get('/my-tokens', authMiddleware, tokenController.getMyTokens);
router.get('/search', tokenController.searchTokens);
router.get('/details/:identifier', tokenController.getTokenDetails);
router.put('/:id/cancel', authMiddleware, tokenController.cancelToken);

module.exports = router;
```

```js
// backend/middleware/authMiddleware.js (JWT-based route protection)
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET || '...');
  req.user = decoded;
  next();
};
```

App-level Express setup (in `server.js`):
```js
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tokens', require('./routes/tokenRoutes'));
```

Controllers (business logic layer, `backend/controllers/*.js` — 6 files): `authController`, `centreController`, `tokenController`, `queueController`, `procurementController`, `paymentController`, `analyticsController`.

---

## 7. Database — MySQL

**Files:** `backend/database/schema.sql`, `backend/database/seed.sql`, `backend/config/db.js`

```js
// backend/config/db.js — connection pool
const mysql = require('mysql2/promise');
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'sih_kisan_procure',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 15
});
module.exports = pool;
```

```sql
-- backend/database/schema.sql (excerpt)
CREATE DATABASE IF NOT EXISTS `sih_kisan_procure`;

CREATE TABLE `procurement_centres` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `centre_name` VARCHAR(150) NOT NULL,
    `centre_code` VARCHAR(30) NOT NULL UNIQUE,
    `total_counters` INT NOT NULL DEFAULT 4,
    ...
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(120) NOT NULL,
    `mobile_number` VARCHAR(15) NOT NULL UNIQUE,
    `role` ENUM('farmer', 'centre_officer', 'admin') NOT NULL DEFAULT 'farmer',
    FOREIGN KEY (`assigned_centre_id`) REFERENCES `procurement_centres`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

Total tables include: `procurement_centres`, `users`, `commodities`, `centre_slot_configs`, `procurement_tokens`, `quality_inspections`, `weighment_records`, `procurement_receipts`, `payments`, `notifications`. Queries use parameterized `pool.query()` calls (prevents SQL injection) throughout the controllers.

---

## 8. Socket.io (Real-time communication)

**Backend:** `backend/socket/queueSocket.js`
```js
module.exports = function (io) {
  io.on('connection', (socket) => {
    socket.on('join_centre', (centreId) => {
      socket.join(`centre_${centreId}`);
    });
    socket.on('join_farmer', (farmerId) => {
      socket.join(`farmer_${farmerId}`);
    });
    socket.on('leave_centre', (centreId) => {
      socket.leave(`centre_${centreId}`);
    });
    socket.on('disconnect', () => {});
  });
};
```

Attached in `server.js`:
```js
const io = new Server(server, { cors: { origin: '*', methods: ['GET','POST','PUT','DELETE'] } });
app.set('io', io);
require('./socket/queueSocket')(io);
```

**Frontend:** `frontend/src/api/apiClient.js`
```js
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  transports: ['websocket', 'polling'],
  reconnectionAttempts: 10,
  autoConnect: true
});
```

Ye real-time live queue updates (`LiveQueueTracker.jsx`) aur centre/admin dashboards ke liye use hota hai — jab bhi koi token check-in ya call-next hota hai, connected clients ko turant push update milta hai (bina page refresh ke).

---

## 9. Firebase

**Status: NOT USED in this project.**

Maine `package.json` (both frontend & backend) aur poora source code scan kiya — kahin bhi `firebase` package, import, ya config (`firebaseConfig`, Firestore, Firebase Auth, FCM) nahi mila. Auth yahan **JWT (jsonwebtoken) + MySQL** se ho raha hai, real-time Firebase Realtime DB ki jagah **Socket.io** use hua hai. Agar aapko report me Firebase dikhana zaroori hai, to bata dijiye — main isko integrate karke dikha sakta hoon (e.g., notifications ke liye FCM).

---

## 10. QR Code

**Backend generation** — `backend/controllers/tokenController.js` (using `qrcode` npm package)
```js
const QRCode = require('qrcode');

const qrPayload = JSON.stringify({
  token: tokenNumber,
  farmer_id,
  centre_id,
  date: slot_date,
  window: slot_time_window,
  qtl: estimated_quantity_qtl,
  ts: Date.now()
});

const qrDataUrl = await QRCode.toDataURL(qrPayload, {
  errorCorrectionLevel: 'H',
  margin: 2,
  scale: 6,
  color: { dark: '#0f392b', light: '#ffffff' }
});
```
Har booking par ek unique QR code (base64 PNG) generate hota hai jisme token details encode hote hain, aur DB me `qr_code_hash` ke sath store hota hai.

**Frontend scanning/verification** — `frontend/src/components/QRScannerModal.jsx` (uses `html5-qrcode` package)
```jsx
import { QrCode, X, Search, CheckCircle, AlertCircle, Camera } from 'lucide-react';

export const QRScannerModal = ({ onClose, onScanSuccess }) => {
  const handleVerify = async (tokenVal) => {
    const res = await apiRequest('/queue/checkin', 'POST', {
      token_number: val.trim()
    });
    ...
  };
```

**Display** — `DigitalTokenModal.jsx` me generated QR image ko `<img src={qrDataUrl}>` se render kiya jata hai, jo farmer apne mobile me dikha sakta hai centre par scan karwane ke liye.

---

## 11. REST API

Backend saara data-exchange **REST API** pattern follow karta hai (`server.js` me mount):

```js
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/centres', require('./routes/centreRoutes'));
app.use('/api/tokens', require('./routes/tokenRoutes'));
app.use('/api/queue', require('./routes/queueRoutes'));
app.use('/api/procurement', require('./routes/procurementRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
```

**Sample endpoints:**

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Farmer registration |
| POST | `/api/auth/login` | Login (returns JWT) |
| POST | `/api/tokens/book` | Book procurement slot + generate QR |
| GET | `/api/queue/centre/:centreId` | Live queue for a centre |
| POST | `/api/queue/checkin` | QR/token check-in |
| POST | `/api/queue/centre/:centreId/call-next` | Call next token |
| GET | `/api/payments/track` | Track farmer payment |
| GET | `/api/analytics/dashboard` | Admin analytics |

**Frontend consumption** — `frontend/src/api/apiClient.js`:
```js
export const apiRequest = async (endpoint, method = 'GET', data = null, token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  const storedToken = token || localStorage.getItem('kisan_token');
  if (storedToken) headers['Authorization'] = `Bearer ${storedToken}`;

  const options = { method, headers };
  if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
    options.body = JSON.stringify(data);
  }
  const response = await fetch(`http://localhost:5000/api${endpoint}`, options);
  return await response.json();
};
```

Ye ek generic REST client hai jo saare `.jsx` pages/components se JSON data fetch/post karne ke liye use hota hai (JWT token har request ke sath Authorization header me jaata hai).

---

## Summary Table

| # | Technology | Kahan use hua |
|---|---|---|
| 1 | HTML | `frontend/index.html` |
| 2 | CSS | `frontend/src/styles/index.css` |
| 3 | JavaScript | Utility/data files, config files, core Node logic |
| 4 | React.js | `frontend/src/**/*.jsx` (17 component/page files) |
| 5 | Node.js | `backend/server.js` + runtime |
| 6 | Express.js | `backend/routes/*.js`, `backend/middleware/*.js` |
| 7 | MySQL | `backend/database/*.sql`, `backend/config/db.js`, controllers |
| 8 | Socket.io | `backend/socket/queueSocket.js`, `frontend/src/api/apiClient.js` |
| 9 | Firebase | ❌ Not used in this project |
| 10 | QR Code | `tokenController.js` (generate), `QRScannerModal.jsx` / `DigitalTokenModal.jsx` (scan/display) |
| 11 | REST API | All `backend/routes/*.js` + `frontend/src/api/apiClient.js` |
