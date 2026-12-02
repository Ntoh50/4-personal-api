# 4-personal-api

A Personal Information API built with **Node.js** and **Express**. It exposes profile/about details, skills, a contact form endpoint, and a query-based search endpoint.

> The profile and skills are sample data. Edit `data/profile.js` and `data/skills.js` to use your own information.

---

## 1. Quick start

```bash
npm install
npm start
```

The API will run at:

```text
http://localhost:3000
```

Useful scripts:

| Command | What it does |
| --- | --- |
| `npm install` | Installs Express from `package.json`. Creates `node_modules/` and `package-lock.json`. |
| `npm start` | Starts the API with `node server.js`. |
| `npm run dev` | Starts the API with automatic restart when files change. |
| `npm test` | Runs the built-in automated endpoint tests. |

### Windows PowerShell note

If PowerShell blocks `npm.ps1` with an execution-policy error, use `npm.cmd` instead:

```powershell
npm.cmd install
npm.cmd start
npm.cmd test
```

### Optional environment variables

Copy `.env.example` to `.env` if you want a reminder of the available values. This project reads `process.env` directly and does **not** require `dotenv`.

```powershell
$env:PORT = 4000
npm.cmd start
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Port the server listens on. |
| `NODE_ENV` | unset | Set to `development` to include stack traces on 500 errors; set to `test` to silence request logs. |

---

## 2. Project structure

```text
4-personal-api/
├── data/
│   ├── profile.js              # About/profile sample data
│   └── skills.js               # Skills sample data
├── errors/
│   └── HttpError.js            # Custom HTTP error class + badRequest helper
├── middleware/
│   ├── errorHandler.js         # JSON responses for 400/404/500/413
│   ├── notFound.js             # Creates the 404 error for unknown routes
│   └── requestLogger.js        # Logs method, URL, status, duration, IP, user agent
├── routes/
│   ├── about.routes.js         # GET /about
│   ├── skills.routes.js        # GET /skills and GET /skills/:id
│   ├── contact.routes.js       # POST /contact
│   └── search.routes.js        # GET /search?q=
├── tests/
│   └── api.test.js             # Built-in Node.js endpoint tests
├── .env.example                # Environment variable reference
├── .gitignore                  # Excludes node_modules and local files
├── package.json                # Project metadata and scripts
├── package-lock.json           # Exact dependency versions (commit this)
├── README.md                   # Endpoint documentation (this file)
├── LEARNING_GUIDE.md           # Full step-by-step explanation
└── server.js                   # Express app setup and middleware order
```

---

## 3. Response format

Successful responses use:

```json
{
  "success": true,
  "data": {}
}
```

Error responses use:

```json
{
  "success": false,
  "error": {
    "status": 400,
    "message": "Invalid contact form submission.",
    "details": []
  }
}
```

`details` is optional and only appears when useful.

---

## 4. API endpoints

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| `GET` | `/about` | Retrieve personal information/about details. | `200 OK` |
| `GET` | `/skills` | Retrieve the full list of skills. | `200 OK` |
| `GET` | `/skills/:id` | Retrieve one skill by its numeric ID. | `200 OK` |
| `POST` | `/contact` | Submit the contact form as JSON. | `201 Created` |
| `GET` | `/search?q=` | Search profile information and skills using a query parameter. | `200 OK` |

Any unmatched route returns `404 Not Found` with a JSON body.

---

### 4.1 `GET /about`

Returns the profile object from `data/profile.js`.

**Request**

```text
GET /about
```

**Example response — 200 OK**

```json
{
  "success": true,
  "data": {
    "id": "about-001",
    "name": "Mishael Sema",
    "headline": "Aspiring Back-End Developer",
    "summary": "I am learning Node.js, Express, and API design. This API exposes my profile, skills, contact form, and search.",
    "location": "Not specified",
    "interests": ["Web development", "REST APIs", "Problem solving", "Continuous learning"]
  }
}
```

---

### 4.2 `GET /skills`

Returns every skill.

**Request**

```text
GET /skills
```

**Example response — 200 OK**

```json
{
  "success": true,
  "count": 6,
  "data": [
    {
      "id": 1,
      "name": "JavaScript",
      "category": "Programming Language",
      "level": "Intermediate",
      "description": "Used for building server-side and browser applications."
    }
  ]
}
```

---

### 4.3 `GET /skills/:id`

Returns one skill by ID. `:id` must be a positive integer.

**Request**

```text
GET /skills/1
```

**Example response — 200 OK**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "JavaScript",
    "category": "Programming Language",
    "level": "Intermediate",
    "description": "Used for building server-side and browser applications."
  }
}
```

