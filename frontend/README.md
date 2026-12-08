# SwiftParcel – Courier Booking & Tracking System

**ITUE301-AWDF | Set A Practical Examination**

## 1. Project Overview

SwiftParcel is a full-stack Courier Booking and Tracking System developed using React, Node.js, Express.js and MongoDB.

The application allows customers to register, log in, book courier parcels, view their parcel history and cancel eligible bookings. Agents can manage hub availability and update parcel delivery statuses.

The system implements JWT authentication, role-based authorization, request logging, validation, caching, lazy loading and asynchronous event-driven notifications.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development server and build |
| React Router | Client-side routing |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modelling |
| JWT | User authentication |
| bcrypt | Password hashing |
| node-cache | Hub data caching |
| EventEmitter | Event-driven notifications |
| Thunder Client | API testing |

## 3. Project Structure

```text
SwiftParcel/
│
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
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## 4. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Visual Studio Code
- Thunder Client extension

### Backend Setup

Open the terminal:

```bash
cd backend
npm install
```

Install node-cache if it is not already listed in the backend dependencies:

```bash
npm install node-cache
```

Create a `.env` file inside the backend folder using `.env.example`.

Configure the following variables with your own credentials:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend server:

```bash
npm start
```

Backend URL:

`http://localhost:5000`

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the React application:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

### Production Build

Generate the production build:

```bash
npm run build
```

Run the production preview:

```bash
npm run preview
```

## 5. Application Features

### Customer Features

- Customer registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- View available courier hubs.
- Book courier parcels.
- Select origin hub and destination city.
- Select Standard or Express delivery.
- Automatically calculate parcel charges.
- View personal parcel booking history.
- Filter parcels by delivery status.
- Cancel parcels that are still in the booked status.

### Agent Features

- Agent-only dashboard.
- Update parcel delivery status.
- Manage hub operational availability.
- Access protected agent functionality.

### Frontend Components

| Component | Responsibility |
|---|---|
| LoginPage | Customer and agent login |
| BookParcelPage | Parcel booking form |
| MyParcelsPage | Customer parcel history |
| AgentPanel | Agent parcel management |
| ParcelCard | Displays individual parcel details |
| NavBar | Application navigation |
| ProtectedRoute | Authentication and role protection |
| AuthContext | Manages authentication state |

## 6. REST API Endpoints

Base URL:

`http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a customer |
| POST | `/auth/login` | Public | Authenticate a user |
| GET | `/hubs` | Public | Retrieve courier hubs |
| PATCH | `/hubs/:id` | Agent | Update hub operational status |
| POST | `/parcels` | Customer | Book a new parcel |
| GET | `/parcels/my` | Customer | Retrieve personal parcels |
| PATCH | `/parcels/:id/cancel` | Customer / Owner | Cancel an eligible parcel |
| PATCH | `/parcels/:id/status` | Agent | Update parcel delivery status |

## 7. Database Models

### Customer Model

Stores customer and agent account information.

Fields include:
- Name
- Email
- Password hash
- Phone
- Role
- Created and updated timestamps

Passwords are hashed using bcrypt.

### Hub Model

Stores courier hub information.

Fields include:
- Hub name
- City
- Pincode
- Operational status
- Created and updated timestamps

### Parcel Model

Stores parcel booking and tracking information.

Fields include:
- Tracking ID
- Customer ID
- Origin hub ID
- Destination city
- Weight
- Service type
- Charge
- Delivery status
- Created and updated timestamps

A compound index is used for customer parcel history:

```javascript
{ customerId: 1, createdAt: -1 }
```

## 8. Parcel Charge Calculation

The parcel charge is calculated on the backend.

**Standard Delivery:**

```text
Charge = 50 + (20 × Weight)
```

**Express Delivery:**

```text
Charge = (50 + (20 × Weight)) × 1.5
```

Example: For a 2 kg Express parcel:

```text
Standard Charge = 50 + (20 × 2)
                = ₹90

Express Charge = 90 × 1.5
               = ₹135
```

The backend calculates the final charge instead of trusting the charge supplied by the frontend.

## 9. Authentication and Authorization

SwiftParcel uses JSON Web Tokens (JWT) for authentication.

Authentication process:

1. Customer registers using the registration endpoint.
2. Password is hashed using bcrypt.
3. Customer logs in using email and password.
4. Backend verifies the password.
5. Backend generates a JWT containing the user ID and role.
6. The token expires after one hour.
7. Protected routes verify the token before allowing access.

Role-based authorization separates customer and agent permissions.

- Customers can book and manage their own parcels.
- Agents can update parcel statuses and hub availability.
- Unauthorized users receive HTTP 401.
- Users without the required role receive HTTP 403.

## 10. Parcel Status Management

The parcel delivery status follows this sequence:

```text
Booked
   |
   v
In-Transit
   |
   v
Out-for-Delivery
   |
   v
