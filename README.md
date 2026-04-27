**live site**: https://mini-crm-eosin-nu.vercel.app
Use the demo credentials shown on the login page:
Email: john@example.com
Password: password123# Mini CRM Assignment
 https://mini-crm-eosin-nu.vercel.app/login

**Mini CRM built with the required MERN stack:**

- Frontend: React, React Router, Axios, TanStack Query, MUI
- Backend: Node.js, Express, MongoDB, Mongoose
- Auth: JWT access token, bcrypt

## Features

- Login with JWT token storage
- Dashboard stats via aggregation APIs
- Leads CRUD with pagination, search, filtering, and soft delete
- Companies create, list, details, and associated leads
- Tasks create, assign to users, and restricted status updates

## Local setup

1. Review `server/.env`
2. Set `JWT_SECRET`
3. Optional: set `MONGODB_URI` for a real MongoDB instance. If left blank, the app uses an in-memory MongoDB for local demo runs.
4. Install dependencies:
   - `npm install --prefix server`
   - `npm install --prefix client`
5. Seed demo data:
   - `npm run seed --prefix server`
6. Start the apps:
   - `npm run dev --prefix server`
   - `npm run dev --prefix client`



Demo login after seed:

- `john@example.com`
- `password123`

## Authorization logic

- Every protected API expects `Authorization: Bearer <token>`.
- The backend verifies the JWT in `protect` middleware and attaches the current user to `req.user`.
- Only authenticated users can access dashboard, leads, companies, tasks, and users endpoints.
- Task status updates are restricted in `PATCH /api/tasks/:id/status`: the backend compares `task.assignedTo` with `req.user._id` and rejects non-assigned users with `403`.
- Soft-deleted leads are hidden by default because lead list and company-detail queries always filter on `deletedAt: null`.
