# TechSupportAI

A full-stack support ticket app where users submit issues, **Google Gemini** analyzes them in the background (priority, troubleshooting notes, and required skills), and **Inngest** automatically assigns each ticket to a matching moderator.

- **Live App:** https://techsupportai.vercel.app
- **Backend API:** https://ai-ticket-assistant-backend-y3ze.onrender.com

## Screenshots

### Sign In
![Sign In](./screenshots/sign-in.png)

### Create Ticket Modal
![Create Ticket Modal](./screenshots/tickets-dashboard.png)

### All Tickets (AI-Triaged Priorities)
![Tickets List](./screenshots/tickets-list.png)

### Ticket Details & AI Triage Notes
![Ticket Details](./screenshots/ticket-details.png)

## What It Does

Instead of making the user wait for an AI response when submitting a ticket, the Express backend saves the ticket immediately with status `TODO` and emits a `ticket/created` event. Inngest processes the Gemini API call and moderator assignment asynchronously with retries and model fallback.

### Features

- **Authentication:** Sign up and sign in with JWT and `bcrypt` password hashing. Duplicate email signups return `409 Conflict` with a clear message.
- **Role-based access:**
  - **User:** submits tickets and views only their own tickets (`My tickets`).
  - **Moderator:** views all tickets (`All tickets`) and AI triage details.
  - **Admin:** views all tickets and manages user roles and skills at `/admin`.
- **AI triage in the background:** Calls the Google Gemini REST API to generate `summary`, `priority` (`low`, `medium`, `high`), `helpfulNotes`, and `relatedSkills`.
- **Resilient fallback & retries:** Tries multiple Gemini models automatically on `404`, `429`, `5xx`, timeout, empty, or malformed JSON responses, and throws if every model fails so Inngest retries the step instead of leaving tickets stuck in `TODO`.
- **Skill-based routing:** Matches extracted `relatedSkills` (case-insensitive) against moderators' skill lists, falling back to an admin if no moderator matches.
- **Responsive UI:** Works across desktop, tablet, and mobile viewports (with a compact header account badge on narrow screens, Liquid Glass panels driven by centralized CSS variables in `src/theme.css`, and opaque fallbacks for `prefers-reduced-transparency` and `prefers-contrast: more`).

## How It Works

```mermaid
flowchart LR
  U[User] -->|POST /api/tickets| API[Express API]
  API -->|Save TODO| DB[(MongoDB)]
  API -->|ticket/created| ING[Inngest]
  ING -->|gemini-triage| AI[Gemini REST API]
  AI -->|JSON + fallback/retries| ING
  ING -->|Update IN_PROGRESS + notes| DB
  ING -->|Match moderator skills| DB
```

1. A user submits a ticket from the frontend (`POST /api/tickets`).
2. The backend saves it in MongoDB with status `TODO` and sends a `ticket/created` event to Inngest.
3. Inngest runs `on-ticket-created` (concurrency limit `1`, `retries: 2`).
4. `gemini-triage` calls the Gemini REST API to produce structured JSON (`summary`, `priority`, `helpfulNotes`, `relatedSkills`).
5. `ai-processing` normalizes priority/skills and updates the ticket to `IN_PROGRESS` in MongoDB.
6. `assign-moderator` looks up a moderator with matching skills (or falls back to an admin) and sets `assignedTo`.

## Project Structure

```text
.
├── ai-ticket-assistant/         # Backend (Node.js, Express 5, Mongoose, Inngest)
│   ├── controllers/             # auth & ticket handlers
│   ├── inngest/                 # Inngest client and background functions
│   │   └── functions/           # on-signup.js, on-ticket-create.js
│   ├── middlewares/             # JWT auth middleware
│   ├── models/                  # User & Ticket Mongoose schemas
│   ├── routes/                  # /api/auth and /api/tickets routes
│   ├── utils/                   # ai.js (Gemini REST client with fallbacks)
│   ├── .env.sample
│   └── index.js
├── ai-ticket-frontend/          # Frontend (React 19, Vite, React Router)
│   ├── public/                  # favicon & headset hero artwork
│   ├── src/
│   │   ├── components/          # NewTicket, SubmitForm, TicketMeta, ReadState
│   │   ├── lib/                 # client.js (API & session helpers)
│   │   ├── pages/               # Access, Desk, Details, People (/admin)
│   │   ├── App.jsx
│   │   ├── desk.css
│   │   └── theme.css            # Palette, Liquid Glass & depth CSS variables
│   ├── .env.example
│   └── vercel.json              # SPA rewrite rule for client-side routes
└── screenshots/                 # README previews (1280×800)
```

