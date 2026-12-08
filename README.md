# CodeLearn

An interactive DSA learning site with animated algorithm lessons and a safe,
multi-language compiler. The compiler pairs a CodeMirror editor with a sandboxed
execution backend and an optional Gemini-powered debugging assistant.

The existing lessons, design system, fonts, colours, and content are unchanged.
The compiler is available at `/compiler`.

## How the compiler works

```
Browser (editor + console)
        │  POST /api/run
        ▼
Express backend (server/)
        │  forwards the program
        ▼
Piston (default) or Judge0 sandbox
```

- User code is **never** run in the browser, in `eval`, on the main thread, or
  inside the API process. The backend only forwards it to a sandbox provider.
- Source and stdin sizes, timeouts, and per-IP rate limits are enforced on the
  server.
- `GEMINI_API_KEY` stays on the server. The browser never receives it.
- Gemini responses are validated against a strict JSON schema on the server and
  again in the browser. Suggested fixes are editor transactions only — they are
  never executed automatically.
- Last 10 runs are stored in this browser's `localStorage`.

## Prerequisites

- Node.js 20+
- Docker (for the default self-hosted Piston sandbox)
- A Gemini API key (optional; without it the AI tab shows local hints and setup
  guidance instead)

> **Important:** the public Piston API (`emkc.org`) became whitelist-only in
> February 2026. This project defaults to a local Piston instance on port 2000.
> You can also switch to Judge0.

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Start a sandbox

**Option A — self-hosted Piston (default)**

```bash
docker run -d --name piston -p 2000:2000 --privileged ghcr.io/engineer-man/piston
```

Install the language packs you want. First list available packages:

```bash
curl http://localhost:2000/api/v2/packages
```

Then install a package using its exact language and version:

```bash
curl -X POST http://localhost:2000/api/v2/packages \
  -H "Content-Type: application/json" \
  -d "{\"language\":\"python\",\"version\":\"3.11.4\"}"
```

Repeat for the languages you need (for example `javascript`, `c++`, `java`, `c`,
`go`, `rust`). The UI lists 20 languages, but Piston only runs the packs that are
installed; missing runtimes return a friendly error.

Check what is installed:

```bash
curl http://localhost:2000/api/v2/runtimes
```

**Option B — Judge0**

Set `EXECUTION_PROVIDER=judge0` in `.env` and use either:

- the free public CE instance: `JUDGE0_BASE_URL=https://ce.judge0.com` (no key),
  or
- RapidAPI: set `JUDGE0_BASE_URL=https://judge0-ce.p.rapidapi.com`,
  `JUDGE0_API_KEY`, and `JUDGE0_HOST`.

Free public instances can be slow under load. A self-hosted Judge0 deployment is
the most reliable option.

### 3. Create your environment file

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS / Linux:

```bash
cp .env.example .env
```

Edit `.env` and add your Gemini key if you want AI reviews:

```ini
GEMINI_API_KEY=your-key-here
GEMINI_MODEL=gemini-2.5-flash
```

`.env` is git-ignored. Never expose these values to Vite (do not prefix them with
`VITE_`).

### 4. Run the app

```bash
npm run dev
```

This starts both the backend API on `http://localhost:8787` and the frontend on
`http://localhost:5173`. Open <http://localhost:5173/compiler>.

If you prefer separate terminals, run `npm run server:dev` for the API and
`npm run dev:web` for the frontend. Vite proxies `/api` to the backend in both
dev and preview mode.

### Production

```bash
npm run build
npm run server
```

The backend serves `dist/` on port 8787 when a build exists.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the compiler API and Vite together |
| `npm run dev:web` | Start only the Vite dev server |
| `npm run server` | Start the compiler API |
| `npm run server:dev` | Start the API with file watching |
| `npm run build` | Typecheck and build the frontend |
| `npm run preview` | Preview the production build |
| `npm test` | Run the Vitest suite |
| `npm run typecheck` | TypeScript check only |

