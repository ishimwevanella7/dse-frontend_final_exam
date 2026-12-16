# ParkFlow Backend

Production-oriented Node.js, Express.js and MySQL REST API for ParkFlow parking operations.

## Technology choice

MySQL was selected for its reliable relational transactions and referential integrity. Transactions protect vehicle entry, payment, session completion and slot release.

## Requirements

- Node.js 20 or newer
- MySQL 8 or newer
- Postman or another API client

## Installation

```bash
npm install
cp .env.example .env
```

Create the database and tables:

```bash
npm run migrate
npm run seed
npm run dev
```

The API starts at `http://localhost:5000` by default.

## Environment

Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `CORS_ORIGIN` and `PORT`. Never commit `.env`.

Seed login:

```text
Email: aline@parkflow.rw
Password: MarketDemo26
```

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register an attendant |
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| GET | `/api/facilities` | Authorized facility list |
| POST | `/api/facilities` | Create facility |
| GET | `/api/facilities/:facilityId` | Facility details |
| GET | `/api/facilities/:facilityId/slots` | Facility slots |
| GET | `/api/team` | Team members sharing the user's assigned facilities |
| POST | `/api/sessions` | Register vehicle entry |
| GET | `/api/sessions` | Search/list active sessions |
| POST | `/api/sessions/:sessionId/checkout` | Pay and complete session |
| GET | `/api/dashboard` | Dashboard summary |
| GET | `/api/dashboard/reports` | Date/facility report |
| GET | `/api/dashboard/audit` | Audit records |

Send `Authorization: Bearer <token>` for private endpoints. Facility, session, dashboard, report, audit and team responses are restricted to facilities assigned to the authenticated user, including parking owners. Assign users through `user_facility_access`.

## Vehicle entry

```json
{
  "facilityId": "11111111-1111-4111-8111-111111111111",
  "slotId": "<parking slot UUID>",
  "registrationNumber": "RAA123A",
  "vehicleType": "CAR",
  "phone": "+250...",
  "photoReference": "uploads/vehicle.jpg"
}
```

## Checkout

```json
{
  "facilityId": "11111111-1111-4111-8111-111111111111",
  "method": "MOBILE_MONEY",
  "amount": 500,
  "reference": "SIM-123456",
  "status": "SUCCESS"
}
```

Use exact calculated fee. `PENDING` and `FAILED` payment attempts do not release the session.

## Tests

```bash
npm test
```

## Security

Passwords use bcrypt, private endpoints use JWT middleware, role checks are enforced, facility access is restricted, SQL uses parameterized statements, Helmet adds secure headers, CORS is allowlisted, request bodies are limited, validation is centralized and rate limiting is enabled.

## Deployment

Set `NODE_ENV=production`, provide a production database and a strong random `JWT_SECRET`, configure `CORS_ORIGIN` for the deployed frontend, run migrations and start with `npm start`. Do not expose the MySQL port publicly.
