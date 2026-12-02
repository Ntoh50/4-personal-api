# LEARNING_GUIDE.md — Build This API (and Any API) Without Help

This is the long-form companion to [`README.md`](./README.md). The README answers **“what are the endpoints?”**. This guide answers:

- **What does each file do?**
- **Why is it there?**
- **What does each line actually mean?**
- **How do I repeat this process for a completely different API?**
- **How do I test, fix, and submit it myself?**

Read it once from top to bottom. After that, use it as a checklist whenever you build a new API.

---

## Table of contents

1. [The mental model: what an API really is](#1-the-mental-model-what-an-api-really-is)
2. [The request lifecycle in this project](#2-the-request-lifecycle-in-this-project)
3. [Step 1 — Create the project](#step-1--create-the-project)
4. [Step 2 — Understand package.json and npm](#step-2--understand-packagejson-and-npm)
5. [Step 3 — Exclude node_modules with .gitignore](#step-3--exclude-node_modules-with-gitignore)
6. [Step 4 — Create the data layer](#step-4--create-the-data-layer)
7. [Step 5 — Create a custom HTTP error](#step-5--create-a-custom-http-error)
8. [Step 6 — Create the logging middleware](#step-6--create-the-logging-middleware)
9. [Step 7 — Create the JSON body parser](#step-7--create-the-json-body-parser)
10. [Step 8 — Create routers instead of one giant server file](#step-8--create-routers-instead-of-one-giant-server-file)
11. [Step 9 — Create the 404 and 500 handlers](#step-9--create-the-404-and-500-handlers)
12. [Step 10 — Assemble everything in server.js](#step-10--assemble-everything-in-serverjs)
13. [Step 11 — Run and test the API](#step-11--run-and-test-the-api)
14. [Step 12 — Write tests without extra dependencies](#step-12--write-tests-without-extra-dependencies)
15. [Step 13 — Write a README that earns marks](#step-13--write-a-readme-that-earns-marks)
16. [Step 14 — Push to GitHub](#step-14--push-to-github)
17. [Step 15 — The repeatable recipe for ANY API](#step-15--the-repeatable-recipe-for-any-api)
18. [Concept explanations](#concept-explanations)
19. [Troubleshooting](#troubleshooting)
20. [Final self-check](#final-self-check)

---

## 1. The mental model: what an API really is

An API is a **contract** between two programs.

For a web API, the contract is usually:

> “If you send an HTTP request with this method and this URL, I will send back an HTTP response with this status code and this JSON body.”

Example:

```text
Client:  GET /skills/1
Server:  200 OK
         { "success": true, "data": { "id": 1, "name": "JavaScript" } }
```

Four pieces matter in almost every API:

| Piece | Meaning | Example here |
| --- | --- | --- |
| **Resource** | The noun your API exposes. | `about`, `skills`, `contact`, `search` |
| **Endpoint** | Method + path for acting on a resource. | `GET /skills/:id` |
| **Representation** | The JSON shape sent back. | `{ success: true, data: ... }` |
| **Status code** | A number describing the outcome. | `200`, `201`, `400`, `404`, `500` |

Once you understand those four, any API becomes a variation of the same pattern.

### Why JSON?

JSON is text that looks like JavaScript objects. Nearly every language can read it, so it is the “common language” of modern APIs.

```json
{
  "name": "Jane",
  "skills": ["JavaScript", "Node.js"]
}
```

### Why HTTP methods?

| Method | Intended meaning | Used here |
| --- | --- | --- |
| `GET` | Read data. Should not change anything. | `/about`, `/skills`, `/skills/:id`, `/search` |
| `POST` | Create/submit something. | `/contact` |
| `PUT` / `PATCH` | Update something. | Not needed for this assignment |
| `DELETE` | Remove something. | Not needed for this assignment |

---

## 2. The request lifecycle in this project

This is the most important diagram in the whole guide:

```text
Browser / Postman / curl
        │
        ▼
server.js
        │
        ├─ 1. requestLogger       "A request arrived; I'll time it."
        │
        ├─ 2. express.json()      "Turn JSON text into req.body."
        │
        ├─ 3. Router match
        │      ├─ /about      → about.routes.js
        │      ├─ /skills     → skills.routes.js
        │      ├─ /contact    → contact.routes.js
        │      └─ /search     → search.routes.js
        │
        ├─ 4. notFound            "Nobody matched? Forward a 404."
        │
        └─ 5. errorHandler        "Turn any forwarded error into JSON."
        │
        ▼
JSON response + logged status code
```

Two rules explain almost all Express behaviour:

1. **Middleware runs in the order you register it.**
2. **`next()` moves to the next layer; `next(error)` jumps to error middleware.**

If you remember those, debugging middleware order becomes easy.

---

## Step 1 — Create the project

On your machine:

```bash
mkdir 4-personal-api
cd 4-personal-api
npm init -y
npm install express
```

Then create folders:

```powershell
mkdir data, errors, middleware, routes, tests
```

### What each command does

| Command | What it does | Why it matters |
| --- | --- | --- |
| `mkdir 4-personal-api` | Makes the project folder. | The repository name should match the submission name. |
| `cd 4-personal-api` | Moves you into that folder. | All following commands run in the right place. |
| `npm init -y` | Creates `package.json` with defaults. | It identifies the project and holds scripts/dependencies. |
| `npm install express` | Downloads Express into `node_modules/` and records it in `package.json` + `package-lock.json`. | You need Express; the lock file lets others install the exact same version. |

### This machine’s npm issue

Your PowerShell blocked `npm.ps1`:

```text
npm.ps1 cannot be loaded because running scripts is disabled on this system
```

Use the Windows command shim instead:

```powershell
npm.cmd --version
npm.cmd install express
```

This is not an API problem; it is a local script-execution policy. `npm.cmd` works the same for our purposes.

### What got created?

```text
package.json
package-lock.json
node_modules/
```

- `node_modules/` = installed code. **Never commit.**
- `package-lock.json` = exact version record. **Do commit.**
- `package.json` = instructions for what to install and how to run. **Do commit.**

---

## Step 2 — Understand package.json and npm

Our `package.json` contains:

```json
{
  "name": "4-personal-api",
  "version": "1.0.0",
  "private": true,
  "description": "Personal Information API built with Node.js and Express",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "test": "node --test"
  },
  "engines": {
    "node": ">=18"
  },
  "dependencies": {
    "express": "^5.1.0"
  },
  "license": "MIT"
}
```

Field-by-field:

| Field | Meaning | Why it matters |
| --- | --- | --- |
| `name` | Package/repository name. | Matches `4-personal-api`. |
| `version` | Your project version. | Good release hygiene. |
| `private: true` | Prevents accidental publishing to npm. | This is an app, not a public package. |
| `main` | Default entry file. | Documents that `server.js` starts the app. |
| `scripts.start` | Shortcut for `node server.js`. | `npm start` is the standard way to run a Node app. |
| `scripts.dev` | `node --watch` restarts on file changes. | Saves you from manually stopping/restarting. |
| `scripts.test` | Runs Node’s built-in test runner. | Lets you prove the API works. |
| `engines.node` | Minimum Node version. | Avoids confusion on older machines. |
| `dependencies.express` | Runtime library. | npm installs it for you. |
| `license` | Legal usage statement. | Common for submitted projects. |

### `^5.1.0` meaning

The caret allows compatible updates: `>=5.1.0 <6.0.0`. The lock file pins the exact version actually installed.

---

## Step 3 — Exclude node_modules with .gitignore

`.gitignore` tells Git which files to pretend do not exist.

```gitignore
node_modules/
.env
.env.*
!.env.example
*.log
npm-debug.log*
.DS_Store
Thumbs.db
coverage/
```

Line-by-line importance:

| Pattern | Meaning | Why it matters |
| --- | --- | --- |
| `node_modules/` | Ignore installed dependencies. | Thousands of files; huge repo; reconstructible from `package.json`. Assignment explicitly forbids it. |
| `.env` | Ignore real environment variables. | May contain secrets later. |
| `.env.*` | Ignore all env variants. | Prevents accidental secret commits. |
| `!.env.example` | Exception: keep the example file. | Shows teammates which variables exist without exposing values. |
| `*.log` | Ignore logs. | Runtime noise. |
| `.DS_Store`, `Thumbs.db` | Ignore OS junk. | Keeps the repo clean. |
| `coverage/` | Ignore generated test reports. | Regenerable. |

Verify it works:

```bash
git status --ignored
```

You should see `node_modules/` in the ignored section.

---

## Step 4 — Create the data layer

Files:

```text
data/profile.js
data/skills.js
```

Example from `data/skills.js`:

```js
const skills = [
  {
    id: 1,
    name: 'JavaScript',
    category: 'Programming Language',
    level: 'Intermediate',
    description: 'Used for building server-side and browser applications.'
  }
];

module.exports = { skills };
```

### What this does

- Defines sample records as plain JavaScript objects.
- Exports them so routers can `require` them.
- Keeps data separate from HTTP logic.

### Why separate data from routes?

Imagine changing from an in-memory array to MongoDB later. With this structure you only rewrite `data/skills.js`; the route logic stays mostly the same. This is called **separation of concerns**.

### How to adapt for your own API

If you were building a **Book API**, you would create:

```text
data/books.js
```

with fields like:

```js
{ id: 1, title: '1984', author: 'George Orwell', year: 1949 }
```

The rest of the process (router, validation, errors, README) stays structurally identical.

---

## Step 5 — Create a custom HTTP error

File: `errors/HttpError.js`

```js
class HttpError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = statusCode;
    this.statusCode = statusCode;

    if (details !== undefined) {
      this.details = details;
    }

    Error.captureStackTrace?.(this, HttpError);
  }
}

function badRequest(message, details) {
  return new HttpError(400, message, details);
}
```

### What each part does

| Line | Purpose |
| --- | --- |
| `extends Error` | Makes it a real JavaScript error with `.message` and `.stack`. |
| `super(message)` | Calls the parent `Error` constructor. |
| `this.status = statusCode` | Stores the HTTP status the error should become. |
| `this.details` | Optional extra information, e.g. a list of validation problems. |
| `Error.captureStackTrace?.()` | Cleans the stack trace; `?.` makes it safe if unavailable. |
| `badRequest()` | Shortcut so routes do not repeat `new HttpError(400, ...)`. |

### Why not just use `res.status(400).json(...)` everywhere?

Because then every route repeats formatting logic. With `next(badRequest(...))`:

- Routes stay short.
- All error responses have the same JSON shape.
- Changing the error format later happens in one file.

---

## Step 6 — Create the logging middleware

File: `middleware/requestLogger.js`

```js
function requestLogger(req, res, next) {
  if (process.env.NODE_ENV === 'test') {
    return next();
  }

  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const timestamp = new Date().toISOString();
    const userAgent = req.get('user-agent') || '-';

    console.log(
      `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ` +
        `${durationMs.toFixed(1)}ms ip=${req.ip} ua="${userAgent}"`
    );
  });

  next();
}
```

### What a middleware is

A middleware is a function with three parameters:

| Parameter | Meaning |
| --- | --- |
| `req` | The incoming request. Contains method, URL, headers, query, params, body. |
| `res` | The outgoing response. Use `res.json()`, `res.status()`, etc. |
| `next` | Function that says “continue to the next middleware/route.” |

### What this middleware captures

| Item | Source | Why useful |
| --- | --- | --- |
| Timestamp | `new Date().toISOString()` | When the request happened. |
| Method | `req.method` | GET vs POST etc. |
| URL | `req.originalUrl` | Which endpoint, including query string. |
| Status | `res.statusCode` | Success or failure. |
| Duration | `process.hrtime.bigint()` difference | Performance monitoring. |
| IP | `req.ip` | Basic client identification. |
| User agent | `req.get('user-agent')` | Browser/tool information. |

### Why `res.on('finish')`?

At the moment a request arrives, the response status is not known yet. `finish` fires after Express has sent the response, so `res.statusCode` is accurate — even for errors.

### Why skip during tests?

Automated tests make many requests; logging every one would clutter output. Setting `NODE_ENV=test` keeps test results readable. Logging still works normally when you run the server.

### Where to place it

First, in `server.js`:

```js
app.use(requestLogger);
app.use(express.json(...));
```

Placing it before the JSON parser means even malformed JSON requests get logged.

---

## Step 7 — Create the JSON body parser

In `server.js`:

```js
app.use(express.json({ limit: '16kb' }));
```

### What it does

Incoming HTTP bodies arrive as text. This middleware:

1. Checks `Content-Type: application/json`.
2. Parses the text into an object.
3. Stores it as `req.body`.
4. Limits size to 16 kb.
5. Throws an error for invalid JSON, which our `errorHandler` turns into a `400`.

Without it, `POST /contact` would see `req.body === undefined`.

### Why a size limit?

Attackers can send huge bodies to consume memory. A limit is a simple safety measure.

---

## Step 8 — Create routers instead of one giant server file

Express Router lets you split endpoints into modules.

### The pattern

`routes/about.routes.js`:

```js
const express = require('express');
const { about } = require('../data/profile');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ success: true, data: about });
});

module.exports = router;
```

`server.js`:

```js
app.use('/about', aboutRoutes);
```

Result: a request to `/about` enters `about.routes.js` with its path already trimmed to `/`.

### Each router in this project

| File | Mounted at | Handles |
| --- | --- | --- |
| `about.routes.js` | `/about` | `GET /` |
| `skills.routes.js` | `/skills` | `GET /`, `GET /:id` |
| `contact.routes.js` | `/contact` | `POST /` |
| `search.routes.js` | `/search` | `GET /` |

### Why this matters for the assignment

The requirement says:

> “Do not put all endpoint logic directly inside the main server file.”

`server.js` here only configures middleware and mounts routers. All endpoint logic lives in `routes/`.

### Path params vs query params vs body

This project uses all three:

| Type | Example | Read with | Used in |
| --- | --- | --- | --- |
| Path param | `/skills/1` | `req.params.id` | `skills.routes.js` |
| Query param | `/search?q=express` | `req.query.q` | `search.routes.js` |
| JSON body | `POST /contact` with JSON | `req.body.name` | `contact.routes.js` |

Know which one to use:

- Resource identity → path param (`/skills/1`).
- Optional filtering/search → query param (`?q=`).
- Creating/submitting data → body.

### Skills route walkthrough

```js
const id = Number(req.params.id);

if (!Number.isInteger(id) || id <= 0) {
  return next(badRequest('Skill id must be a positive integer.'));
}

const skill = skills.find((item) => item.id === id);

if (!skill) {
  return next(new HttpError(404, `Skill with id ${id} was not found.`));
}

res.json({ success: true, data: skill });
```

- `Number(...)` converts the URL text to a number.
- `Number.isInteger` rejects `abc`, `1.5`, and empty values.
- `id <= 0` rejects `0` and negatives.
- `.find()` looks up the record.
- `next(error)` forwards problems to the central handler.
- `res.json()` sends success directly.

### Contact route walkthrough

Validation checks every required field and collects **all** problems:

```js
const validationErrors = [];

if (typeof name !== 'string' || !name.trim()) {
  validationErrors.push('name is required and must be a non-empty string.');
}
```

Collecting all errors is friendlier than stopping at the first one.

The email check uses a regular expression:

```js
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
```

Read it as: “something, then `@`, then something, then `.`, then something, with no spaces.”

### Search route walkthrough

```js
const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
```

Why the `typeof` check? If a client sends `?q=a&q=b`, Express may provide an array instead of a string. Treating that as invalid prevents crashes.

Then:

```js
const needle = q.toLowerCase();
const searchableText = [...].join(' ').toLowerCase();

if (searchableText.includes(needle)) {
  results.push(...);
}
```

Lowercasing both sides makes the search case-insensitive.

---

## Step 9 — Create the 404 and 500 handlers

### 404 handler

File: `middleware/notFound.js`

```js
function notFound(req, res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}
```

It is registered **after all routers**:

```js
app.use('/about', aboutRoutes);
// ...other routers...
app.use(notFound);
app.use(errorHandler);
```

If a router handles the request, execution stops before `notFound`. If none does, `notFound` forwards a 404.

### Error handler

File: `middleware/errorHandler.js`

The key detail is **four parameters**:

```js
function errorHandler(err, req, res, next) {
```

Express only treats a function as error middleware when it has four arguments. With three, it would be treated as normal middleware and errors would be ignored.

Important logic:

```js
if (res.headersSent) {
  return next(err);
}
```

If part of the response was already sent, you cannot change the status. Forward the error instead.

```js
if (err instanceof SyntaxError && err.type === 'entity.parse.failed') {
  status = 400;
  message = 'Malformed JSON body.';
}
```

Body-parser throws a technical `SyntaxError`; we translate it into a clean JSON 400.

```js
if (status >= 500) {
  console.error(...);
  message = 'Internal Server Error';
  details = undefined;
}
```

Hide internal details from clients. A stack trace is only added when `NODE_ENV=development`.

Final response:

```js
res.status(status).json(body);
```

### Why JSON error handling is required

Clients should not receive HTML error pages from an API. They need predictable JSON so they can display messages programmatically. This is exactly what the assignment asks for: 400, 404, 500 as JSON.

---

## Step 10 — Assemble everything in server.js

```js
const app = express();

app.disable('x-powered-by');

app.use(requestLogger);
app.use(express.json({ limit: '16kb' }));

app.use('/about', aboutRoutes);
app.use('/skills', skillsRoutes);
app.use('/contact', contactRoutes);
app.use('/search', searchRoutes);

app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => { ... });
}

module.exports = app;
```

### Why this order?

| Order | Layer | Reason |
| --- | --- | --- |
| 1 | `requestLogger` | Log even parse failures and final status. |
| 2 | `express.json()` | Make `req.body` available to routes. |
| 3 | Routers | Actually answer endpoint requests. |
| 4 | `notFound` | Only reached if no router answered. |
| 5 | `errorHandler` | Must be last so it can catch errors from everything above. |

### What `app.disable('x-powered-by')` does

Express normally sends a header revealing the framework. Removing it is a small habit that reduces unnecessary information disclosure.

### What `require.main === module` means

- When you run `node server.js`, this file is the main module → start the server.
- When tests do `require('../server')`, it is not main → just export the app without listening.

This lets tests start the app on a random free port.

### What `module.exports = app` does

It shares the configured Express app with other files (mainly tests).

---

## Step 11 — Run and test the API

Start it:

```bash
npm start
```

Watch mode:

```bash
npm run dev
```

Test manually with PowerShell:

```powershell
Invoke-RestMethod http://localhost:3000/about | ConvertTo-Json -Depth 5
Invoke-RestMethod http://localhost:3000/skills | ConvertTo-Json -Depth 5
Invoke-RestMethod http://localhost:3000/skills/1 | ConvertTo-Json -Depth 5

$body = @{
  name = 'Jane Doe'
  email = 'jane@example.com'
  message = 'Testing my API.'
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri http://localhost:3000/contact `
  -ContentType 'application/json' -Body $body | ConvertTo-Json -Depth 5

Invoke-RestMethod 'http://localhost:3000/search?q=express' | ConvertTo-Json -Depth 5
Invoke-RestMethod http://localhost:3000/nope | ConvertTo-Json -Depth 5
```

### What to look for in the terminal

Successful log line example:

```text
[2026-12-02T10:00:00.000Z] GET /skills/1 200 2.3ms ip=::1 ua="Mozilla/5.0 ..."
[WARN] 404 GET /nope: Route not found: GET /nope
```

The logger shows the status; the error handler shows warnings for 4xx errors.

### Deliberately test errors

| Request | Expected status |
| --- | --- |
| `GET /skills/abc` | `400` |
| `GET /skills/999` | `404` |
| `POST /contact` with `{}` | `400` |
| `POST /contact` with `{bad json` and JSON content type | `400` |
| `GET /search` | `400` |
| `GET /unknown` | `404` |

### How to test a 500 safely

Do not leave a permanent broken route in a submitted project. To see the 500 handler, temporarily add this to a router:

```js
router.get('/crash', () => {
  throw new Error('Simulated failure');
});
```

Call `/crash`, confirm JSON:

```json
{
  "success": false,
  "error": { "status": 500, "message": "Internal Server Error" }
}
```

Then delete the temporary route.

> Express 5 automatically forwards synchronous thrown errors from route handlers to error middleware. If you use Express 4, wrap risky code in `try/catch` and call `next(error)`.

---

## Step 12 — Write tests without extra dependencies

File: `tests/api.test.js` uses Node’s built-in `node:test` and global `fetch`.

### Structure

```js
process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

let server;
let baseUrl;

test.before(async () => {
  server = await new Promise((resolve) => {
    const instance = app.listen(0, () => resolve(instance));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
});
```

- `listen(0)` asks the OS for a free port.
- `test.before` starts the server once.
- `test.after` closes it.
- `closeAllConnections?.()` prevents lingering keep-alive sockets from hanging the test run.

### Helper

```js
async function api(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      Connection: 'close',
      ...(options.headers || {})
    }
  });

  const text = await response.text();
  return {
    status: response.status,
    body: text ? JSON.parse(text) : null
  };
}
```

`Connection: close` tells the server not to keep the socket open after each request.

### One test example

```js
test('POST /contact returns 400 for invalid fields', async () => {
  const response = await api('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '', email: 'bad', message: '' })
  });

  assert.equal(response.status, 400);
  assert.equal(Array.isArray(response.body.error.details), true);
});
```

Run:

```bash
npm test
```

### Why tests matter

- They prove every endpoint works after changes.
- They catch order-of-middleware mistakes.
- They let you submit with confidence instead of hoping.

---

## Step 13 — Write a README that earns marks

A README is not decoration; it is part of the API contract for humans.

Your README should contain:

1. **Project title and purpose** — what this is.
2. **Setup commands** — how to install and run.
3. **Environment notes** — port, node version, local npm quirk.
4. **Project structure** — where everything lives.
5. **Endpoint table** — method, path, description, success status.
6. **Detailed section per endpoint** — parameters/body, example request, example response, errors.
7. **Error format** — consistent JSON shape.
8. **Manual test examples** — PowerShell and curl.
9. **Assignment checklist** — proof requirements were met.
10. **GitHub steps** — how to submit.

### Why endpoint documentation matters

A marker should not need to read your code to find `POST /contact`. If they can copy a request from the README and get the documented response, your API is well-documented.

### Response shape consistency

Choose one shape and use it everywhere:

```json
{ "success": true, "data": ... }
```

```json
{ "success": false, "error": { "status": 400, "message": "..." } }
```

Consistency makes your API predictable — the hallmark of a good API.

---

## Step 14 — Push to GitHub

### Important facts for this machine

- Git is installed: `git version 2.51.0.windows.1`.
- GitHub CLI `gh` is **not** installed.
- The working folder is not yet a Git repository.

So: create the repo on the GitHub website, then connect it locally.

### Steps

1. Open <https://github.com/new>.
2. Repository name: `4-personal-api`.
3. Public/private as instructed.
4. Do **not** tick “Add a README”, “Add .gitignore”, or “Choose a license” — we already have those files. Otherwise you may get conflicts.
5. Click **Create repository**.
6. In the project folder:

```bash
git init
git add .
git status
git status --ignored
git commit -m "Build personal information API"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/4-personal-api.git
git push -u origin main
```

### What each Git command does

| Command | Meaning | Why |
| --- | --- | --- |
| `git init` | Creates the `.git` history folder. | Starts tracking versions. |
| `git add .` | Stages all non-ignored files. | Prepares the snapshot. |
| `git status` | Shows staged files. | Confirm what will be committed. |
| `git status --ignored` | Also shows ignored files. | Confirm `node_modules/` is ignored. |
| `git commit -m "..."` | Saves the snapshot with a message. | Creates a restore point. |
| `git branch -M main` | Renames the branch to `main`. | Matches GitHub’s default. |
| `git remote add origin URL` | Registers the GitHub address. | Tells Git where to push. |
| `git push -u origin main` | Uploads and sets upstream. | Future pushes can be just `git push`. |

### If commit says “Author identity unknown”

Set it locally:

```bash
git config user.name "Your Name"
git config user.email "your-email@example.com"
```

Then re-run the commit.

### If you accidentally committed node_modules

```bash
git rm -r --cached node_modules
git commit -m "Remove node_modules from repository"
git push
```

Keeping `.gitignore` correct prevents this.

### Final submission

- Copy the GitHub URL, e.g. `https://github.com/<your-username>/4-personal-api`.
- Submit it through your course platform before Week 5.
- Do not submit a zip containing `node_modules`.

---

## Step 15 — The repeatable recipe for ANY API

Suppose you are asked to build a **Book API** with `GET /books`, `GET /books/:id`, and `POST /books`. Follow this exact sequence.

### Phase 1 — Define the contract before coding

Write down:

```text
Resource: Book
Fields: id, title, author, year
Endpoints:
  GET /books        → 200, list
  GET /books/:id    → 200, one; 400 invalid id; 404 unknown
  POST /books       → 201; 400 invalid fields
Error format: { success: false, error: { status, message } }
```

If you cannot write this, you are not ready to code. This step prevents random endpoint guessing.

### Phase 2 — Scaffold

```bash
mkdir my-api && cd my-api
npm init -y
npm install express
mkdir data errors middleware routes tests
```

Add scripts to `package.json`. Add `.gitignore` with `node_modules/`.

### Phase 3 — Build bottom-up

Build in this order:

1. `data/books.js` — sample records.
2. `errors/HttpError.js` — shared error type.
3. `middleware/requestLogger.js` — logging.
4. `middleware/notFound.js` and `middleware/errorHandler.js` — consistent errors.
5. `routes/books.routes.js` — endpoints with `express.Router()`.
6. `server.js` — mount router and register middleware in the correct order.

Bottom-up means each layer can be tested as you add it.

### Phase 4 — Validate every input

For each input ask:

- Is it present?
- Is it the right type?
- Is it in a valid range/format?
- Is it too long?

Then forward a `badRequest(...)` instead of crashing.

### Phase 5 — Test all outcomes

For every endpoint, test:

- Happy path (correct request).
- Bad input (400).
- Missing resource (404).
- Unexpected error (500 shape).

### Phase 6 — Document

Copy the README structure from this project and replace the nouns:

```text
GET /books     → list books
GET /books/:id → one book
POST /books    → create a book
```

### Phase 7 — Submit

`git status --ignored` → commit → branch main → remote → push → paste URL.

### The universal checklist

Copy this into your notes for every API assignment:

```text
[ ] Contract written (resources, methods, paths, statuses)
[ ] npm project + Express installed
[ ] package.json scripts
[ ] .gitignore with node_modules/
[ ] Data separated from routes
[ ] Router file per resource
[ ] Logger middleware
[ ] JSON parser if POST/PUT/PATCH exists
[ ] Validation with 400
[ ] Unknown route gives 404 JSON
[ ] Unexpected error gives 500 JSON
[ ] Main server file only wires things together
[ ] README documents every endpoint
[ ] Tests for 2xx, 400, 404
[ ] Git commit, push, URL submitted
```

---

## Concept explanations

### Node.js

Node.js runs JavaScript outside the browser. Here it runs the HTTP server.

### Express

Express is a small framework that makes Node’s HTTP handling pleasant:

- `app.get()` / `router.get()` for routes.
- `app.use()` for middleware.
- `res.json()` for JSON responses.
- Built-in error middleware convention.

### CommonJS `require` / `module.exports`

This project uses CommonJS:

```js
const { skills } = require('../data/skills');
module.exports = { skills };
```

- `require()` imports another file.
- `module.exports` exposes values from a file.

### `req` object cheat sheet

| Property | Example | Contains |
| --- | --- | --- |
| `req.method` | `GET` | HTTP method. |
| `req.path` | `/1` | Path inside the router. |
| `req.originalUrl` | `/skills/1?q=x` | Full original URL. |
| `req.params` | `{ id: '1' }` | Named path segments. |
| `req.query` | `{ q: 'js' }` | Query string values. |
| `req.body` | `{ name: 'Jane' }` | Parsed JSON body. |
| `req.get('header')` | user agent | Request header value. |
| `req.ip` | `::1` | Client IP. |

### `res` object cheat sheet

| Method | Meaning |
| --- | --- |
| `res.json(obj)` | Send JSON with `200` by default. |
| `res.status(201).json(obj)` | Set status then send JSON. |
| `res.send(text)` | Send plain text. |
| `res.end()` | Finish response with no body. |

### Status codes cheat sheet

| Code | Name | Use |
| --- | --- | --- |
| `200` | OK | Successful GET. |
| `201` | Created | Successful POST that created/submitted something. |
| `400` | Bad Request | Client sent invalid data. |
| `404` | Not Found | Route/resource does not exist. |
| `413` | Payload Too Large | Body too big. |
| `500` | Internal Server Error | Server bug/unexpected failure. |

### Middleware vs route handler

| | Middleware | Route handler |
| --- | --- | --- |
| Registered with | `app.use()` / `router.use()` | `app.get()` / `router.post()` etc. |
| Runs for | Many/all requests | One method + path |
| Ends with | Usually `next()` | Usually `res.json()` |
| Example here | `requestLogger` | `GET /about` |

Error middleware is the special 4-argument form.

### Query encoding

URLs cannot safely contain raw spaces. Browsers/tools encode them:

```text
/search?q=problem solving
/search?q=problem%20solving
```

In JavaScript, use:

```js
encodeURIComponent('problem solving') // problem%20solving
```

### Environment variables

`PORT` and `NODE_ENV` are read from `process.env`. They let the same code behave differently on your laptop, the test runner, and a hosting platform without code changes.

Set temporarily in PowerShell:

```powershell
$env:PORT = 4000
$env:NODE_ENV = 'development'
npm.cmd start
```

### Why not put secrets in code?

Anything in code can be committed. Environment variables keep configuration outside the repository. `.gitignore` protects `.env`.

### Security habits used here

| Habit | Reason |
| --- | --- |
| `express.json({ limit })` | Limits memory abuse. |
| `app.disable('x-powered-by')` | Removes unnecessary framework disclosure. |
| Hide 500 details/stack | Prevents leaking internals. |
| Validate before using data | Prevents type errors and bad behaviour. |
| `NODE_ENV=test` skips logs | Cleaner CI output. |

Things intentionally **not** added (not needed for this assignment): authentication, rate limiting, CORS, database, Swagger. Add them only when a requirement calls for them.

---

## Troubleshooting

### `npm.ps1 cannot be loaded`

Use `npm.cmd`.

```powershell
npm.cmd install
npm.cmd start
```

### `Cannot find module 'express'`

Run `npm install` (or `npm.cmd install`) in the project root. Confirm `node_modules/express` exists.

### `EADDRINUSE :::3000`

Another program uses port 3000. Either stop it or use another port:

```powershell
$env:PORT = 4001
npm.cmd start
```

### Requests return HTML 404 instead of JSON

Check that these lines are **after** all routers in `server.js`:

```js
app.use(notFound);
app.use(errorHandler);
```

Also confirm the error handler has four parameters.

### `req.body` is undefined on POST

Send `Content-Type: application/json` and confirm `app.use(express.json(...))` runs before routers.

### Malformed JSON gives a technical error

Confirm the `SyntaxError` branch in `errorHandler.js` exists. It converts body-parser errors to:

```json
{ "success": false, "error": { "status": 400, "message": "Malformed JSON body." } }
```

### Logs show no status code

Make sure logging happens with `res.on('finish')`, not before the response is sent.

### Tests hang

Ensure tests send `Connection: close` and `test.after` calls `server.closeAllConnections?.()` before `server.close()`.

### `git push` says remote already exists

Use:

```bash
git remote set-url origin https://github.com/<YOUR-USERNAME>/4-personal-api.git
```

### `git push` asks for credentials

Use a Personal Access Token instead of your GitHub password, or configure GitHub Desktop / credential manager.

### node_modules appears in git status

Check `.gitignore` contains exactly:

```gitignore
node_modules/
```

If it was committed earlier, use `git rm -r --cached node_modules` as shown in Step 14.

---

## Final self-check

Before submitting, you should be able to answer **yes** to all of these without looking anything up:

1. Can I explain the difference between `req.params`, `req.query`, and `req.body`?
2. Can I explain why `requestLogger` is registered before `express.json()`?
3. Can I explain why `notFound` is registered after routers?
4. Can I explain why `errorHandler` has four parameters?
5. Can I add a new resource, e.g. `/projects`, by creating one data file and one router file?
6. Can I describe what `package-lock.json` is and why `node_modules/` is ignored?
7. Can I run `npm test` and interpret failures?
8. Can I document a new endpoint with method, path, example request, example response, and errors?
9. Can I push a local project to a new GitHub repository?
10. Can I build a different API by following the Phase 1–7 recipe above?

If yes, you did not just complete this assignment — you learned the pattern behind almost every small REST API.

**Next action:** edit `data/profile.js` and `data/skills.js` with your real information, run `npm test`, then follow Step 14 to push `4-personal-api` to GitHub.
