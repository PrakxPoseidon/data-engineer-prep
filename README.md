# DataPrep

A browser-based study site for data engineering interviews. It includes technical lessons, SQL and Python exercises, production incidents, an adaptive interview planner, readiness checks, senior engineering workshops and a personal notebook.

## Run locally

From this directory, run the following command with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [DataPrep](http://127.0.0.1:8000/). The app uses static HTML, CSS, JavaScript and web workers. The hosted edition connects to Supabase for authentication and JSON progress storage. No local build step is required. Use an HTTP server for the coding labs.

## Study data

The online edition uses Supabase Auth and a private JSON snapshot scoped to the authenticated user. Create a DataPrep account with your project team email. Confirm your email and return to the study site to sign in. The default Supabase mailer supports team emails only. Configure custom SMTP and the public Site URL in Supabase Auth before opening registration to others.

Use **My account → Import previous browser progress** once on the original device to transfer earlier data. This replaces the cloud copy. Keep an extra JSON backup before importing. Wait for **Synced** before leaving. An offline HTML download keeps separate local data.

The published key in account.js is a browser publishable key. Never put a secret or service-role key in this repository. Use a separate Supabase project and the database migration in supabase/ for independent deployments.

## Project layout

- `index.html` loads the scripts in dependency order.
- `app.js` and `workspace.js` handle navigation, rendering and reading tools.
- `planner.js`, `planningLibrary.js` and `adaptive.js` generate and update schedules.
- `readiness.js`, `senior.js` and `notebook.js` provide assessments, workshops and personal study tools.
- The offline export uses the asset list and HTML shell in `notebook.js`. Update them when changing the entry page or adding files.

Third-party libraries, fonts and other assets retain their respective rights. See the bundled license files.
