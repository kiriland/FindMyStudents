# User flows

FindMyStudents is organised around three things a student comes to do. Each
flow starts where a student starts and shows the sign-in decisions and return
paths along the way. Terms follow [GLOSSARY.md](../../GLOSSARY.md).

The public homepage introduces the app. Course search is on the **Dashboard**
(`/dashboard`), for signed-in students only (see
[ADR 0002](../adr/0002-course-discovery-requires-sign-in.md)).

| | Signed out | Signed in |
| --- | --- | --- |
| Navbar | Logo · Log in · Sign up | Logo · Dashboard · account menu (with the pending Connection Request badge) |
| Homepage | Find academic help → Dashboard, via login | Find academic help → Dashboard |
| Offer help section | Add your Help Offers → `/profile`, via login | Add your Help Offers → `/profile` |
| Footer | How it works · Offer help · Questions | same |

`/profile` is a stable link to your own Help Offers: it redirects to
`/students/<your id>#profile-help-offers`, or to login first.

## Return paths

A page that needs sign-in redirects on the server to `/login?next=<path>`,
keeping the search in the URL (for example
`/login?next=%2Fdashboard%3Fq%3Dtax%26department%3DACC`). Signing up carries
`next` through `/confirm-signup` and back to `/login`, and a successful login
opens `next` (or `/` without one). The navbar's Log in and Sign up links add
the current page as `next`; on an auth page they pass along the `next` that
page already carries. Only same-site paths are accepted (`safeReturnTo` in
`features/auth/return-to.ts`).

