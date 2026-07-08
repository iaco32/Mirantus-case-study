# System Specification: Screening Operations Console

## 1. Scope

The application is a lightweight, single-page "Screening Operations Console" for Mirantus. It allows operations staff to view and manage screening appointments across multiple locations.

**In-Scope:**
- Displaying a list of appointments.
- Filtering by location and status.
- Sorting by appointment time.
- Inline status updates with optimistic UI updates and failure rollback.
- Rescheduling an appointment (changing time and practitioner) with validation.
- A derived view summarizing the appointment counts per status based on the current filters.

**Out-of-Scope:**
- Authentication and authorization (assumed to be handled at the gateway/infrastructure level for this internal console).
- Creating new appointments or deleting existing ones (only reading, status updates, and rescheduling are supported).
- Pagination (the dataset is assumed to be small enough for client-side rendering or the API will provide all necessary data for the day).

## 2. Architecture & Framework Choices

- **Framework:** Next.js (App Router). Chosen for its robust ecosystem, built-in optimizations, and seamless integration with React Server Components (though this app will primarily use Client Components for TanStack Query and TanStack Table). It provides a strong foundation if the app needs to scale with server-side logic later.
- **Data Fetching:** TanStack Query. Essential for handling server state, caching, and easily implementing optimistic updates with rollback mechanisms.
- **Table Management:** TanStack Table. Provides a headless, highly customizable way to handle complex table logic like sorting and filtering without imposing styling constraints.
- **Styling:** Tailwind CSS + shadcn/ui. Ensures a rapid, accessible, and consistent UI implementation.
- **Testing:** Playwright (E2E) and Vitest (Unit).

## 3. Data Model

```typescript
type AppointmentStatus = 'scheduled' | 'checked_in' | 'completed' | 'no_show';

interface Appointment {
  id: string;
  patientName: string;
  location: string;
  appointmentTime: string; // ISO 8601 string — full datetime with timezone offset
  status: AppointmentStatus;
  practitioner: string;
}
```

## 4. Key UI States

- **Loading State:** Skeletons or spinners while fetching the initial appointment list or submitting a reschedule request.
- **Empty State:** A clear message when no appointments match the current location and status filters.
- **Error State:** A global or section-specific error boundary or toast notification if the API fails to load data.
- **Optimistic Update:** When changing a status, the UI updates immediately. If the API returns a 503 (simulated via `x-simulate-failure` header), the UI reverts to the previous state and a toast notification informs the user. Generic network errors do not trigger the optimistic rollback UX — only the explicit simulated failure does, to keep behavior predictable for testing.

## 5. Privacy & PII Considerations

As a health-tech application, privacy is paramount. Even though this case study uses synthetic data, the following practices would be implemented in a real production environment:
- **Data Minimization:** Only fetch the data strictly necessary for the operations console.
- **Anonymization/Masking:** Depending on the staff's clearance level, PII like `patientName` might be partially masked (e.g., "J. Doe") unless explicitly expanded.
- **No Local Storage of PII:** Sensitive appointment data should not be cached persistently in `localStorage` or `sessionStorage` without encryption. TanStack Query's in-memory cache will be cleared when the session ends.
- **Secure Transport:** Ensure all API calls are made over HTTPS (TLS).

## 6. Assumptions

- The operations staff is trusted and operating within a secure internal network.
- The backend API is reliable, and any simulated failures are strictly for testing optimistic updates.
- The browser environment is modern, supporting modern JavaScript features and APIs.
- `appointmentTime` is always a valid full ISO 8601 string with timezone info — the UI does not need to handle ambiguous time-only strings from the API.

## 7. Self-Review Notes

After the initial spec was drafted (with the agent), I reviewed it as I would a colleague's document before handing it off to implementation. Here's what changed and why.

**Additions after review:**

- Added the `appointmentTime` assumption explicitly (§6). During review I realized the validation logic for the reschedule form constructs an ISO string by concatenating `date + "T" + time + ":00"`. If the time input returns a 12-hour format string (which it does on en-US browsers by default), this concatenation silently produces an invalid ISO datetime that `new Date()` interprets as epoch or `NaN`. This is a non-obvious edge case that would have been missed if we hadn't thought carefully about what the input element actually returns. Flagged for the implementation: force `lang="en-GB"` on the time input to ensure 24-hour output, and add an explicit `isNaN` guard in the validation function.

- Clarified the optimistic rollback scope (§4). The original spec said "rollback on failure" generically. This is ambiguous — does a CORS error count? A timeout? I scoped it to the simulated 503 specifically, which matches what the backend supports and what we can reliably test.

- Explicitly excluded pagination and auth early in the spec (§1 Out-of-Scope). Stating these upfront prevented the agent from adding speculative logic (e.g., page number params in the API client) that wasn't needed.

**What I would add with more time:**
- Accessibility requirements: ARIA labels for the status dropdown, keyboard navigation for the table, focus management in the reschedule modal.
- A clearer definition of "current day" — does the console show all appointments, or only today's? The current implementation shows all, which is fine for the dataset size but might not be the right default in production.
