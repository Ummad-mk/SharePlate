# Graph Report - SharePlate  (2026-12-09)

## Corpus Check
- 42 files · ~262,440 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 7, (none) 1, .ico 1)

## Summary
- 159 nodes · 497 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Auth & Core UI Dependencies
- App Router & Lazy Pages
- App Providers & State Contexts
- Package Manifest & Dependencies
- Donor Portal Workflow
- Feed, Admin & Food Cards
- Impact Analytics & Charts
- Interactive Map & Geolocation
- Path Alias Configuration
- HTML Entry & Brand Assets

## God Nodes (most connected - your core abstractions)
1. `useToast()` - 30 edges
2. `PortalLayout()` - 25 edges
3. `react` - 24 edges
4. `useDonations()` - 24 edges
5. `lucide-react` - 22 edges
6. `react-router-dom` - 20 edges
7. `App()` - 20 edges
8. `useAuth()` - 20 edges
9. `PublicLayout()` - 12 edges
10. `BottomTabBar()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `index.html (Vite App Entry)` --references--> `SharePlate Brand Logo`  [EXTRACTED]
  index.html → public/assets/shareplate_logo.svg
- `AdminDashboardPage()` --calls--> `useDonations()`  [EXTRACTED]
  src/features/admin/AdminDashboardPage.jsx → src/shared/context/DonationsContext.jsx
- `AdminDashboardPage()` --calls--> `useToast()`  [EXTRACTED]
  src/features/admin/AdminDashboardPage.jsx → src/shared/context/ToastContext.jsx
- `AdminDashboardPage()` --calls--> `PortalLayout()`  [EXTRACTED]
  src/features/admin/AdminDashboardPage.jsx → src/shared/layouts/PortalLayout.jsx
- `LoginPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/features/auth/LoginPage.jsx → src/shared/context/AuthContext.jsx

## Import Cycles
- None detected.

## Communities (10 total, 1 thin omitted)

### Community 0 - "Auth & Core UI Dependencies"
Cohesion: 0.17
Nodes (19): lucide-react, react, react-router-dom, LoginPage(), QUICK_ROLES, AboutPage(), HomePage(), LiveStripCard() (+11 more)

### Community 1 - "App Router & Lazy Pages"
Cohesion: 0.15
Nodes (21): AboutPage, AdminDashboardPage, App(), DonorDashboardPage, DonorPostFoodPage, DonorProfilePage, DonorTrackPage, HomePage (+13 more)

### Community 2 - "App Providers & State Contexts"
Cohesion: 0.16
Nodes (18): AppProviders(), AuthContext, AuthProvider(), readStoredUser(), DonationsContext, DonationsProvider(), readOrSeed(), ThemeProvider() (+10 more)

### Community 3 - "Package Manifest & Dependencies"
Cohesion: 0.10
Nodes (21): dependencies, leaflet@^1.9.4, lucide-react@^1.89.0, react@^19.0.0, react-dom@^19.0.0, react-router-dom@^7.5.0, devDependencies, vite@^6.2.0 (+13 more)

### Community 4 - "Donor Portal Workflow"
Cohesion: 0.22
Nodes (17): DonorDashboardPage(), CATEGORY_TYPE_MAP, DonorPostFoodPage(), toLocalInputIso(), DonorProfilePage(), DonorTrackPage(), STATUS_LABELS, STEPS (+9 more)

### Community 5 - "Feed, Admin & Food Cards"
Cohesion: 0.38
Nodes (6): AdminDashboardPage(), CountdownCell(), CATEGORIES, FoodCard(), formatCountdown(), getStatusBadge()

### Community 6 - "Impact Analytics & Charts"
Cohesion: 0.48
Nodes (5): CATEGORY_DATA, CategoryDoughnutChart(), MONTHLY_DATA, MonthlyLineChart(), ImpactPage()

### Community 7 - "Interactive Map & Geolocation"
Cohesion: 0.43
Nodes (5): ReceiverMapPage(), createPin(), DEFAULT_CENTER, MapView(), DEMO_GEO_DATABASE

### Community 8 - "Path Alias Configuration"
Cohesion: 0.40
Nodes (4): compilerOptions, baseUrl, paths, include

## Knowledge Gaps
- **2 isolated node(s):** `index.html (Vite App Entry)`, `SharePlate Brand Logo`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 33 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Auth & Core UI Dependencies` to `App Router & Lazy Pages`, `App Providers & State Contexts`, `Package Manifest & Dependencies`, `Donor Portal Workflow`, `Feed, Admin & Food Cards`, `Impact Analytics & Charts`, `Interactive Map & Geolocation`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **What connects `index.html (Vite App Entry)`, `SharePlate Brand Logo` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App Router & Lazy Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `Auth & Core UI Dependencies` to `App Router & Lazy Pages`, `App Providers & State Contexts`, `Package Manifest & Dependencies`, `Donor Portal Workflow`, `Feed, Admin & Food Cards`, `Impact Analytics & Charts`, `Interactive Map & Geolocation`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `Package Manifest & Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.10144927536231885 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Auth & Core UI Dependencies` to `App Router & Lazy Pages`, `Package Manifest & Dependencies`, `Donor Portal Workflow`, `Feed, Admin & Food Cards`, `Impact Analytics & Charts`, `Interactive Map & Geolocation`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._