Two gaps remain until the [pending auth changes](#pending-teammate-approval)
land: the "Create an account" link on the login page and the "Log in" link on
the sign-up page drop `next`, and a course URL opened after login appears as a
panel over the login form.

## Find academic help

```mermaid
flowchart TD
  Home["Public homepage /"] --> CTA["Find academic help"]
  CTA --> Dash{"Signed in?<br/>(checked on the server)"}
  Dash -- No --> Login["/login?next=/dashboard"]
  Login -- "new student" --> Signup["/signup → /confirm-signup → /login<br/>(next kept)"]
  Signup --> Login
  Login -- "logged in" --> Dashboard
  Dash -- Yes --> Dashboard["Dashboard /dashboard<br/>one course search"]
  Dashboard --> Search["Search by code, title or topic<br/>and/or pick a department<br/>(saved in the URL: q, department, page)"]
  Search --> Results["Course cards + pagination<br/>(loading · empty · error states)"]
  Results --> Course["Course details<br/>panel over the Dashboard;<br/>standalone page on a direct link"]
  Course --> Volunteers["Students offering help"]
  Volunteers --> Profile["Student profile<br/>bio and Help Offers"]
  Profile --> Send["Connect: choose the Course,<br/>optional message (300 chars)"]
  Send --> Pending["Requested<br/>(Withdraw available)"]
  Pending -- "Volunteer accepts" --> Connected["Connected:<br/>both see each other's contact details"]
  Pending -- "Volunteer declines" --> Cooldown["Declined: can ask again after 7 days"]
```

Closing the course panel (Close, Escape or Back) returns to the same results,
scroll position and search, and puts focus back on the course card. The course
breadcrumb leads to the Dashboard or to the course's department on it.

If the session ends while the Dashboard is open, reloading or navigating
redirects to login with the search as `next`. Once `/api/courses` requires
sign-in (pending), a search typed after the session ended does the same.

## Offer academic help

```mermaid
flowchart TD
  Entry["Homepage: Offer help section"] --> Btn["Add your Help Offers → /profile"]
  Empty["Course page with no Volunteers:<br/>Add your Help Offers"] --> Own
  Btn --> SignedIn{"Signed in?"}
  SignedIn -- No --> Login["/login?next=/profile<br/>(or sign up, then log in)"]
  Login --> Own
  SignedIn -- Yes --> Own["Your profile → Help Offers"]
  Menu["Account menu → Your profile"] --> Own
  Own --> Pick["Search and select a Course<br/>(the Help Offers course picker)"]
  Pick --> Publish["Added: saved straight away<br/>(up to 15 Help Offers)"]
  Publish --> Listed["Listed on that course's page<br/>under Students offering help"]
  Listed --> Requests["Connection Requests arrive<br/>(badge + email Notification)"]
```

## Manage Connections

```mermaid
flowchart TD
  Login["Log in"] --> Badge["Account menu shows the<br/>pending request count"]
  Badge --> Own["Your profile → Connections"]
  Own --> Incoming["Requests for you<br/>Course + message"]
  Incoming -- Accept --> Conn["Connections<br/>contact details · Course · since"]
  Incoming -- Decline --> Gone["Request closed<br/>(sender's 7-day cooldown starts)"]
  Own --> Sent["Sent<br/>pending → Withdraw<br/>declined → date you can ask again"]
  Own --> Conn
  Conn -- "Remove (confirm)" --> Removed["Contact details hidden from both;<br/>either can send a new request"]
```

## Access rules

| Surface | Signed out today | Enforced by |
| --- | --- | --- |
| `/dashboard` | Redirected to login, search kept | `getViewer()` in `features/courses/components/Dashboard.tsx` |
| `/profile` | Redirected to login | `getSignedInStudent()` in `app/(profiles)/profile/page.tsx` |
| `/students/[id]` | Redirected to login | `getViewer()` in `ProfileContent` (unchanged) |
| Help Offers, Connections, pictures | Refused | Server actions check the Viewer (unchanged) |
| `/courses/[school]/[courseCode]` | **Still public**: course details and a count of Volunteers, no names | Pending: P2 below |
| `GET /api/courses` | **Still public**: the whole catalogue | Pending: P1 below |

The catalogue is public Baruch data, and Volunteers' names, profiles and
contact details are already private. P1 and P2 close the remaining ways around
the Dashboard; they are not needed to protect personal data.

## Pending teammate approval

None of these change Cognito, Turnstile, password reset, the session design,
infrastructure, IAM or DynamoDB. They reuse the existing server-side checks.

### P1 — `/api/courses` requires sign-in (owner: Kiril)

```ts
// app/api/courses/route.ts, inside the existing try, before findCourses:
if (!(await getViewer())) {
  return Response.json(
    { error: "Log in to search courses." },
    { status: 401, headers },
  );
}
```

The browser side is already in place: `fetchCoursePage` sends the student to
`/login?next=<current page>` on a 401. The Help Offers course picker is only
used by signed-in students, so it is unaffected.

### P2 — Course pages require sign-in (owners: Kiril, Yousif)

```ts
// features/courses/components/CourseContent.tsx, after reading params:
if (!(await getViewer())) {
  redirect(
    loginHref(
      `/courses/${encodeURIComponent(school)}/${encodeURIComponent(courseCode)}`,
    ),
  );
}
```

`getViewer()` is cached per request, so `CourseVolunteers` reuses the result.
Its signed-out branch ("Log in to see them") stays as a fallback. P2 should
land with P4, or every shared course link ends in the panel-over-login problem.

### P3 — Login and sign-up links keep `next` (owners: Kiril, Steven)

```tsx
// LoginForm "Create an account"; the same for SignupForm "Log in" with "/login":
<Link
  href="/signup"
  onClick={(event) => {
    event.preventDefault();
    router.push(keepReturnTo("/signup"));
  }}
  className={LINK_CLASS}
>
```

`keepReturnTo` already exists in `features/auth/return-to-browser.ts` and is
used by the forms' redirects. Steven's open PR #80 also edits `SignupForm`.

### P4 — Open the return path with a full page load after login (owners: Kiril, Steven)

```ts
// LoginForm, after a successful sign-in, instead of router.push + router.refresh:
window.location.assign(currentReturnTo() ?? "/");
```

In-app navigation to a course URL is intercepted by the course panel route
(`app/@modal/(.)courses`), so today the course opens as a panel over the login
form. A full load shows the page itself and also refreshes server-rendered
content for the new session.

## Where Connection actions appear today

The same actions are offered in up to three places. They all use the same
server actions and the same consent rules, request limit (20 pending) and
cooldown.

| Action | Volunteer card on a course page | Another student's profile | Your profile → Connections |
| --- | --- | --- | --- |
| Send a request | Yes (Course preset) | Yes (choose the Course) | — |
| Withdraw | Yes | Yes | Yes (Sent) |
| Accept / Decline | Yes | Yes | Yes (Requests for you) |
| Remove a Connection | — (links to the profile) | Yes | Yes |
| See contact details | — (never on course pages) | Yes, once connected | Yes |

### Recommendation (not yet implemented)

Give each action one home, decided by the flow it belongs to:

- **Send from the student's profile only.** The flow is "read their profile,
  then reach out", and the profile already lets the student pick which of the
  Volunteer's Courses the request is about.
- **Volunteer cards show status, not actions.** Keep the status chip
  (Requested, Wants to connect, Connected, Declined until a date); the card
  already leads to the profile, where every action lives.
- **Answer and manage on your own profile.** The badge counts requests that
  wait there. The requester's profile can keep showing Accept and Decline,
  since students naturally check who is asking first.

This is a front-end change to `ConnectionControls` (`onCard`) only. It does not
touch the Connections backend, consent rules, limits, cooldown or privacy. It
does change the acceptance criteria of issue #65, so it needs agreement from
the Connections owners before it is built.
