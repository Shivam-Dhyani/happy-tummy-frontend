# Happy Tummy — Frontend

A responsive, installable lunch-management application for organizations. Happy Tummy replaces manual tiffin lists with a shared daily menu, employee ordering, daily kitchen counts and monthly expense summaries.

**[Open live application (production)](https://happy-tummy-app.netlify.app/)** · **[Try the latest staging version](https://dev-happy-tummy-app.netlify.app/)** · [Backend repository](https://github.com/Shivam-Dhyani/happy-tummy-backend)

> For a portfolio or technical review, choose **Try the demo** from the landing page (no credentials required). Both demo roles use fictional, in-memory data; demo actions never query or mutate the real database.

## Environments and release status

| Environment | Web application | API health | Git branch |
| --- | --- | --- | --- |
| Production (stable) | [happy-tummy-app.netlify.app](https://happy-tummy-app.netlify.app/) | [Production API](https://happy-tummy-backend.onrender.com/health) | [main](https://github.com/Shivam-Dhyani/happy-tummy-frontend/tree/main) |
| Staging (latest development) | [dev-happy-tummy-app.netlify.app](https://dev-happy-tummy-app.netlify.app/) | [Staging API](https://dev-happy-tummy-backend.onrender.com/health) | [dev](https://github.com/Shivam-Dhyani/happy-tummy-frontend/tree/dev) |

This README covers both branches. **Company registration, multi-tenant accounts, invitations, durable browser sessions, improved dialogs and mobile keyboard handling are on `dev`, not yet released to `main`.** Production currently provides the protected single-company workspace and public demo. Start with staging to review the newest functionality. Render's free instances can take a short time to start after inactivity; the UI provides loading and retry states.

## Product capabilities

| Company administrator | Employee |
| --- | --- |
| Publish a daily menu with sabji choices and prices | View the available menu and select full, half or sabji-only tiffins |
| Manage employees; issue or reset activation invitations (staging) | Activate an invited account and choose a personal password (staging) |
| View daily order counts and per-employee monthly totals | View personal order history and costs |
| Preview and share daily counts or monthly summaries through WhatsApp | Access only the signed-in employee's real workspace |
| Register an independent company workspace (staging) | Sign in by work email; role and company resolved by server (staging) |

The application calculates estimates locally: full tiffin ₹100, half ₹70 and sabji-only at the selected menu item price. These are current fixed application values, **not** a configurable tenant pricing system or payment gateway. Sharing opens WhatsApp with an editable message; it is not automated messaging.

## Technology stack

| Layer | Technology / role |
| --- | --- |
| UI | React 18, JavaScript (ES modules, JSX), Material UI 6 and Emotion, custom CSS |
| State | Redux Toolkit 2, React Redux, async thunks and per-workspace store |
| Forms | Formik 2, Yup, Material UI form controls / X Date Pickers |
| Network | Axios 1, request cancellation and role-aware API adapter |
| Dates | Day.js, Moment Timezone (`Asia/Kolkata` display) |
| Feedback | MUI alerts/progress and React Toastify |
| Tooling | Vite 4, ESLint 8, Node built-in test runner |
| PWA | vite-plugin-pwa / Workbox, web app manifest, service worker and install prompt |
| Hosting | Netlify; Express API on Render, MongoDB Atlas |

## Architecture

```mermaid
flowchart LR
  U[Browser / installed PWA] --> V[React screens and MUI]
  V --> S[Redux Toolkit and thunks]
  S --> A[Workspace API adapter]
  A -->|Demo mode| D[Fictional in-memory dataset]
  A -->|Live mode, staging| N[Netlify same-origin /api proxy]
  N --> R[Express / Render]
  R --> M[(MongoDB Atlas)]
```

**State and data boundaries.** `createAppStore()` creates a fresh store for each workspace session. `setWorkspace()` aborts outstanding requests when switching modes. The adapter routes demo traffic to `demoRequest()` and live traffic to the backend. Auth is not a client-side role switch: the server validates permissions and scopes database queries. Manager and employee views are lazy-loaded. No real credentials are embedded in the demo.

**Staging authentication.** The app sends `X-HT-Client: browser` to the same-origin `/api` proxy. The server sets a Secure, HttpOnly, SameSite=Strict session cookie; JS stores only a non-secret restoration marker. On reload `restoreWorkspace()` validates the session and reopens the workspace; tabs synchronize account changes. The normal session has a seven-day absolute lifetime. The temporary-password compatibility flow has a 15-minute limited session. Approval of the production migration is still pending. Production currently uses a four-hour bearer token in memory and requires re-login after refresh.

**Employee onboarding (staging).** A company admin registers, creates an employee with name/email and optional department/ID, then copies the one-time activation link or sends it through the optional email integration. The link opens `/activate#invite=...`, expires after 24 hours and is consumed once. The employee sets their password and enters the employee dashboard. Email delivery is not configured yet, so manual private link sharing is supported. Account status and reset-invitation actions are visible to the admin.

## Repository structure

```text
src/
  main.jsx                  React root, providers, date adapter and toast container
  App.jsx                   Application entry; global keyboard hook on dev
  theme.js                  Blue MUI theme and shared component overrides
  components/
    LandingPage.jsx         Marketing page and demo entry points
    LandingPage.css         Landing animations and responsive styling
    HappyTummy.jsx          Session, dialogs, workspace selection and app shell
    ManagerSection.jsx      Manager navigation and dashboard
    EmployeeWorkspace.jsx   Employee menu and ordering experience
    EmployeeHistory.jsx     Personal order and expense history
    ManageEmployees.jsx     Employee creation, access and invitation management
    AddMenu.jsx             Daily menu publishing form
    TiffinOrders.jsx        Orders dashboard (daily/monthly views)
    DailyOrders.jsx         Daily order grouping and share preview
    MonthlyOrders.jsx       Employee-wise monthly report and share preview
    PasswordField.jsx       Accessible password visibility toggle (dev)
    Workspace.css           Responsive dashboard styling
  redux/
    store.js                Store factory
    slices/allSlice.js      Request states and data reducers
    thunks/allThunk.js      Async employee, menu and order actions
  utils/
    axiosConfig.js          Demo/live API boundary, login and session functions
    demoApi.js              Independent fictional data, reset and mock requests
    dateConfig.js           UTC-to-IST formatting
    tiffinConfig.js         Meal cost and monthly aggregation
    whatsappConfig.js       User-initiated WhatsApp share link
    toastConfig.js          Toast helper
    useKeyboardViewport.js  VisualViewport-based mobile focus handling (dev)
public/manifest.json        PWA metadata
vite.config.js              Bundler, PWA and environment-specific proxy/rewrite (dev)
test/                       Node regression tests
```

Links to files introduced on staging: [PasswordField](https://github.com/Shivam-Dhyani/happy-tummy-frontend/blob/dev/src/components/PasswordField.jsx), [keyboard viewport](https://github.com/Shivam-Dhyani/happy-tummy-frontend/blob/dev/src/utils/useKeyboardViewport.js), [session adapter](https://github.com/Shivam-Dhyani/happy-tummy-frontend/blob/dev/src/utils/axiosConfig.js).

### Key functions and design decisions

| File | Function / component | Responsibility |
| --- | --- | --- |
| `HappyTummy.jsx` | `HappyTummyApp`, `Workspace`, `AccessDialog` (dev) | Manage sign-in, registration/activation/password dialogs, session restoration, role navigation and per-workspace store |
| `axiosConfig.js` | `setWorkspace`, `loginWorkspace`, `restoreWorkspace`, `registerWorkspace`, `acceptInvitation`, `changeWorkspacePassword`, `logoutWorkspace` | Route requests, restore server-validated session and clear obsolete requests. Registration/restore/activation/change/logout helpers are on dev |
| `demoApi.js` | `demoRequest`, `resetDemo` | Serve independent fictional menu, employee and order data and reset it |
| `allThunk.js` | `getEmployees`, `addEmployee`, `getVegtables` (existing spelling), `addVegetable`, `getTiffinsForDate`, `getTiffinsForDateRange`, `addTiffin` | Async Redux actions for loading and modifying workspace data |
| `store.js` | `createAppStore` | Create a fresh Redux store for each workspace |
| `tiffinConfig.js` | `calculateTiffinCost`, `calculateTotalCost`, `countUniqueDates`, `calculateEmployeeOrders` | Meal-price computation, currency display, distinct dates and employee totals |
| `dateConfig.js` | `convertUTCDateToIST` | Render server dates in IST |
| `whatsappConfig.js` | `handleSendMessage` | URL-encode the reviewed message and open WhatsApp; user chooses the recipient and sends |
| `PasswordField.jsx` (dev) | `PasswordField` | Mask by default, reveal/hide independently; accessible button does not submit forms |
| `useKeyboardViewport.js` (dev) | `useKeyboardViewport`, `installKeyboardViewport` | Track visual viewport / mobile focus, bound dialogs above keyboard, scroll the active input and clean up event listeners |

## Local development

Prerequisites: Node.js 22+ recommended (verified with Node 24), npm, and a running backend for real account flows. Demo mode works without MongoDB or the API.

```bash
git clone https://github.com/Shivam-Dhyani/happy-tummy-frontend.git
cd happy-tummy-frontend
git checkout dev
npm ci
```

Start the [backend locally](https://github.com/Shivam-Dhyani/happy-tummy-backend/tree/dev) first for real account tests. For the staging code, create a `.env.local` file:

```dotenv
VITE_REACT_APP_API_URL=http://localhost:5000
```

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). On `dev`, Vite forwards `/api/*` to the local server. On `main`, set `VITE_REACT_APP_API_URL=http://localhost:5000/api` instead because that branch calls the configured API origin directly. Use an isolated local database; do not point tests at production. Secure cookies require a trusted local origin (localhost or HTTPS). Do not place secrets in Vite environment variables; those values may be included in the client.

### Available scripts

| Command | Purpose |
| --- | --- |
| `npm ci` | Install exact lockfile dependencies |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | ESLint checks across JS/JSX; zero warnings required |
| `npm test` | Run the Node regression suite (dev); on main use `node --test test/demo.test.js` |
| `npm run build` | Build optimized static assets and service worker into `dist/` |
| `npm run preview` | Preview the production build locally, normally port 4173 |

### Review and testing

```bash
npm run lint
npm test
BRANCH=dev npm run build
```

On `dev`, automated tests cover isolated demo ordering/reset, viewport state and scrolling with simulated keyboard changes, viewport cleanup, meal costs and employee totals. Browser and API smoke tests have also exercised session restoration, invitation activation and logout in staging. **Physical Android/iOS keyboard and installed-PWA verification remain manual checks.** The build currently reports a large-chunk size warning; splitting heavy manager/date libraries is a future optimization.

## Deployment

Netlify builds each linked Git branch using `npm run build` and publishes `dist/`. The staging app and backend are independently deployed using `dev`, separate from production. On the staging code, `vite.config.js` generates a same-origin `/api/*` rewrite to the matching Render hostname and an SPA rewrite for `/activate`; Workbox does not cache API requests. Do not ship the staging API URL to production, copy secrets to the frontend, or expose invitation tokens in logs and analytics.

Release checklist: validate lint/tests/build, review staging on desktop and mobile, verify actual deployment URL and API health, update **both repositories' READMEs** with current live/staging links and feature status, then obtain approval before promoting a release to production. Documentation-only updates may skip deploys.

## Remaining work / roadmap

- [ ] Enable a dedicated, authorized Gmail sender for automated invitations (server integration exists; no sender configured). Manual activation links work now.
- [ ] Verify keyboard and password interactions on actual Android/iOS phones; check installed PWA behavior.
- [ ] Release multi-company workspace to production after data backup, explicit tenant migration, security review and approval.
- [ ] Add end-to-end browser tests and automated CI, improve bundle size, and harden account recovery/email verification and abuse controls.
- [ ] Consider configurable company pricing, server-side financial snapshots and order lifecycle cancellation/cutoffs before operational rollout. No payment processing is implemented.

## Author

Built and maintained by [Shivam Dhyani](https://github.com/Shivam-Dhyani) · [Portfolio](https://shivam-dhyani.netlify.app/).

For API endpoints, data models, security controls and server configuration, see the [Happy Tummy backend README](https://github.com/Shivam-Dhyani/happy-tummy-backend).