## Environment variables

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `8787` | API port (the Vite proxy follows it) |
| `VITE_API_PROXY_TARGET` | `http://localhost:<PORT>` | Optional explicit proxy target |
| `EXECUTION_PROVIDER` | `piston` | `piston` or `judge0` |
| `PISTON_BASE_URL` | `http://localhost:2000/api/v2` | Self-hosted Piston |
| `PISTON_API_KEY` | empty | Only for a provider that requires it |
| `JUDGE0_BASE_URL` | `https://ce.judge0.com` | Or RapidAPI/self-hosted |
| `JUDGE0_API_KEY` | empty | RapidAPI key if used |
| `JUDGE0_HOST` | empty | RapidAPI host if used |
| `GEMINI_API_KEY` | empty | Enables AI review |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Any supported Gemini model |
| `MAX_SOURCE_BYTES` | `204800` | Source limit (200 KB) |
| `MAX_STDIN_BYTES` | `10240` | Stdin limit (10 KB) |
| `MAX_ERROR_BYTES` | `20480` | Error/stdout text sent to AI |
| `RUN_TIMEOUT_MS` | `8000` | Sandbox time limit |
| `PROVIDER_TIMEOUT_MS` | `20000` | Backend → provider timeout |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate-limit window |
| `RATE_LIMIT_MAX` | `20` | Runs per window per IP |
| `AI_RATE_LIMIT_MAX` | `10` | AI reviews per window per IP |
| `ALLOWED_ORIGINS` | localhost dev ports | Comma-separated extra origins |
| `TRUST_PROXY` | `0` | Set to `1` behind a trusted proxy |
| `RESEND_API_KEY` | empty | Resend API key for the contact form |
| `CONTACT_TO_EMAIL` | `senupriyangshu@gmail.com` | Where contact submissions are delivered |
| `CONTACT_FROM_EMAIL` | `CodeLearn <onboarding@resend.dev>` | Verified Resend sender |

## Contact form email (Resend)

The contact form posts to `/api/contact`, which validates the fields, rejects
honeypot spam, applies a per-IP rate limit, and sends the message through
[Resend](https://resend.com). The visitor's email is set as `reply_to`, so you
can reply to them directly from Gmail.

1. Create a free Resend account and an API key at
   <https://resend.com/api-keys>.
2. Add the key to `.env` (local) or your host's environment variables:
   ```ini
   RESEND_API_KEY=re_xxxxxxxxx
   CONTACT_TO_EMAIL=senupriyangshu@gmail.com
   CONTACT_FROM_EMAIL=CodeLearn <onboarding@resend.dev>
   ```
3. `onboarding@resend.dev` works for testing and can only deliver to the email
   address that owns the Resend account. For production, verify your domain in
   Resend and change `CONTACT_FROM_EMAIL` to an address on that domain.
4. Restart the server (`npm run dev`) and submit the form.

`RESEND_API_KEY` is read only by the server and is never sent to the browser.
If Resend is unavailable, the form shows an error and a pre-filled `mailto:`
fallback to `CONTACT_TO_EMAIL`.

## Five verification programs

Paste each into the compiler and press **Run** (or `Ctrl/Cmd + Enter`).

### 1. Correct program — expected `15`

```python
print(sum(range(1, 6)))
```

Status: **Success**, output: `15`.

### 2. Syntax error — missing closing parenthesis

```python
print("hello"
```

Status: **Compile Error** or **Runtime Error** (provider-dependent). The Errors
tab shows the raw message, the editor marks the line, and clicking the location
jumps to it.

### 3. Runtime error — division by zero

```python
numerator = 10
denominator = 0
print(numerator / denominator)
```

Status: **Runtime Error** with a `ZeroDivisionError` in the Errors tab.

### 4. Time limit — infinite loop

```python
while True:
    pass
```

Status: **Time Limit Exceeded** after the server timeout (8 seconds by default).

### 5. Stdin program — enter `CodeLearn`

```python
name = input("Your name: ")
print(f"Hello, {name}!")
```

Put `CodeLearn` in the **Standard input (stdin)** box, then Run. Expected output:

```text
Your name: Hello, CodeLearn!
```

## AI review behaviour

- **Backend offline:** the UI shows a retry chip and tells you to start
  `npm run server:dev`.
- **Backend online, no Gemini key:** the AI tab explains how to add
  `GEMINI_API_KEY` and shows local heuristic hints based on the raw error text.
- **Gemini configured:** failed runs offer line cards with before/after code, an
  explanation, a syntax example, **Apply fix**, **Apply all fixes**, undo, and
  ELI5/detailed modes. Successful runs offer improvement tips, and an
  expected-output box lets you ask the assistant to check a logic bug.

AI output is always treated as untrusted: it is schema-validated, rendered as
text (never HTML), and applied only through undoable editor transactions.

## Tests

```bash
npm run typecheck
npm test
npm run build
```

The suite covers error-location parsing, AI JSON validation and fix helpers,
language templates and algorithm detection, run history persistence, and the
existing pages.