**Possible errors**

| Situation | Status | Example message |
| --- | --- | --- |
| ID is not a positive integer, e.g. `/skills/abc` | `400` | `Skill id must be a positive integer.` |
| ID does not exist, e.g. `/skills/999` | `404` | `Skill with id 999 was not found.` |

---

### 4.4 `POST /contact`

Accepts a JSON contact form submission.

**Request body**

| Field | Type | Required | Rule |
| --- | --- | --- | --- |
| `name` | string | Yes | Non-empty after trimming whitespace. |
| `email` | string | Yes | Must look like a valid email address. |
| `message` | string | Yes | Non-empty after trimming whitespace. |

**Request**

```http
POST /contact
Content-Type: application/json
```

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "message": "Hello, I enjoyed your portfolio."
}
```

**Example response — 201 Created**

```json
{
  "success": true,
  "message": "Contact form submitted successfully.",
  "data": {
    "id": 1730000000000,
    "name": "Jane Doe",
    "email": "jane@example.com",
    "message": "Hello, I enjoyed your portfolio.",
    "receivedAt": "2026-12-02T10:00:00.000Z"
  }
}
```

**Possible errors**

| Situation | Status |
| --- | --- |
| Missing/invalid `name`, `email`, or `message` | `400` |
| Body is not a JSON object | `400` |
| Malformed JSON | `400` |
| Body larger than 16 kb | `413` |

**400 example**

```json
{
  "success": false,
  "error": {
    "status": 400,
    "message": "Invalid contact form submission.",
    "details": [
      "name is required and must be a non-empty string.",
      "email is required and must be a valid email address.",
      "message is required and must be a non-empty string."
    ]
  }
}
```

> This assignment stores the submission in the response only. In a production app, save it to a database or send an email inside this route.

---

### 4.5 `GET /search?q=`

Searches the profile and all skill fields case-insensitively.

**Query parameter**

| Parameter | Required | Rule |
| --- | --- | --- |
| `q` | Yes | Non-empty string, maximum 100 characters after trimming. |

**Request**

```text
GET /search?q=express
```

**Example response — 200 OK**

```json
{
  "success": true,
  "data": {
    "query": "express",
    "count": 1,
    "results": [
      {
        "type": "skill",
        "id": 3,
        "title": "Express",
        "snippet": "Handles HTTP routes, middleware, and JSON responses."
      }
    ]
  }
}
```

**Possible errors**

| Situation | Status | Example message |
| --- | --- | --- |
| `q` is missing or blank | `400` | `Query parameter "q" is required. Example: /search?q=javascript` |
| `q` is longer than 100 characters | `400` | `Query parameter "q" must be 100 characters or fewer.` |

Use URL encoding for spaces and special characters, e.g. `/search?q=problem%20solving`.

---

## 5. Error handling

The API guarantees JSON errors for:

| Status | Meaning | When it happens here |
| --- | --- | --- |
| `400` | Bad Request | Invalid skill ID, invalid contact fields, malformed JSON, missing `q`. |
| `404` | Not Found | Unknown route or unknown skill ID. |
| `500` | Internal Server Error | An unexpected exception is forwarded to `errorHandler`. Stack traces are hidden unless `NODE_ENV=development`. |
| `413` | Payload Too Large | JSON body exceeds the 16 kb limit. |

Example 404:

```json
{
  "success": false,
  "error": {
    "status": 404,
    "message": "Route not found: GET /does-not-exist"
  }
}
```

---

## 6. Middleware and routing design

Requests pass through these layers in order:

```text
Client
  ↓
