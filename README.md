# Screening Operations Console

Frontend solution for the Mirantus Screening Operations Console case study.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for the backend)
- Node.js 18+ and npm (for the frontend)

---

## Setup & Run

### 1. Start the Backend

The backend is provided as a pre-built Docker image. Make sure Docker Desktop is running, then:

```bash
cd provided/backend
docker compose up
```

The API will be available at `http://localhost:4000`.

> The backend exposes a special `x-simulate-failure` request header. When set to `"true"`, the PATCH endpoints will return a 503 response — this is used to test the optimistic update rollback behavior.

### 2. Start the Frontend

In a separate terminal:

```bash
cd candidate/frontend
npm install
npm run dev
```

The application will be available at `http://localhost:3000`.

---

## Running Tests

Make sure the backend is running before starting the E2E tests.

### Unit Tests (Vitest)

Run without a server. Tests cover `validateRescheduleData` (including the 12h/24h edge case) and the summary count derivation logic.

```bash
cd candidate/frontend
npm run test
```

### E2E Tests (Playwright)

Requires both frontend and backend to be running.

```bash
cd candidate/frontend
npx playwright test
```

The E2E suite covers:
- Filtering appointments by location and status.
- Changing an appointment status and verifying the table updates.
- Simulating a backend failure and verifying the UI rolls back to the previous status.
- Rescheduling an appointment (valid and invalid — past date).

---

## Features Implemented

- **Appointment list** — fetched from the backend, displayed with TanStack Table, sortable by appointment time, filterable by location and status.
- **Inline status updates** — with optimistic UI update and rollback on simulated 503 failure (toast notification).
- **Reschedule modal** — date, time, and practitioner fields with client-side validation (no past times; required fields).
- **Summary view** — live count of appointments per status, reflecting current filters.
- **Dark Mode** — via `next-themes`, Material Design-aligned palette, consistent across all components.
- **Responsive layout** — optimized for both desktop and mobile viewports.

---

## Project Structure

```
candidate/
├── SPEC.md          # Specification + self-review notes
├── TASKS.md         # Task decomposition + execution notes
├── AI_USAGE.md      # How the AI agent was used and where it went wrong
├── README.md        # This file
└── frontend/
    └── src/
        ├── app/                  # Next.js App Router (layout, page, globals.css)
        ├── components/           # UI components (table, modal, summary, filters)
        └── lib/                  # API client, validation logic, utilities
```
