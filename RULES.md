# RULES.md — ResumeV1

# Industry Resume Generation Rules

These rules apply to every resume generated, edited, approved, or stored in ResumeV1.

## 1. CORE RULE
Every generated resume must look like a real, current, industry-usable resume.

Not acceptable:
- lorem ipsum
- "slack" demo content
- joke content
- placeholder nonsense
- overdesigned unusable layouts
- fake/unverifiable achievements

Acceptable:
- clean professional resumes
- role-specific content
- realistic experience and metrics
- ATS-readable structure
- modern industry layouts

## 2. CONTENT RULES
### Profile
- Realistic full name (professional).
- Role-specific title.
- Professional summary: 2-4 lines, clear value, no buzzword soup.
- Contact: professional email, phone, location. Links optional but valid.

### Experience
- 2-4 roles max for most resumes.
- Reverse chronological order.
- Realistic company names.
- Duration format consistent (`MMM YYYY - Present` or `YYYY - Present` / `YYYY - YYYY`).
- 2-5 bullets per role.
- Bullets must show action + scope + outcome where possible.

Good bullet pattern: "Built X using Y, improving Z by N%."

Bad bullets: "Responsible for many things.", "Worked hard and did team tasks."

### Skills
- 6-12 relevant skills.
- Role-specific. No duplicates.

### Education
- Realistic degree/institution/year.

### Projects (when used)
- 1-3 projects. Clear problem/outcome. Relevant tech stack.

### Certifications (optional)
- Only relevant certifications. No fake IDs.

## 3. PROFESSION-AWARE RULES
Generation must rotate professions and use role-appropriate content.

Minimum profession pool:
Software Engineer, Frontend Developer, Backend Developer, Data Analyst, DevOps Engineer, Product Manager, UI/UX Designer, Digital Marketer, Sales Executive, HR Manager, Accountant, Financial Analyst, Business Analyst, Operations Manager, Customer Support Specialist, Project Manager.

For each profession use matching skills, bullets, projects/certifications, and section emphasis.
Examples: Accountant (Tally, GST, reconciliation, audits, MIS, Excel). Software Engineer (APIs, performance, testing, systems). Sales (pipeline, CRM, revenue, retention, targets). HR (recruitment, onboarding, payroll coordination, policies).

## 4. ATS + LAYOUT RULES
- clear section headings
- single-column or clean two-column readable layout
- standard section names
- no text hidden in images
- no icon-only critical info
- contact info readable as text
- good contrast, max 1 primary accent + neutrals
- print-friendly spacing
- no clutter, no unreadable tiny fonts

Allowed layouts: ats-classic, modern-professional, split-header, sidebar, compact, executive, minimal.

## 5. DATA QUALITY RULES
- Unique ID per resume.
- Thumb and JSON must both exist.
- Manifest path must match actual file.
- Profession in manifest must match JSON.
- Status/category must match folder.
- No orphan files, missing manifest entries, broken JSON, or empty required strings.

## 6. WORKFLOW RULES
- 1 resume per hour.
- New resume goes to `pending/` only.
- Never auto-approve.
- Never overwrite approved resumes during generation.
- Validate before commit.
- Commit only complete resume packages (manifest + JSON + thumb).

## 7. WRITING STYLE
Use simple, confident, professional language and active verbs (built, led, improved, reduced, managed, designed).
Do not use hype words ("rockstar", "ninja"), vague claims, repeated filler, or long paragraphs when bullets are better.

## 8. FINAL CHECK BEFORE APPROVAL
- looks professional at first glance
- content matches profession
- sections complete and sensible
- palette readable
- no placeholder/slack text
- JSON + thumb + manifest valid
- renders correctly in `/resume`
