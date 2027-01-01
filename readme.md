# TechSupport.ai

TechSupport.ai routes technical support tickets to moderators based on their skills. Users describe the problem in their own words. Gemini suggests a priority, troubleshooting steps and relevant skills while the user gets back to work.

[Open the live app](https://techsupportai.vercel.app) · [Product tour](#product-tour) · [Run locally](#run-locally) · [API reference](#api-reference)

![Support queue showing eight issues, their status, priority and creation time](./screenshots/tickets-list.jpg)

## Product tour

### What happens when a VPN drops after sleep?

A user reports that their Mac stays connected to Wi-Fi after waking up, but the VPN disconnects. They describe the symptoms and submit the ticket without choosing a priority or finding a specialist.

| Sign in | Report the issue |
| --- | --- |
| [![Sign-in form with email and password fields](./screenshots/sign-in.jpg)](./screenshots/sign-in.jpg) | [![New ticket form with the VPN symptoms filled in](./screenshots/new-ticket.jpg)](./screenshots/new-ticket.jpg) |

In this example, the ticket gets **high priority** and goes to **Maya**, a moderator with VPN and macOS experience. The notes suggest comparing the wake time with the VPN logs to check whether the session expired during sleep.

![VPN ticket showing the original report, troubleshooting notes, priority, assigned moderator and related skills](./screenshots/ticket-details.jpg)

### Who can see what?

| Role | Ticket access | Team access |
| --- | --- | --- |
| User | Submit and track personal requests in **My tickets** | None |
| Moderator | Submit tickets and review the full queue in **All tickets** | None |
| Admin | Same ticket access as a moderator | Search accounts by email, change roles and edit skills |

<details>
<summary><strong>Admin view</strong> · Manage users and routing skills</summary>

The skills saved here determine which moderators qualify for future assignments.

![Manage users showing admin, moderator and user badges alongside skills and edit controls](./screenshots/manage-users.jpg)

</details>

### On mobile

| Sign in | My tickets | Ticket details |
| :---: | :---: | :---: |
| ![Mobile sign-in page](./screenshots/mobile-sign-in.jpg) | ![A user’s three requests with priorities](./screenshots/mobile-tickets.jpg) | ![Mobile view of the VPN ticket and notes](./screenshots/mobile-details.jpg) |

*Screenshots show the local app with fictional accounts, sample tickets and illustrative triage notes. Live results vary.*

## How triage works

The React client sends the title and description to Express. The API saves the ticket in MongoDB and waits for Inngest to accept the event. The user can leave the page while the background job runs.

```mermaid
sequenceDiagram
    participant U as React
    participant A as Express
    participant D as MongoDB
    participant W as Inngest
    participant G as Gemini
    U->>A: Submit ticket
    A->>D: Save as TODO
    A->>W: Send ticket/created
    W-->>A: Event accepted
    A-->>U: 201 Created
    W->>G: Analyze title and description
    G-->>W: Priority, notes and skills
    W->>D: Save triage and set IN_PROGRESS
    W->>D: Find a moderator and save assignedTo
```

- **Routing.** The worker selects the first moderator whose skills match any suggested skill, ignoring case. If there’s no match, it looks for an admin. Without either, the ticket stays unassigned.
- **Recovery.** The [Gemini client](./ai-ticket-assistant/utils/ai.js) tries fallback models on timeouts, rate limits, selected HTTP errors and invalid JSON. The [Inngest function](./ai-ticket-assistant/inngest/functions/on-ticket-create.js) allows two retries and processes one ticket at a time.
- **Status.** `IN_PROGRESS` means the worker saved the triage result. Assignment runs in a separate step. Refresh the ticket to see the latest result.

## Run locally

Use Node.js 22 or 24, npm, a running MongoDB instance and a Gemini API key. The commands below use PowerShell.

### 1. Install both packages

```powershell
git clone https://github.com/SamarjeetRay/techsupport-ai.git
cd techsupport-ai
npm ci --prefix ai-ticket-assistant
npm ci --prefix ai-ticket-frontend
```

### 2. Configure the environment

Create `ai-ticket-assistant/.env` using the [backend sample](./ai-ticket-assistant/.env.sample). For a local database and local Inngest server, use these values and replace both placeholders.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/techsupport_ai
JWT_SECRET=replace_with_a_random_secret
GEMINI_API_KEY=replace_with_your_key
INNGEST_DEV=1
PORT=3000
```

Generate a fresh signing secret with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Set `GEMINI_MODEL` only if you want to override the preferred model.

Create `ai-ticket-frontend/.env` from the [frontend example](./ai-ticket-frontend/.env.example).

```dotenv
VITE_SERVER_URL=http://localhost:3000/api
```

Keep credentials in the backend. Vite exposes `VITE_` variables to the browser. Ticket titles and descriptions go to Gemini, so use fictional issues for testing.

### 3. Start three terminals

Run each command from the repository root in its own terminal.

| Service | Command | Check |
| --- | --- | --- |
| Express API | `npm run dev --prefix ai-ticket-assistant` | [Health check](http://localhost:3000/health) returns `OK` |
| Inngest | `npm run inngest-dev --prefix ai-ticket-assistant -- -u http://localhost:3000/api/inngest` | [Dev dashboard](http://localhost:8288) shows the registered functions |
| React | `npm run dev --prefix ai-ticket-frontend` | [Open the app](http://localhost:5173) |

### 4. Create a local support team

Every signup starts as a user. Register separate accounts for an admin, a moderator and a requester. To promote the first admin, run this in `mongosh` against your **local** database, replacing the email with the account you registered.

```javascript
use techsupport_ai
db.users.updateOne(
  { email: "admin@example.test" },
  { $set: { role: "admin" } }
)
```

Sign out and back in to refresh the role in the token. Open **Admin → Edit user**, choose **Moderator**, enter skills such as `Networking, VPN, macOS` and save.

## Verify the workflow

1. Sign in as the requester, open **New ticket** and describe the VPN issue from the tour.
2. Find the request in **My tickets**. Check the `ticket/created` run in Inngest, then refresh the ticket to see the priority, notes and assignee.
3. Sign in as a moderator and check **All tickets**. Sign in as the admin to verify the role and skill settings.
4. Try signing up with the same email again. The API should return `409 Conflict` and the form should explain that the account already exists.

If a ticket stays in `TODO`, check the Inngest run and the Gemini API key. If it has notes but no assignee, inspect the `assign-moderator` step and the available roles.

Run the frontend checks with `npm run lint --prefix ai-ticket-frontend` and `npm run build --prefix ai-ticket-frontend`.

## API reference

Protected requests use `Authorization: Bearer <token>`. The [authentication middleware](./ai-ticket-assistant/middlewares/auth.js) verifies the JWT. The controllers enforce access to [tickets](./ai-ticket-assistant/controllers/ticket.js) and [accounts](./ai-ticket-assistant/controllers/user.js).

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Check that Express is responding |
| POST | `/api/auth/signup` | Public | Register an email and password |
| POST | `/api/auth/login` | Public | Return a token and user profile |
| POST | `/api/auth/logout` | Signed in | Verify the token and acknowledge logout |
| GET | `/api/tickets` | Signed in | List tickets visible to the current role |
| POST | `/api/tickets` | Signed in | Save a title and description and request triage |
| GET | `/api/tickets/:id` | Owner, moderator or admin | Read a ticket and its triage results |
| GET | `/api/auth/users` | Admin | List accounts without password hashes |
| POST | `/api/auth/update-user` | Admin | Update a role and skills by email |

## Project map

| Layer | Code | Deployment |
| --- | --- | --- |
| Web | [React 19, Vite and React Router](./ai-ticket-frontend/src/App.jsx) · [Glass and color tokens](./ai-ticket-frontend/src/theme.css) | Vercel, root `ai-ticket-frontend` |
| API | [Node.js and Express 5](./ai-ticket-assistant/index.js) · JWT and bcrypt | Render, root `ai-ticket-assistant` |
| Storage | [Mongoose models](./ai-ticket-assistant/models/) | MongoDB Atlas |
| Background jobs | [Inngest functions](./ai-ticket-assistant/inngest/functions/) · Gemini REST API | Inngest Cloud via `/api/inngest` |

For deployment, set `VITE_SERVER_URL` to the public API origin followed by `/api`. Configure MongoDB, JWT, Gemini and the Inngest event and signing keys on the server. Omit `INNGEST_DEV` in production and sync the deployed `/api/inngest` endpoint with Inngest.
