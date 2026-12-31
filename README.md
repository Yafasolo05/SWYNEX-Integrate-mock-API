# SWYNEX Task 03 — Integrate Mock API

Simulated service booking web application integrating mock `GET /api/services` and `POST /api/bookings` endpoints with loading states, error simulation, and booking form validation. All data is synthetic practice data.

## Files Included
- `index.html`, `style.css`, `script.js` — App UI, mock API wrapper, loading states, and form validation
- `mock-input.json` — 24 synthetic service records consumed by the mock API
- `practice-data.csv` — Original supplied practice dataset (24 records, 5 fields)
- `data-dictionary (1).csv` — Field names, types/units, and descriptions
- `validation-template.csv` — Recorded validation tests and observed results
- `Screenshots/` — Readable test captures for validation evidence

## Setup & Run Locally
1. Open Command Prompt in the `Task 3` folder:
   `cd /d "C:\Users\chapi\Desktop\Internship 2\Task 3"`
2. Start a local server:
   `python -m http.server 8000`
3. Open `http://localhost:8000` in your browser.

## Original-to-Output Workflow
1. Load the 24 synthetic services from `mock-input.json` via `GET /api/services` with a loading indicator.
2. Select a service card to populate the booking form (or enter values manually).
3. Validate required fields, numeric constraints, and 24-hour `HH:MM` slot format before submission.
4. Submit valid bookings via `POST /api/bookings` with a loading state, returning a mock confirmation ID and appending it to session booking history.
5. Toggle **Simulate API 500 Error** to verify error handling and status badge updates.

## Inputs, Assumptions & Limitations
- Uses `service_id`, `name`, `duration_min`, `price`, and `available_slot` (24-hour `HH:MM`) without silently replacing missing values.
- Runs in a local sandbox with synthetic data only; no real accounts, credentials, or backend database are used, so bookings persist only in session memory.
- Minor hover styling on `.btn-secondary` was left as-is pending verification so live evidence remains accurate.
