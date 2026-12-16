# ResumeV1

Independent storage repo for Alfadev `/resume` prototypes.

## Structure
- `pending/` = generated resumes waiting for approval
- `approved/` = approved resumes used by `/resume`
- `admin/` = local admin page
- `scripts/` = generator script
- `.github/workflows/hourly-resume.yml` = generates 1 resume/hour into pending

## Run admin locally
```bash
git clone https://github.com/choudhary98akash/resumeV1.git
cd resumeV1
npx serve .
```
Open: `http://localhost:3000/admin/`

Alternative:
```bash
python -m http.server 4173
```
Open: `http://localhost:4173/admin/`

## Admin setup
1. Open admin locally.
2. Enter GitHub PAT (repo contents read/write) in the token field.
3. PAT is stored only in browser localStorage.
4. Use Pending/Approved tabs to Approve, Edit, Save, Delete/Remove.

## Workflow
- Runs hourly (`0 * * * *`) and on manual dispatch.
- Creates 1 new industry-standard resume in `pending/`.
- Nothing is published to `approved/` automatically.

## Manual generate (local)
```bash
node scripts/generate-resume.mjs --target pending
node scripts/generate-resume.mjs --target approved
```

## Test the Alfadev `/resume` page locally

Serve this repo on port 8766 with CORS enabled (for local fetches from the main site):

```bash
python -c "import http.server,socketserver; H=type('H',(http.server.SimpleHTTPRequestHandler,),{'end_headers':lambda s:(s.send_header('Access-Control-Allow-Origin','*'),http.server.SimpleHTTPRequestHandler.end_headers(s))[1]}); s=socketserver.TCPServer(('127.0.0.1',8766),H); s.serve_forever()"
```

Then serve the main Alfadev repo on port 8765:

```bash
cd G:\alfadev2.0\alfadev
python -m http.server 8765
```

Open: `http://127.0.0.1:8765/resume/index.html`

Local mode auto-detects `http://127.0.0.1:8766/` as the data source. For another origin, pass `?dataBase=<base-url>/`, e.g.:

```text
http://127.0.0.1:8765/resume/index.html?dataBase=http://127.0.0.1:8766/
```

## Publish for production

Enable GitHub Pages on this repo's `main` branch. The `/resume` page defaults to:

```text
https://choudhary98akash.github.io/resumeV1/
```

Only files under `approved/` are read by the gallery.