## Tech Stack

- **Frontend:** React 19, Vite 6, React Router 7, CSS custom properties, Lucide icons, Inter (`@fontsource-variable/inter`)
- **Backend:** Node.js, Express 5, Mongoose 8, JWT, `bcrypt`, CORS
- **Database:** MongoDB Atlas
- **AI:** Google Gemini REST API (`gemini-3.5-flash-lite` default with fallback models)
- **Background Jobs:** Inngest Cloud (`on-ticket-created`, `on-user-signup`)
- **Hosting:** Vercel (frontend) & Render (backend API)

## API Routes

| Method & Path | Access | Description |
| :--- | :--- | :--- |
| `POST /api/auth/signup` | Public | Create a new user account (`role` defaults to `user`; `409` on duplicate email) |
| `POST /api/auth/login` | Public | Sign in and receive a JWT + user object |
| `POST /api/auth/logout` | Authenticated | Verify token and sign out |
| `GET /api/auth/users` | Admin only | List all users (password omitted) |
| `POST /api/auth/update-user` | Admin only | Update a user's role and skills |
| `POST /api/tickets` | Authenticated | Create a ticket and enqueue `ticket/created` |
| `GET /api/tickets` | Authenticated | Return own tickets (`user`) or all tickets (`moderator`/`admin`) |
| `GET /api/tickets/:id` | Authenticated | Return details of a single ticket |
| `POST /api/inngest` | Inngest webhook | Serve Inngest background functions |

## Environment Variables

### Backend (`ai-ticket-assistant/.env`)

Copy `ai-ticket-assistant/.env.sample` to `ai-ticket-assistant/.env`:

| Variable | Purpose |
| :--- | :--- |
| `MONGO_URI` | MongoDB connection string (`mongodb://127.0.0.1:27017/techsupport-ai` for local) |
| `JWT_SECRET` | Secret used to sign and verify JWT tokens |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Optional preferred model (defaults to `gemini-3.5-flash-lite`) |
| `APP_URL` | Backend base URL (e.g. `http://localhost:3000`) |

### Frontend (`ai-ticket-frontend/.env`)

Copy `ai-ticket-frontend/.env.example` to `ai-ticket-frontend/.env`:

| Variable | Purpose |
| :--- | :--- |
| `VITE_SERVER_URL` | Backend API base URL including `/api` (e.g. `http://localhost:3000/api`) |

## Run Locally

```bash
git clone https://github.com/SamarjeetRay/techsupport-ai.git
cd techsupport-ai

# Backend dependencies
cd ai-ticket-assistant
npm install

# Frontend dependencies
cd ../ai-ticket-frontend
npm install
```

Configure the `.env` files above, then start each service in its own terminal:

```bash
# Terminal 1 — Backend API (http://localhost:3000)
cd ai-ticket-assistant && npm run dev

# Terminal 2 — Inngest Dev Server (http://localhost:8288)
cd ai-ticket-assistant && npm run inngest-dev

# Terminal 3 — Frontend (http://localhost:5173)
cd ai-ticket-frontend && npm run dev
```

## Deployment Notes

- **Frontend (Vercel):** Root directory set to `ai-ticket-frontend`, `VITE_SERVER_URL` set to the Render backend `/api` URL, and SPA fallback handled by `ai-ticket-frontend/vercel.json`.
- **Backend (Render):** Root directory set to `ai-ticket-assistant` with `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and Inngest keys configured in the service environment.
- **First admin account:** Signups always default to `role: "user"`. After creating your account, change its `role` field to `"admin"` in MongoDB Atlas (`users` collection), then sign in to manage moderators and skills at `/admin`.

## Planned Improvements

- Allow moderators to update ticket status (`RESOLVED`, `CLOSED`) and post replies
- Filter and search tickets by status, priority, or assigned moderator
- Email notifications when a ticket is assigned