requestLogger        logs method, URL, status, duration, IP, user agent
  ↓
express.json()       converts JSON request bodies into req.body
  ↓
Routers              /about, /skills, /contact, /search
  ↓
notFound             creates a 404 if no router handled the request
  ↓
errorHandler         converts errors into JSON responses
  ↓
Client
```

Routing is separated with `express.Router()`:

- `server.js` only configures the app and mounts routers.
- Each file in `routes/` owns the logic for its own endpoints.
- `middleware/` contains reusable cross-cutting behaviour.
- `data/` contains the sample records.
- `errors/` contains the shared error type.

This satisfies the assignment requirement that endpoint logic is **not** all placed directly inside the main server file.

---

## 7. Manual testing examples

### PowerShell

```powershell
Invoke-RestMethod -Uri http://localhost:3000/about | ConvertTo-Json -Depth 5

Invoke-RestMethod -Uri http://localhost:3000/skills | ConvertTo-Json -Depth 5

Invoke-RestMethod -Uri http://localhost:3000/skills/1 | ConvertTo-Json -Depth 5

$body = @{
  name = 'Jane Doe'
  email = 'jane@example.com'
  message = 'Hello from PowerShell.'
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri http://localhost:3000/contact `
  -ContentType 'application/json' -Body $body | ConvertTo-Json -Depth 5

Invoke-RestMethod -Uri 'http://localhost:3000/search?q=express' | ConvertTo-Json -Depth 5

Invoke-RestMethod -Uri http://localhost:3000/nope | ConvertTo-Json -Depth 5
```

### curl

```bash
curl.exe http://localhost:3000/about
curl.exe http://localhost:3000/skills
curl.exe http://localhost:3000/skills/1

curl.exe -X POST http://localhost:3000/contact ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Jane Doe\",\"email\":\"jane@example.com\",\"message\":\"Hello\"}"

curl.exe "http://localhost:3000/search?q=express"
curl.exe http://localhost:3000/nope
```

### Automated tests

```bash
npm test
```

Expected: all tests pass, including 200, 201, 400, and 404 cases.

---

## 8. Assignment checklist coverage

- [x] Node.js project created (`package.json`, `package-lock.json`)
- [x] Express server set up (`server.js`)
- [x] `GET /about` implemented
- [x] `GET /skills` implemented
- [x] `GET /skills/:id` implemented
- [x] `POST /contact` implemented
- [x] `GET /search?q=` implemented
- [x] Logging middleware implemented
- [x] JSON error handling for 400, 404, and 500 implemented
- [x] Routes separated using Express Router
- [x] README documents every endpoint with method and path
- [x] `node_modules/` excluded via `.gitignore`
- [x] Automated smoke tests included
- [ ] GitHub repository created and pushed (see Section 9)
- [ ] Submission completed before Week 5

---

## 9. GitHub submission

The GitHub CLI (`gh`) is not installed on this machine, so create the repository on the GitHub website first:

1. Go to <https://github.com/new>.
2. Repository name: `4-personal-api`.
3. Choose **Public** unless your lecturer requires private.
4. Do **not** initialise with a README, `.gitignore`, or licence (this project already has them).
5. Click **Create repository**.
6. In this project folder, run:

```bash
git init
git add .
git status --ignored
git commit -m "Build personal information API"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/4-personal-api.git
git push -u origin main
```

Replace `<YOUR-USERNAME>` with your actual GitHub username.

`git status --ignored` should show `node_modules/` under ignored files. If `node_modules/` appears under staged changes, stop and fix `.gitignore` before committing.

For deeper explanation of every file, command, concept, and how to build a different API from scratch, read [`LEARNING_GUIDE.md`](./LEARNING_GUIDE.md).
