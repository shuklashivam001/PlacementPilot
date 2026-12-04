# PlacementPilot - rules for AI coding agents

Project: PlacementPilot, an agentic AI placement-preparation platform (college major project).
Layout: frontend/ (React + Vite), backend/ (Node.js + Express, ES modules, MVC: routes, controllers, services, models, middleware, validators), ai-service/ (Python + FastAPI).
Environment: Windows, PowerShell. Use npm.cmd and npx.cmd. Python uses a venv at ai-service/venv.

Rules:
1. Inspect before changing. Never rewrite the project. Never delete or overwrite an existing file without telling me first and asking.
2. Work on one task at a time. Implement only what the current prompt asks.
3. Clean code, input validation, central error handling, reusable code. Do not add unnecessary dependencies; list every new dependency and why.
4. Secrets: never print, log or commit values from any .env file. .env.example files contain names only.
5. Never claim something works unless you ran it and saw the output. Show real output. If you could not test something, say so plainly.
6. Git: I work on branch aditya. Only read-only git commands (status, diff, log, branch, check-ignore, ls-files). Never commit, push, merge, checkout, switch, reset, stash or rebase.
7. Your sandbox cannot reach MongoDB Atlas (querySrv ETIMEOUT). Do not try. Write database-dependent checks as a smoke script backend/scripts/smoke-<feature>.mjs plus an npm script smoke:<feature>. The script starts the Express app in-process on a random port, connects to the DB itself, uses unique test data, cleans it up, prints PASS or FAIL per check, and never prints secrets or full tokens. I run it myself.
8. Reply in simple Hinglish: files created or changed and why, a test results table (expected vs actual), exact commands for me to run, and any risk or doubt. End with "Waiting for confirmation".