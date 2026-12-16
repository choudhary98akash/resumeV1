# AGENTS.md — ResumeV1

# Project: ResumeV1 (Independent Resume Storage House)

## Purpose

ResumeV1 is the independent storage repository for real, industry-standard resume prototypes used by the Alfadev `/resume` page.

This repo is:
- a static storage house (JSON + SVG snaps + manifests)
- a pending/approved resume catalog
- an hourly resume-generation pipeline (1 resume/hour)
- a local admin workspace for review/edit/approve/delete

This repo is NOT:
- a backend service
- linked to `resume_maker/`
- a place for random/demo/slack resume content

The `/resume` page in the main Alfadev repo reads ONLY approved data from this repo.

---

## 0. CONTEXT LOADING (CRITICAL)

Before performing ANY task, agents MUST read and follow:

- `AGENTS.md`
- `RULES.md`
- `README.md`
- this file's manifest/schema contracts
- `scripts/generate-resume.mjs`
- `.github/workflows/hourly-resume.yml`

If a file is missing, create it only when the user asked for implementation.

---

## 1. SYSTEM OVERVIEW

### Data flow

Generator (hourly)
  -> creates 1 resume candidate
  -> writes JSON + SVG thumb + manifest entry into `pending/`
  -> commit for human review
  -> human approves in local admin
  -> entry/files move from `pending/` to `approved/`
  -> `/resume` gallery reads approved manifests/thumbs
  -> on click, browser fetches approved JSON and renders editable preview

### Core principle

Snaps are for browsing.
JSON is the editable source of truth.
Approved is the only public category.

---

## 2. REPO STRUCTURE

```text
approved/
  manifests/
    index.json
    <profession>.json
  data/
    <profession>/<id>.json
  thumbs/
    <profession>/<id>.svg
pending/
  manifests/
    index.json
    <profession>.json
  data/
    <profession>/<id>.json
  thumbs/
    <profession>/<id>.svg
scripts/
  generate-resume.mjs
admin/
  index.html
  admin.css
  admin.js
.github/workflows/
  hourly-resume.yml
AGENTS.md
RULES.md
README.md
```

---

## 3. CATEGORY RULES (MANDATORY)

- `pending/` = generated/review-needed resumes. NOT public.
- `approved/` = human-approved resumes. Public source for `/resume`.
- Every new generated resume MUST go to `pending/`.
- Never auto-approve.
- Never auto-publish to `approved/`.
- `/resume` must read only `approved/` manifests/data/thumbs.
- Approve action = move JSON + thumb + manifest entry from `pending` to `approved`.
- Delete action = remove JSON + thumb + manifest entry from the selected category.
- Edit action = update JSON and/or manifest metadata, then save commit.
- Category change must be atomic (all related files/manifests updated together).

---

## 4. MANIFEST CONTRACT

### `approved/manifests/index.json` / `pending/manifests/index.json`

```json
{
  "version": 1,
  "category": "approved",
  "updatedAt": "2026-04-16T10:00:00Z",
  "professions": [
    { "id": "software-engineer", "label": "Software Engineer", "count": 12, "file": "software-engineer.json" }
  ]
}
```

### Profession manifest entry

```json
{
  "id": "software-engineer-20260416-1000-001",
  "profession": "software-engineer",
  "role": "Software Engineer",
  "title": "Software Engineer — Clean ATS",
  "layout": "ats-classic",
  "thumb": "approved/thumbs/software-engineer/software-engineer-20260416-1000-001.svg",
  "data": "approved/data/software-engineer/software-engineer-20260416-1000-001.json",
  "createdAt": "2026-04-16T10:00:00Z",
  "status": "approved"
}
```

Rules:
- IDs must be unique globally.
- `thumb` and `data` paths must exist.
- Manifest counts must match actual entries.
- Keep manifests chunked by profession.

---

## 5. RESUME JSON CONTRACT (EDITABLE SOURCE)

Every resume JSON MUST be valid and renderable.

```json
{
  "id": "software-engineer-20260416-1000-001",
  "profession": "software-engineer",
  "role": "Software Engineer",
  "layout": "ats-classic",
  "palette": { "bg": "#FFFFFF", "text": "#111827", "accent": "#1F4B99", "muted": "#6B7280", "line": "#D1D5DB" },
  "headings": { "summary": "Professional Summary", "experience": "Experience", "education": "Education", "skills": "Skills", "projects": "Projects", "certifications": "Certifications" },
  "sectionsOrder": ["summary", "skills", "experience", "projects", "education", "certifications"],
  "visibleSections": { "summary": true, "skills": true, "experience": true, "projects": true, "education": true, "certifications": false },
  "profile": { "name": "Aarav Mehta", "title": "Software Engineer", "summary": "...", "email": "aarav.mehta@example.com", "phone": "+91 90000 00000", "location": "Bengaluru, India", "linkedin": "", "github": "", "website": "" },
  "skills": ["JavaScript", "React", "Node.js", "SQL", "AWS"],
  "experience": [{ "role": "Software Engineer", "company": "Example Tech Pvt. Ltd.", "location": "Bengaluru, India", "duration": "2022 - Present", "bullets": ["Built ..."] }],
  "education": [{ "degree": "B.Tech in Computer Science", "institution": "ABC Institute of Technology", "year": "2021", "details": "" }],
  "projects": [{ "title": "Project Name", "description": "...", "tech": ["React"] }],
  "certifications": []
}
```

Rules:
- JSON is the source of truth for edits.
- No missing required top-level keys.
- No broken field types.
- Headings/colors/section order/visibility must be editable.
- Content must be profession-appropriate.

---

## 6. HOURLY WORKFLOW

- Trigger every hour: `0 * * * *`
- Allow manual run: `workflow_dispatch`
- Generate exactly **1** resume per run
- Save into `pending/` only
- Validate JSON + manifest + file paths before commit
- Never push to `approved/`
- Never auto-merge

## 7. ADMIN PAGE (LOCAL)

- Runs on local static server.
- No backend server.
- GitHub PAT is entered by user in UI and stored only in browser localStorage.
- Actions: Pending/Approved tabs, filter, preview, Approve, Move to Pending, Edit, Save, Delete/Remove, Refresh.
- Every write action must update JSON + thumb + manifests consistently.

## 8. QUALITY BAR (NON-NEGOTIABLE)

- No lorem ipsum/slack/filler/fake claims.
- Industry-standard, role-specific, ATS-readable, professional.
- See `RULES.md`.
