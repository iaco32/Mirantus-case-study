# Task Decomposition

This document outlines the step-by-step plan for building the Mirantus Screening Operations Console. Tasks are written to be independently verifiable — each one has a clear "done" state that can be confirmed without running the full application. In principle, tasks within the same section can be parallelized across team members or agents; tasks in later sections depend on earlier ones being complete.

---

## 1. Project Initialization & Setup

- [x] Set up Next.js with TypeScript and Tailwind CSS.
- [x] Configure `shadcn/ui` components for rapid and accessible UI development.
- [x] Install required libraries: `@tanstack/react-query`, `@tanstack/react-table`, `date-fns`, `lucide-react`.
- [x] Configure `vitest` and `@playwright/test` for unit and E2E testing.

> **Execution note:** Dependency conflicts (`ERESOLVE`) came up when installing Playwright and shadcn/ui alongside Next.js in the same pass — peer dependency mismatches with Babel plugins and Vite test tooling. Resolved with `--legacy-peer-deps`. In hindsight, setting up the test scaffolding separately (and verifying it's green) before adding the component library would have avoided this. See AI_USAGE.md §What I Would Do Differently.

---

## 2. API Integration Layer

> _Verifiable in isolation: the API client can be tested with `curl` or a REST client against the running backend without any UI._

- [x] Set up the TanStack Query `QueryClientProvider` in the Next.js layout.
- [x] Create an API client service to interact with the backend (`GET /appointments`, `PATCH /appointments/:id/status`, `PATCH /appointments/:id`).
- [x] Define the TypeScript types for the API responses (`Appointment`, `AppointmentStatus`).

---

## 3. UI Components Construction

> _Each component below is independently buildable and testable. They share types from §2 but do not depend on each other._

- [x] **Summary View:** Build a derived view component that counts appointments per status.
  - Verifiable: given a fixed array of appointments, the counts should match. Unit tested in `tests/unit/summary-view.test.ts`.

- [x] **Appointments Table:**
  - Configure TanStack Table columns and data source.
  - Implement sorting on the `appointmentTime` column.
  - Implement UI filters for `location` and `status`.
  - Verifiable: filtering and sorting produce the expected subset without touching the API.

- [x] **Status Dropdown:**
  - Create a dropdown component for inline status updates.
  - Wire it up with TanStack Query's `useMutation`.
  - Implement optimistic updates to update the cache instantly.
  - Implement rollback on mutation failure and display an error toast.
  - Verifiable: using the `x-simulate-failure` toggle, the UI should revert on 503.

- [x] **Reschedule Modal:**
  - Build a modal dialog with a form to select a new date/time and practitioner.
  - Add client-side validation (date cannot be in the past; all fields required).
  - Submit the mutation and invalidate the query on success to refresh the list.
  - Verifiable: attempting to submit with a past date returns an inline error; a valid future date closes the modal and updates the table row.

> **Execution note — time format edge case:** The `<input type="time">` element returns time in 12-hour format on en-US locale browsers. The validation function in `logic.ts` was constructing an ISO string as `dateStr + "T" + timeStr + ":00"`, which silently produced an invalid datetime — causing the "cannot reschedule to a past time" error to fire on valid future appointments. Fixed by: (1) adding `lang="en-GB"` to the input to force 24h format, and (2) adding an explicit `isNaN()` check in `validateRescheduleData`. This edge case was caught during manual testing and is now covered in `tests/unit/logic.test.ts`.

---

## 4. Main Page Assembly

- [x] Assemble the `SummaryView`, `Filters`, and `AppointmentsTable` on the main page.
- [x] Handle loading and empty states when data is being fetched or no results match the filters.

> **Execution note — render loop:** The first implementation had a logic error in how filtered data was derived from the TanStack Query cache. A derived state was computed in a way that caused a re-render cascade — the page would freeze within seconds of loading and the browser tab would consume all available memory. Caught via DevTools → Performance flamegraph. Refactored to separate the raw query result from the filtered view clearly.

---

## 5. Testing

> _Tests are separated by type. Unit tests (Vitest) run without a server; E2E tests (Playwright) require both frontend and backend running._

- [x] **Unit Tests:** Write Vitest tests for the utility functions.
  - `logic.test.ts`: covers `validateRescheduleData` — valid future date, past date rejection, invalid format, missing fields, and the 12h/24h edge case.
  - `summary-view.test.ts`: covers appointment count derivation logic.

- [x] **E2E Tests:** Write a Playwright script to verify the critical user flows:
  - Filtering the list by location and status.
  - Changing a status and verifying it reflects in the table.
  - Simulating a backend failure using `x-simulate-failure` and verifying the UI rolls back to the previous state.
  - Rescheduling an appointment with a valid future time.

> **Execution note:** The initial Playwright output still contained the boilerplate example test and was missing coverage for the reschedule validation and rollback scenarios. This was rejected and rewritten. The status update tests were also not checking the rollback state explicitly — they verified the new status appeared but not that the old status was restored on failure.

---

## 6. UI Polish & Theme

- [x] Implement robust Dark Mode support using `next-themes`.
- [x] Polish UI elements (font sizes, alignments, cursor changes).
- [x] Synchronize component heights and visual weights for consistency.
- [x] Implement responsive layout for mobile viewports (table scroll, modal sizing, icon sizing).

> **Execution note:** Dark mode required multiple correction rounds — the agent's initial palette was inconsistent across components (using both `gray-*` and `zinc-*` families interchangeably). Pushed toward a Material Design-aligned palette with explicit surface, text, and accent roles. Mobile responsiveness also required several manual corrections to margins, padding, and icon sizes that the agent didn't proactively flag as needing attention.
