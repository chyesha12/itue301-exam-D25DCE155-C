# SwiftParcel – Courier Booking & Tracking System

## Project overview
SwiftParcel is a full-stack courier booking and parcel-tracking application. Customers can authenticate, book parcels from operational hubs, view their parcel history, and cancel bookings that are still in the `booked` state. Agents can update parcel delivery status and hub operational status.

## Technology stack
- Frontend: React, Vite, React Router
- Backend: Node.js, Express
- Database: MongoDB Atlas with Mongoose
- Authentication: JWT and bcrypt
- Hub cache: node-cache (60-second TTL)
- Asynchronous notification simulation: Node.js EventEmitter

## Project structure
```text
SwiftParcel/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── events/
│   ├── listeners/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   └── .env.example
└── README.md
```

## Setup and execution

### Backend
```bash
cd backend
npm install
npm install node-cache
```
Create `backend/.env` using `backend/.env.example`, then set your own MongoDB connection string and a new strong JWT secret. Never commit `.env`.

Start the API:
```bash
npm start
```
The API runs on `http://localhost:5000` when `PORT=5000`.

### Frontend
```bash
cd frontend
npm install
```
Create `frontend/.env` using `frontend/.env.example`. Set:
```env
VITE_API_URL=http://localhost:5000/api/v1
```
Start the frontend:
```bash
npm run dev
```

For a production build and local preview:
```bash
npm run build
npm run preview
```

## Environment example files
`backend/.env.example` must contain placeholders only:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_new_long_random_secret
```

`frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

## API endpoint reference

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a customer |
| POST | `/api/v1/auth/login` | Public | Authenticate and return a JWT |
| GET | `/api/v1/hubs` | Public | List hubs; response is cached |
| PATCH | `/api/v1/hubs/:id` | Agent | Change a hub's operational flag |
| POST | `/api/v1/parcels` | Customer | Book a parcel |
| GET | `/api/v1/parcels/my` | Customer | List the signed-in customer's parcels |
| PATCH | `/api/v1/parcels/:id/cancel` | Customer / owner | Cancel own parcel if still booked |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Advance parcel status by one step |

## Parcel pricing
Standard charge = `₹50 + (₹20 × weightKg)`.
Express charge = standard charge × `1.5`.
The backend rounds the result to the nearest rupee and calculates the charge itself rather than trusting a client-supplied charge.

Example: a 2 kg Express parcel costs `(50 + 20 × 2) × 1.5 = ₹135`.

## Data models
- Customer: name, unique email, bcrypt password hash, phone, role, timestamps.
- Hub: name, city, six-digit pincode, operational flag, timestamps.
- Parcel: unique tracking ID, customer reference, origin hub reference, destination city, weight, service type, charge, status, timestamps.
- Parcel history index: `{ customerId: 1, createdAt: -1 }`.

## Authentication and authorization
Registration creates customers with the `customer` role. Login verifies the bcrypt password and issues a JWT containing the user ID and role with a one-hour expiry. Protected routes use bearer-token authentication and role authorization. Passwords are excluded from normal Customer queries and are not returned in the login response.

## Parcel status rules
Normal progression is:
`booked → in-transit → out-for-delivery → delivered`.
The API permits only the next step in this sequence. A customer may cancel only a parcel they own while its status is `booked`.

## Hub caching
Hub responses are cached in `node-cache` for 60 seconds. `GET /api/v1/hubs` reports `X-Cache: MISS` when reading from MongoDB and `X-Cache: HIT` when serving the cached response. Updating a hub clears the cached `hubs` entry so the next GET should be a MISS.

The following five measurements were recorded in Thunder Client for `GET /api/v1/hubs`:

| Request | Cache header | Response time |
|---|---|---:|
| 1 | MISS | 7 ms |
| 2 | HIT | 8 ms |
| 3 | HIT | 9 ms |
| 4 | HIT | 9 ms |
| 5 | HIT | 8 ms |

Average across all five requests: **8.2 ms**. Average for the four HIT requests: **8.5 ms**. These are the measurements supplied from the Thunder Client response screenshots. The cache invalidation behavior should be verified separately by updating a hub and confirming that the next GET returns `X-Cache: MISS`.

## Event-driven notification
After a parcel is saved and the API responds with HTTP 201, the backend emits `parcel-booked`. A separate listener logs notification start, waits two seconds, and logs notification completion. This is a simulated notification, not a real SMS integration.

## Frontend features
- Login page and AuthContext for customer, token, and role state.
- Role-protected routes for customer and agent pages.
- Parcel booking form with operational hub selection and live charge estimate.
- My Parcels page with status filtering and cancellation for booked parcels.
- Parcel cards with status styling and an Express label.
- Agent panel for advancing parcel status.
- AgentPanel is imported with `React.lazy()` and rendered through `Suspense`.

## Lazy-loading evidence
The production build generated a separate `AgentPanel-*.js` chunk. In the submitted browser Network screenshot, the AgentPanel chunk loaded with HTTP 200 when the Agent Panel route was opened under 3G throttling. The observed transfer size was approximately 1.1 kB and the displayed request time was approximately 2.05 seconds in that capture. These values describe that screenshot, not a general performance guarantee.

## Richardson Maturity Model
This API is best described as Level 2: it uses resource-oriented URLs and HTTP methods such as GET, POST, and PATCH. It does not expose hypermedia controls for Level 3.

## Multi-instance scaling analysis
The current node-cache and EventEmitter instances are process-local. With multiple backend instances, cache contents would not be shared and an event emitted in one process would not automatically reach listeners in another. A shared cache such as Redis and a durable queue or pub/sub system would support cross-instance coordination. The API instances should remain stateless.

