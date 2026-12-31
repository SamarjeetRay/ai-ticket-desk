# TechSupportAI

A full-stack support ticket app where users submit issues, **Google Gemini** analyzes them in the background (priority, notes, and required skills), and tickets get assigned to a matching moderator.

- **Live App:** https://techsupportai.vercel.app
- **Backend API:** https://ai-ticket-assistant-backend-y3ze.onrender.com

## Screenshots

### Sign In (Liquid Glass)
![Sign In](./screenshots/sign-in.png)

### Create Ticket Modal (Liquid Glass)
![Create Ticket Modal](./screenshots/tickets-dashboard.png)

### All Tickets (AI-Triaged Priorities)
![Tickets List](./screenshots/tickets-list.png)

### Ticket Details & AI Triage Notes
![Ticket Details](./screenshots/ticket-details.png)

## What It Does

I built this project to learn how background jobs and AI APIs fit into a normal MERN-style backend. Instead of making the user wait for the AI response while creating a ticket, the backend saves the ticket right away and lets **Inngest** handle the Gemini API call and moderator assignment in the background.

### Features

- Sign up and log in with JWT authentication (`bcrypt` for password hashing)
- Three roles:
  - **User:** creates tickets and views their own tickets (with status, priority, skills, assigned moderator, and AI notes)
  - **Moderator:** views all tickets and AI triage details
  - **Admin:** views all tickets and manages user roles & skills from the `/admin` page
- Automatic ticket analysis using the Gemini API (`priority`, `helpfulNotes`, `relatedSkills`)
- Automatic assignment to a moderator whose skills match (falls back to an admin if no moderator matches)

## How It Works

1. A user submits a ticket from the frontend (`POST /api/tickets`).
2. The backend saves it in MongoDB with status `TODO` and triggers a `ticket/created` event in Inngest.
3. Inngest runs the `on-ticket-created` function in the background (one at a time, with retries).
4. The function calls the Gemini REST API to get a summary, priority, helpful notes, and required skills as JSON.
5. It updates the ticket in MongoDB and changes status to `IN_PROGRESS`.
6. It searches for a moderator with matching skills and sets `assignedTo` (or falls back to an admin).

## Tech Stack

- **Frontend:** React 19, Vite, React Router, CSS, Lucide (deployed on Vercel)
- **Backend:** Node.js, Express 5, Mongoose, JWT, bcrypt (deployed on Render)
- **Database:** MongoDB Atlas
- **AI:** Google Gemini REST API (with fallback models in case a model hits `503`/`429`)
- **Background Jobs:** Inngest Cloud (handles retries, step caching, and gives a dashboard to inspect runs)

## API Routes

- `POST /api/auth/signup` — create a new user account
- `POST /api/auth/login` — log in and get a JWT
- `POST /api/auth/logout` — verify token and log out
- `GET /api/auth/users` — list all users (admin only)
- `POST /api/auth/update-user` — update role and skills (admin only)
- `POST /api/tickets` — create a ticket
- `GET /api/tickets` — get own tickets (user) or all tickets (moderator/admin)
- `GET /api/tickets/:id` — get details of one ticket
- `POST /api/inngest` — Inngest webhook endpoint

## Run Locally

```bash
git clone https://github.com/SamarjeetRay/techsupport-ai.git
cd techsupport-ai

# Backend
cd ai-ticket-assistant
npm install

# Frontend
cd ../ai-ticket-frontend
npm install
```

Copy `ai-ticket-assistant/.env.sample` to `ai-ticket-assistant/.env` and add your `MONGO_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`. Then run these in three terminals:

```bash
# Terminal 1 - Backend (http://localhost:3000)
cd ai-ticket-assistant && npm run dev

# Terminal 2 - Inngest Dev Server (http://localhost:8288)
cd ai-ticket-assistant && npm run inngest-dev

# Terminal 3 - Frontend (http://localhost:5173)
cd ai-ticket-frontend && npm run dev
```

## Notes / Things I'd Add Next

- Ability for moderators to update ticket status (`RESOLVED`, `CLOSED`) and reply
- Filter tickets by status, priority, or assigned moderator
- Email notifications on ticket assignment