Delivered
```

The backend permits only the next valid status transition.

Customers can cancel their own parcels only when the status is `booked`.

## 11. Middleware and Error Handling

The backend uses the following middleware:

### Request Logger

Logs incoming HTTP requests, response status codes and response times.

### Authentication Middleware

Verifies JWT bearer tokens and attaches authenticated user information to the request.

### Authorization Middleware

Checks whether the authenticated user has the required role.

### Parcel Validation Middleware

Validates parcel booking input before database operations.

### 404 Middleware

Handles requests to unknown API routes.

### Global Error Handler

Handles forwarded errors such as validation errors, invalid MongoDB IDs and duplicate-key errors.

### HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Bad request or validation error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

## 12. Hub Caching

SwiftParcel uses `node-cache` to cache hub information.

Cache configuration:

```javascript
stdTTL: 60
```

Cached hub data remains valid for 60 seconds.

The API uses the following response headers:

**Cache MISS**

```text
X-Cache: MISS
```

A MISS indicates that hub data was fetched from the database.

**Cache HIT**

```text
X-Cache: HIT
```

A HIT indicates that cached data was returned.

When an agent updates a hub, the existing hub cache is invalidated so the next GET request fetches fresh data.

### Cache Performance Measurements

The following measurements were recorded using Thunder Client for GET `/api/v1/hubs`.

| Request | Cache Status | Response Time |
|---|---|---:|
| Request 1 | MISS | 7 ms |
| Request 2 | HIT | 8 ms |
| Request 3 | HIT | 9 ms |
| Request 4 | HIT | 9 ms |
| Request 5 | HIT | 8 ms |

**Average response time:**

```text
(7 + 8 + 9 + 9 + 8) / 5 = 8.2 ms
```

**Average HIT response time:**

```text
(8 + 9 + 9 + 8) / 4 = 8.5 ms
```

The first request fetched hub data from MongoDB. Subsequent requests returned cached data, demonstrating the cache HIT functionality.

## 13. Event-Driven Notification System

SwiftParcel uses Node.js EventEmitter to implement asynchronous notification handling.

When a parcel is successfully booked:

1. The parcel is saved in MongoDB.
2. The backend returns HTTP 201.
3. The backend emits a `parcel-booked` event.
4. The notification listener receives the event.
5. The listener simulates an SMS notification after a two-second delay.
6. Notification start and completion messages are logged in the backend terminal.

Example console output:

```text
[NOTIFY] start
[NOTIFY] done
```

This implementation demonstrates asynchronous event-driven processing. It simulates notifications and does not send a real SMS.

## 14. React Lazy Loading

SwiftParcel uses React.lazy() and Suspense for route-based lazy loading.

The AgentPanel component is loaded separately instead of being included in the initial JavaScript bundle.

Example:

```javascript
const AgentPanel = lazy(
  () => import("./pages/AgentPanel")
);
```

Suspense provides a fallback while the component loads.

```jsx
<Suspense fallback={<div>Loading Agent Panel...</div>}>
  <AgentPanel />
</Suspense>
```

### Production Build Verification

The production build generates a separate JavaScript file for AgentPanel.

The production Network tab confirmed:

- Separate AgentPanel JavaScript chunk generated.
- HTTP status: 200.
- Transfer size: approximately 1.1 kB.
- Observed loading time: approximately 2.05 seconds.
- Network throttling: 3G.

The component loads when the Agent Panel route is opened, demonstrating on-demand component loading.

## 15. Richardson Maturity Model

SwiftParcel follows **Level 2 of the Richardson Maturity Model**.

The API uses resource-based URLs and HTTP methods such as GET, POST and PATCH to perform operations.

It does not implement hypermedia-driven controls, which are required for Level 3.

## 16. Multi-Instance Scaling Analysis

The current application uses in-memory node-cache and EventEmitter.

If the backend runs on multiple instances:

- Each instance maintains its own local cache.
- Cache updates in one instance are not automatically shared with other instances.
- Events emitted in one process are not automatically delivered to listeners in other processes.

Possible improvements:

- Redis can be used for shared caching.
- A message queue or pub/sub system can distribute notification events.
- Stateless backend instances can support horizontal scaling.

These changes would improve reliability and support larger application workloads.

## 17. Testing and Verification

The application can be tested using Thunder Client.

| Test Case | Expected Result |
|---|---|
| Customer registration | HTTP 201 |
| Customer login | JWT token generated |
| Get hubs | HTTP 200 |
| Book valid parcel | HTTP 201 |
| Invalid parcel details | HTTP 400 |
| Customer views own parcels | HTTP 200 |
| Cancel booked parcel | Successful cancellation |
| Invalid authentication token | HTTP 401 |
| Wrong user role | HTTP 403 |
| Update parcel status as agent | Successful status update |
| First hub request | X-Cache: MISS |
| Repeated hub request | X-Cache: HIT |
| Update hub | Cache invalidated |
| Unknown API endpoint | HTTP 404 |

## 18. Conclusion

SwiftParcel demonstrates full-stack application development using React, Node.js, Express and MongoDB.

The project implements user authentication, role-based authorization, parcel booking, delivery tracking, database integration, middleware, caching, lazy loading and event-driven notifications.

It provides practical experience in REST API development, frontend-backend integration, database management, performance optimization and backend scalability.

---

**Project:** SwiftParcel – Courier Booking & Tracking System

**Course:** ITUE301-AWDF

**Examination:** Set A

**Roll Number:** D25DCE155

**Batch:** C 