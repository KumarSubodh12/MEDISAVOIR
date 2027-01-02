# MÉDISAVOIR Daily Progress

## Thursday, 24 December 2026

### Completed

- Built the responsive clinical command center and inventory workspace.
- Added a premium landing page with a green anatomical 3D heart, holographic lighting, DNA helix, floating capsules and ECG animation.
- Added a static heart fallback for reduced motion and unavailable WebGL.
- Implemented the FastAPI inventory service and local SQLite schema.
- Added medicine, batch, stock movement, supplier and purchase order forms.
- Added expiry filters, inventory charts, CSV export and workspace search.
- Added a demand regression model with holdout and baseline metrics.
- Added interactive movement filters, a forecast chart with an indicative holdout-error band, an expiry calendar and category-value drill-downs.
- Added API workflow and forecasting tests.

### Verification

- Backend: 2 pytest tests passed, with one TestClient deprecation warning.
- Frontend: TypeScript typecheck passed.
- Production build: passed. Landing page and command center were visually reviewed in the browser.
- Fresh demo seed: 3,040 movements and 14 forecast points verified.


### Additional work prepared locally

- Implemented FEFO allocation previews and multi-batch stock issue, excluding expired stock.
- Added purchase-order receiving into a new batch with a recorded stock movement.
- Added workspace forms for allocation review and order receiving.
- Added tests for allocation order, shortages and duplicate receiving.

### Verification

- Backend: 3 pytest tests passed, with one TestClient deprecation warning.
- Frontend: TypeScript typecheck and production build passed.


### Further work prepared locally

- Added per-medicine forecast selection and replenishment suggestions.
- Accounted for unexpired stock and pending orders in 21-day coverage targets.
- Added a planning test for expired stock, pending orders and insufficient history.

### Verification

- Backend: 4 pytest tests passed, with one TestClient deprecation warning.
- Frontend: TypeScript typecheck and production build passed.

### Additional local completion work

- Added partial purchase receipts with outstanding quantities and batch records.
- Updated replenishment calculations to count only outstanding order units.
- Added ABC and slow-moving stock analysis with Excel and PDF downloads.
- Added inventory notifications and browser-local display preferences.
- Added tests for partial receiving and report exports.

### Verification

- Backend: 6 pytest tests passed, with one TestClient deprecation warning.

### Local completion and release checks

- Added medicine and batch detail editing while keeping quantity changes in stock movements.
- Added a one-command local production-style runner.
- Verified the local homepage, workspace, planning API and Excel/PDF downloads through the running frontend.

### Verification

- Backend: 7 pytest tests passed, with one TestClient deprecation warning.
- Frontend: TypeScript typecheck and production build passed.
- Local release runner: both services started and returned successful responses.

### Supplier lead-time planning

- Added editable supplier lead times and a migration for existing local databases.
- Replenishment targets now use the latest supplier lead time plus a seven-day buffer.
- Displayed the selected supplier and lead time in the planning table.
- Added tests for supplier updates, planning calculations and database migration.

### Verification

- Backend: 10 pytest tests passed, with one TestClient deprecation warning.
- Frontend: TypeScript typecheck and production build passed.

## Friday, 25 December 2026

### Release preparation
- Reviewed the prepared procurement, planning and reporting changes for publication.
- Confirmed the recorded backend test, TypeScript and production build results.
- Prepared the updated README and daily progress log for this release.

### Additional local anatomy preview
- Added a green 3D mannequin above the existing homepage and selectable organ regions.
- Added educational medicine examples with NHS references and a reduced-motion fallback.
- Verified the frontend typecheck and production build, and checked organ selection in the local preview.

### Anatomical atlas and Decision Lab
- Replaced the procedural mannequin with attributed anatomical GLB meshes and selectable organ, muscle, bone, vessel and nerve layers.
- Added rotation and region selection, with educational medicine examples and source links.
- Added 12 Decision Lab tools for scenario planning, expiry review, stock coverage, supplier delays, inventory value, demand signals, batch history and daily briefings.
- Added calculation tests for FEFO expiry and delayed arrivals.

### Verification
- Decision Lab calculation tests: 3 passed.
- Frontend TypeScript check passed.

### MÉDISAVOIR release
- Renamed the product, repository-facing documentation, API and export labels.
- Preserved legacy database and browser preference compatibility.
- Added the attributed anatomical atlas and 12 Decision Lab tools.
- Updated the local project directory and daily schedule to the new repository.

### Verification
- Backend: 10 tests passed, with one TestClient deprecation warning.
- Decision Lab: 3 calculation tests passed, with a Node module-type warning.
- Frontend TypeScript and production build passed.

### Heart visualization
- Added white edge highlights and restrained red accents to the green heart models.
- Added a double-pulse heartbeat animation with reduced-motion support.
- Verified the frontend typecheck and production build. Backend tests passed (10), and Decision Lab tests passed (3).

## Saturday, 26 December 2026

### Heart animation tests
- Added tests for the two heartbeat pulses and their repeating cycle.
- Documented the test command in the README.
- Both heartbeat tests passed, with a Node module-type warning.

## Sunday, 27 December 2026

### Expiry reporting
- Corrected the final expiry bucket label to 91+ days so it matches its actual boundary.
- Added a test covering the 90-day and 91-day boundary.
- All four Decision Lab tests passed, with a Node module-type warning.

### Complete demand history
- Separated the 28-day analysis history from the 100-row activity list.
- Updated Decision Lab demand rates to use the complete analysis history.
- Verified 11 backend tests, 7 frontend tests, TypeScript and the production build. TestClient and Node emitted deprecation and module-type warnings respectively.

