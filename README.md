# DataPrep

A browser-based study site for data engineering interviews. It includes technical lessons, SQL and Python exercises, production incidents, an adaptive interview planner, readiness checks, senior engineering workshops and a personal notebook.

## Run locally

From this directory, run the following command with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [DataPrep](http://127.0.0.1:8000/). The app uses static HTML, CSS, JavaScript and web workers. No package installation, backend or build step is required. Use an HTTP server for the coding labs.

## Study data

Progress, notes and plans stay in browser storage for the current site address. Switching to a new address or browser starts a separate profile. Use **My notebook → Backup & offline** to transfer a backup. Restoring a backup replaces the destination profile. Keep backup files private.

## Project layout

- `index.html` loads the scripts in dependency order.
- `app.js` and `workspace.js` handle navigation, rendering and reading tools.
- `planner.js`, `planningLibrary.js` and `adaptive.js` generate and update schedules.
- `readiness.js`, `senior.js` and `notebook.js` provide assessments, workshops and personal study tools.
- The offline export uses the asset list and HTML shell in `notebook.js`. Update them when changing the entry page or adding files.

Third-party libraries, fonts and other assets retain their respective rights. See the bundled license files.
