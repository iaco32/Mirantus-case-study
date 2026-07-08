# AI Usage Log

## Agent Used

- **Tool:** Antigravity (Google DeepMind AI coding assistant, integrated in VS Code)
- **Approach:** Single agent, tasks executed sequentially one at a time.

---

## How I Prompted and Steered the Agent

I started by feeding the agent the full `CASE_STUDY.md` and asked it to produce a written specification before touching any code. The goal was to front-load the thinking and give the agent (and myself) a clear shared context to refer back to throughout the session.

From there, the workflow was roughly:

1. **Spec first** — I asked the agent to draft `SPEC.md` from the case study brief, explicitly listing what was in scope, what was out of scope, and the data model. I then reviewed it myself and pushed back on a few things (see below).
2. **Task decomposition** — Once the spec was locked, I asked the agent to break it down into `TASKS.md` — small, independently verifiable tasks that could (in principle) be handed to different people or agents in parallel. The idea was that each task should be completable without needing to know the state of any other task in progress.
3. **Execution, task by task** — I worked through `TASKS.md` top to bottom, giving the agent one task at a time, reviewing the output, and only moving on when I was satisfied. I deliberately avoided letting the agent "batch" multiple tasks in one go, because that makes errors harder to trace.

**On token efficiency:** Keeping the task scope narrow per-prompt kept context small and made the agent's output easier to review. Giving it the full spec as context at the start of each task (rather than explaining from scratch) also helped — the agent could anchor its implementation decisions to something written, not just my ad-hoc description.

**Representative prompt pattern:**
> "Using the spec in SPEC.md and the task in TASKS.md §3, implement the Status Dropdown component. It should use TanStack Query's `useMutation`, apply an optimistic update to the cache immediately, and roll back with a toast notification if the server returns a non-2xx response. Do not add any logic outside this component."

---

## Where the Agent Got It Wrong (and How I Caught It)

### 1. Infinite loop / browser memory freeze
The most significant issue. The initial implementation of the main page had a logic error in how the TanStack Query cache was being read and filtered — a derived state was being computed inside the query's `select` option in a way that caused a re-render cascade. The page would freeze within seconds of loading and the browser tab would consume all available memory. I caught it by simply opening the app and watching DevTools → Performance. I identified the loop pattern in the flame graph and asked the agent to refactor the data flow, separating the raw query from the filtered view.

### 2. Time format validation — silent wrong result
The reschedule form used `<input type="time">`, which on en-US locale browsers renders in 12-hour (AM/PM) format. The validation function in `logic.ts` constructs an ISO datetime by naively concatenating `dateStr + "T" + timeStr + ":00"`. When the browser returned a value like `"02:30 PM"`, the resulting string was not a valid ISO datetime, so `new Date()` returned `NaN` — but instead of throwing, the validation was treating it as a past date and rejecting valid future appointments. I noticed this during manual testing when trying to reschedule an appointment to a time clearly in the future, and it kept saying "Cannot reschedule to a past time." The fix was two-pronged: add `lang="en-GB"` to the time input to force 24h display, and add an explicit `isNaN()` guard in the validation function.

### 3. Placeholder tests shipped in the first pass
The initial Playwright E2E file still had the boilerplate `example.spec.ts` test and the actual test coverage was thin — no test for the reschedule time validation edge case, and the status update test wasn't checking the rollback state correctly. I rejected this output and asked the agent to rewrite the E2E suite specifically covering: filter interaction, status change + optimistic rollback on simulated 503, and reschedule with an invalid (past) date.

### 4. Dark mode — inconsistent colors
The agent's first pass at the UI picked arbitrary colors that didn't hold up across light and dark themes. I iterated several times on this, pushing the agent toward a Material Design-inspired palette with consistent surface, text, and accent roles. This required fairly granular prompting (e.g., "the card background in dark mode should use zinc-900, not gray-800") rather than a single high-level instruction.

### 5. Mobile responsiveness — multiple UX corrections
Responsive layout wasn't broken, but it wasn't good either. I went through several rounds of corrections on margins, padding, icon sizes, and table scroll behavior on narrow viewports. The agent was good at executing the corrections once I described them precisely, but it didn't proactively flag the mobile experience as needing attention.

### 6. React dynamic import (Rules of Hooks violation)
At one point the agent used `import('react').then(...)` inside a component body, which violates React's Rules of Hooks. It wasn't immediately obvious because TypeScript didn't error on it — the issue was caught by ESLint and confirmed by the browser console. Quick fix: replaced with a standard static `import { useEffect } from 'react'` at the top of the file.

---

## What I Would Do Differently

- **Stage the environment setup more carefully.** Installing E2E testing (Playwright), unit testing (Vitest), and a component library (shadcn/ui) in the same pass led to peer dependency conflicts. In a real project I'd set up the test scaffolding separately and confirm it's green before adding UI tooling on top.
- **Define the mock strategy for unit tests upfront.** The unit tests ended up being pure function tests (which is fine), but the mutation/query logic isn't unit-tested at all — only covered by E2E. I would define this boundary explicitly in the spec next time, probably bringing in MSW for component-level tests.
- **Ask the agent to self-review its own output before I review it.** I've found that prompting the agent to "review this as if it were a PR and flag anything it's not confident about" often surfaces issues faster than waiting to catch them myself.
