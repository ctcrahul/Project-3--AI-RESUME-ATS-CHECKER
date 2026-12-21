# ResumeIQ AI

Local React and FastAPI resume checker. The frontend build is included. Use fictional information for a first run.

## Windows quick start

1. Install 64-bit Python 3.12 or 3.13 with pip. Extract the whole ZIP to a writable folder.
2. Double-click Start-Windows.bat. It creates .venv and installs packages from PyPI. Internet access is needed for setup.
3. When startup completes, open http://127.0.0.1:8000 and choose View sample report. Select Edit inputs to replace both sample fields. Alternatively select Check my resume from Home for a fresh analysis.
4. Stop the server with Ctrl+C. Restart with the same launcher.

## Manual start on macOS or Linux

From the project folder run

    python3 -m venv .venv
    source .venv/bin/activate
    cd backend
    python -m pip install -r requirements.txt
    python -m uvicorn main:app --port 8000

On Windows PowerShell use python instead of python3 and .\.venv\Scripts\Activate.ps1 instead of source. Keep the server bound to localhost for local use.

## Use

Upload PDF, DOCX or UTF-8 TXT up to 5 MB, or paste text. Review extracted text and correct it before analyzing. PDF input is limited to 15 pages. The app reads DOCX tables after paragraphs. An image warning can include decorative artwork. For best results use English, a single column, standard headings and your name on the first line. Clear the upload to remove its file warnings before pasting unrelated text.

A job description activates job matching. Without it the score only reflects general quality. The optimizer edits one line at a time. Review all edits and reanalyze. The cover letter template uses the longest line as evidence, so edit it before export. Coaching uses simple rules in local mode. Chat stays in memory and resets with a new report or refresh.

Local accounts use email identifiers without email verification. Use a unique password of at least 8 characters. Sessions last one day. Saved reports include extracted text and job descriptions in the local SQLite file backend/resumeiq.db. Check the save box only when you want to retain this data. Delete entries under Saved reports. Guest analysis and original uploads are not written to the report database. A refresh clears guest results. Temporary upload processing may use OS temporary storage.

## Scoring

engine.py calculates category scores from passed checks, keyword coverage and relevance. With a job description the weights are 30% keywords, 25% relevance, 20% content, 15% formatting and 10% compatibility. Without one, the last three weights are divided by 45. Keyword coverage uses up to 30 TF-IDF terms in the posting. Relevance uses 70% coverage of recognized job skills and 30% cosine similarity. If no job skills are recognized, only similarity is used. The default similarity uses TF-IDF. ML, JS and other aliases are normalized. Matching mentions does not establish proficiency. The dictionary may miss skills and counts preferred terms alongside required ones.

Scores are transparent heuristics. They have no validation against employer hiring outcomes or independently labeled resume pairs. The checks do not provide exhaustive grammar correction, column detection, degree verification or years-of-experience validation. No hiring guarantee is implied.

## Optional integrations

Copy backend/.env.example to backend/.env and restart after editing. Keep credentials out of the frontend and source control.

- GROQ_API_KEY and GROQ_MODEL enable optional external coaching. Select a model available to your account. Consent in the coaching screen sends excerpts and prompts to Groq. Redaction covers common email, phone and URL patterns only. Remove private details first. Verify generated claims carefully. Clear the checkbox to return to local templates.
- To enable MiniLM cosine similarity install sentence-transformers in the virtual environment and set SEMANTIC=1. The first job match downloads sentence-transformers/all-MiniLM-L6-v2. Long text can be truncated by the encoder. Leave this off without model access.
- For scanned pages install Tesseract with English language data, configure TESSDATA_PREFIX to its tessdata directory and set OCR=1. OCR applies only to PDF pages with very little readable text.
- For Supabase Auth use SUPABASE*URL and SUPABASE_PUBLIC_KEY with the sb_publishable* prefix. Configure the app URL, allowed redirects, email confirmation and Google provider in Supabase. This replaces local sign-in and enables Google and recovery flows. Use a separate database for each auth configuration. Never use a service role key in the public key field.
- For PostgreSQL install psycopg[binary] and set DATABASE_URL to postgresql+psycopg://USER:PASSWORD@HOST:5432/DB?sslmode=require. Use a private schema inaccessible to anonymous clients. SQLAlchemy creates tables on first launch. SQLite is the default. Use REPORT_FONT to select a local TrueType font if additional glyphs are needed.

## Development and verification

Run python -m unittest -v inside backend. Tests use an isolated temporary database. Interactive API documentation is at http://127.0.0.1:8000/docs.

For frontend work use Node 24. In frontend run npm ci, npx tsc and npm run build. Restart FastAPI after building. For live development run npm run dev while the backend runs on port 8000. Vite proxies /api.

For browser checks install playwright with pip and run python -m playwright install chromium. Run python smoke.py from the root with a clean local test server running. This creates two test accounts with saved reports. Set CHROME to an alternate Chromium executable if needed. The script tests a desktop and a phone viewport and writes screenshots to the OS temporary directory.

## Deployment notes

For local Docker use docker compose up --build. The volume holds SQLite. The image builds the frontend from source. For a private staging instance on Render or Railway use the Dockerfile, persistent storage or PostgreSQL and the platform PORT. Add psycopg[binary] to requirements.txt before a PostgreSQL image build. For Vercel use frontend as the root, Vite with dist output, and VITE_API_URL set to the HTTPS backend origin without a trailing slash. Set FRONTEND_ORIGIN on FastAPI to the exact frontend origin. Keep secrets on the server.

Local release only. Docker, Windows, external providers, OCR, semantic model and cloud deployment have not been exercised here. Before public use, add an audited identity configuration, database migrations, access and retention controls, shared rate limits, upload sandboxing, server request limits, monitoring, independent scoring evaluation and a privacy review. Check dependency licensing including PyMuPDF before distribution. The current schema stores structured reports as JSON alongside accounts and sessions. This version does not implement streaming chat, persistent chat threads or a full job recommendation service.