### PostgreSQL and scheduled deployment
- Added PostgreSQL support alongside SQLite and preserved the local development workflow.
- Added a Celery/Redis daily briefing job, stored results and a Decision Lab view.
- Added Docker Compose services and a GitHub Actions workflow with a PostgreSQL integration test.
- Verified 12 backend tests, 7 frontend tests, TypeScript, the production build and Compose YAML parsing. The PostgreSQL integration test was skipped locally because no test database was available. Docker was not installed locally.
- The GitHub Actions PostgreSQL integration run passed. Added a Compose smoke test to build the stack, request the web API and generate a scheduled briefing.
- The Compose smoke test and PostgreSQL integration both passed in [GitHub Actions](https://github.com/KumarSubodh12/MEDISAVOIR/actions/runs/52096776807).

### Free Render demo preparation
- Added a single-container Render deployment with an ephemeral SQLite demo and catch-up briefings while awake.
- Added a free-demo container smoke test to GitHub Actions.
- Local verification passed 12 backend tests. The PostgreSQL test was skipped locally.
- Published the free Render demo at https://medisavoir-demo.onrender.com/ and verified the homepage and workspace API returned successfully.

## Monday, 28 December 2026

*Work recorded on `daily-development`.*

### Demand matching
- Added medicine IDs to workspace movement records and used them to separate demand for medicines with identical display names.
- Added backend and frontend coverage for ID-based matching.
- Backend tests: 12 passed, 1 PostgreSQL test skipped locally. Frontend tests: 8 passed. TypeScript passed.

### Development workspace
- Created the `daily-development` branch in the same repository for ongoing work.
- Documented the branch workflow and daily progress updates through 6 February 2027.
- Verified `main` and `daily-development` currently point to the same starting commit. The live deployment was left untouched.

## Tuesday, 29 December 2026

*Work recorded on `daily-development`.*

### Expiry CSV export
- Added a CSV download for expiry exposure buckets in Decision Lab.
- Added a test for exported totals. Seven Decision Lab tests and TypeScript passed.

## Wednesday, 30 December 2026

*Work recorded on `daily-development`.*

### Batch explorer matching
- Matched batch movements by medicine ID when available, with a name fallback for older records.
- Added a duplicate-name and batch-number test. Eight Decision Lab tests and TypeScript passed. Node reported a module-type warning.

## Thursday, 31 December 2026

### Main branch daily dry runs
- Added the daily-dry-runs folder with a local test runner, instructions and dated reports.
- Ran backend tests: 12 passed, 1 PostgreSQL test skipped because no test database was configured.
- Frontend TypeScript passed and 7 Decision Lab and heart tests passed.
- Saved the results in [the dated report](daily-dry-runs/reports/2026-12-31.md). Application and deployment configuration files were unchanged.

### Cinematic anatomy

- Added sequential heart, lung and brain particle reveals to the homepage and command-center anatomy visualizer.
- Added top-to-bottom particle assembly, subtle rotation, heartbeat motion and a capsule study on the homepage.
- Added organ selection, playback controls and a collapsible workspace visualizer. Reduced-motion preferences suppress decorative animation.

### Glass surfaces and motion

- Refreshed the homepage and workspace with a shared cool glass palette, layered surfaces and 3D tile depth.
- Added magnetic pointer movement, liquid button highlights, press squash and velocity-responsive tile tilt.
- Added sliding navigation and selection pills, expanding search, origin-aware menus and animated section transitions.
- Added skeleton placeholders while workspace data loads and a handoff to the populated view.
- Updated the mobile product menu and workspace navigation. Pointer effects respect reduced-motion settings.

### Purchase orders and stock actions

- Added purchase-order status filters for all, pending, partially received and received orders.
- Added received-unit progress bars, order dates and direct access to receiving from each eligible order.
- Added progress feedback for pending requests and hold-to-confirm controls for creating orders, receiving stock and confirming FEFO issues.
- Added Space/Enter hold support and a two-step activation alternative for assistive technology.

### Verification and publication

- Frontend TypeScript checks and the production build passed.
- Reviewed the homepage, command center, expanding search, supplier order layout and purchase-order confirmation form in the local preview.
- Published the interface and documentation changes to `main`. The Render homepage returned HTTP 200 and served the updated interface.

## Friday, 1 January 2027

### Local daily dry run
- Backend: 12 passed, 1 PostgreSQL integration test skipped without a test database.
- Frontend TypeScript passed. Seven Decision Lab and heart tests passed.
- TestClient emitted a deprecation warning and Node emitted module-type warnings.
- Saved the results in the [dated report](daily-dry-runs/reports/2027-01-01.md).

### Additional selected local tests

- Ran three backend and three frontend tests on `main`. All six passed.
- Covered partial receipts, analysis history, supplier lead-time planning, incoming stock, expiry windows and heartbeat timing.
- TestClient deprecation and Node module-type warnings appeared. PostgreSQL integration was not run in this selection.
- Saved the [selected test results](daily-dry-runs/reports/2027-01-01-selected.md) alongside the full dry-run report.

## Saturday, 2 January 2027

### Selected local tests

- Ran three backend and three frontend test cases on `main`. All six passed.
- Covered partial receipts, analysis history, supplier lead-time planning, incoming stock, expiry windows and demand history.
- TestClient deprecation and Node module-type warnings appeared. PostgreSQL integration and the full suite were not run.
- Results are in the [selected test report](daily-dry-runs/reports/2027-01-02-selected.md).
