import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const TARGET = getArg('--target') || 'pending';
const COUNT = Number(getArg('--count') || 1);

const PROFESSIONS = [
  { id: 'software-engineer', label: 'Software Engineer', role: 'Software Engineer' },
  { id: 'frontend-developer', label: 'Frontend Developer', role: 'Frontend Developer' },
  { id: 'backend-developer', label: 'Backend Developer', role: 'Backend Developer' },
  { id: 'data-analyst', label: 'Data Analyst', role: 'Data Analyst' },
  { id: 'devops-engineer', label: 'DevOps Engineer', role: 'DevOps Engineer' },
  { id: 'product-manager', label: 'Product Manager', role: 'Product Manager' },
  { id: 'ui-ux-designer', label: 'UI/UX Designer', role: 'UI/UX Designer' },
  { id: 'digital-marketer', label: 'Digital Marketer', role: 'Digital Marketing Specialist' },
  { id: 'sales-executive', label: 'Sales Executive', role: 'Sales Executive' },
  { id: 'hr-manager', label: 'HR Manager', role: 'HR Manager' },
  { id: 'accountant', label: 'Accountant', role: 'Accountant' },
  { id: 'financial-analyst', label: 'Financial Analyst', role: 'Financial Analyst' },
  { id: 'business-analyst', label: 'Business Analyst', role: 'Business Analyst' },
  { id: 'operations-manager', label: 'Operations Manager', role: 'Operations Manager' },
  { id: 'customer-support', label: 'Customer Support', role: 'Customer Support Specialist' },
  { id: 'project-manager', label: 'Project Manager', role: 'Project Manager' }
];

const LAYOUTS = ['ats-classic', 'modern-professional', 'split-header', 'sidebar', 'compact', 'executive', 'minimal'];
const PALETTES = [
  { bg: '#FFFFFF', text: '#111827', accent: '#1F4B99', muted: '#6B7280', line: '#D1D5DB' },
  { bg: '#FFFFFF', text: '#1F2937', accent: '#0F766E', muted: '#6B7280', line: '#D1D5DB' },
  { bg: '#FFFFFF', text: '#111827', accent: '#7C3E1D', muted: '#6B7280', line: '#D6D3D1' },
  { bg: '#FBFCFE', text: '#1E293B', accent: '#2563EB', muted: '#64748B', line: '#CBD5E1' },
  { bg: '#FFFFFF', text: '#18181B', accent: '#166534', muted: '#71717A', line: '#D4D4D8' },
  { bg: '#FCFCFD', text: '#111827', accent: '#9333EA', muted: '#6B7280', line: '#E5E7EB' },
  { bg: '#FFFFFF', text: '#0F172A', accent: '#B45309', muted: '#64748B', line: '#E2E8F0' },
  { bg: '#FFFFFF', text: '#1F2937', accent: '#BE123C', muted: '#6B7280', line: '#E5E7EB' }
];
const NAMES = ['Aarav Mehta','Diya Sharma','Rohan Kapoor','Isha Verma','Karan Malhotra','Neha Singh','Vikram Patel','Ananya Rao','Aditya Nair','Priya Desai','Siddharth Iyer','Meera Joshi','Arjun Gupta','Sneha Kulkarni','Rahul Bansal','Pooja Agarwal','Nikhil Shah','Kavya Menon','Manish Tiwari','Ritu Chawla'];
const CITIES = ['Bengaluru, India','Mumbai, India','Delhi, India','Pune, India','Hyderabad, India','Chennai, India','Gurugram, India','Noida, India','Ahmedabad, India','Jaipur, India'];
const COMPANIES = ['Northstar Technologies','BluePeak Solutions','SummitWorks','Vertex Systems','Asterline Consulting','BrightBridge Labs','Oakridge Services','PrimeStack Digital','Crescent Infotech','UrbanGrid Solutions'];
const COLLEGES = ['Delhi Technological University','Mumbai University','Pune Institute of Technology','BITS Pilani','Anna University','VIT Vellore','NIT Trichy','Jadavpur University','SRM Institute of Science and Technology','Amity University'];

const ROLE_DATA = {
  'software-engineer': { skills: ['JavaScript','TypeScript','React','Node.js','REST APIs','SQL','Git','AWS','Unit Testing','System Design'], summary: 'Software Engineer with {years}+ years of experience building scalable web applications and reliable backend services. Skilled in translating product requirements into clean, maintainable code and improving performance across the stack.', bullets: ['Built and maintained product features used by 50,000+ monthly users using React and Node.js.','Reduced API response time by 35% by optimizing SQL queries and introducing caching.','Collaborated with product and QA teams to deliver 20+ releases on schedule with low defect rates.','Wrote unit and integration tests that improved release confidence and reduced regression issues by 25%.'], projects: [{ title: 'Operations Dashboard', description: 'Built a dashboard to track KPIs and operational metrics for internal teams.', tech: ['React','Node.js','PostgreSQL'] }] },
  'frontend-developer': { skills: ['HTML5','CSS3','JavaScript','React','TypeScript','Responsive Design','Accessibility','Figma','REST APIs','Performance Optimization'], summary: 'Frontend Developer with {years}+ years of experience creating responsive, accessible web interfaces. Strong at turning design systems into reusable components and improving page performance and usability.', bullets: ['Developed reusable React components that reduced UI development time by 30% across projects.','Improved Core Web Vitals by optimizing bundle size and rendering, increasing Lighthouse performance to 95+.','Implemented accessible UI patterns (WCAG AA) across key customer flows.','Worked closely with designers to deliver pixel-accurate, responsive interfaces for mobile and desktop.'], projects: [{ title: 'Component Library', description: 'Created a reusable UI component library to standardize product interfaces.', tech: ['React','TypeScript','Storybook'] }] },
  'backend-developer': { skills: ['Node.js','Express','PostgreSQL','MongoDB','REST APIs','Redis','Docker','AWS','Security','Testing'], summary: 'Backend Developer with {years}+ years of experience designing APIs and data models for high-traffic applications. Focused on reliability, security, and performance in production systems.', bullets: ['Designed REST APIs serving 1M+ requests per month with consistent response times.','Optimized database indexes and queries, cutting slow query incidents by 40%.','Implemented authentication, input validation, and logging to strengthen application security.','Containerized services with Docker and improved deployment consistency across environments.'], projects: [{ title: 'API Gateway Service', description: 'Built a secure API layer for authentication, rate limiting, and request routing.', tech: ['Node.js','Redis','Docker'] }] },
  'data-analyst': { skills: ['SQL','Excel','Power BI','Python','Data Cleaning','Dashboarding','A/B Testing','Statistics','Reporting','Stakeholder Management'], summary: 'Data Analyst with {years}+ years of experience turning raw data into actionable business insights. Skilled in SQL, dashboards, and stakeholder reporting to support data-driven decisions.', bullets: ['Built Power BI dashboards that reduced weekly reporting effort by 10 hours.','Analyzed customer and sales data to identify trends that supported a 12% revenue increase.','Wrote SQL queries and automated data checks to improve report accuracy.','Presented insights to business stakeholders and translated requirements into clear metrics.'], projects: [{ title: 'Sales Performance Dashboard', description: 'Created an interactive dashboard tracking revenue, conversion, and regional performance.', tech: ['SQL','Power BI','Excel'] }] },
  'devops-engineer': { skills: ['AWS','Docker','Kubernetes','CI/CD','Terraform','Linux','Monitoring','GitHub Actions','Bash','Networking'], summary: 'DevOps Engineer with {years}+ years of experience automating infrastructure and CI/CD pipelines. Focused on reliable deployments, observability, and cost-efficient cloud operations.', bullets: ['Built CI/CD pipelines that reduced deployment time from 45 minutes to 10 minutes.','Managed cloud infrastructure on AWS and improved system uptime to 99.9%.','Implemented monitoring and alerts that reduced incident response time by 30%.','Automated infrastructure provisioning with Terraform, reducing manual setup errors.'], projects: [{ title: 'CI/CD Pipeline Automation', description: 'Automated build, test, and deployment workflows for multi-service applications.', tech: ['GitHub Actions','Docker','AWS'] }] },
  'product-manager': { skills: ['Product Strategy','Roadmapping','User Research','Agile','Jira','PRDs','Stakeholder Management','Analytics','A/B Testing','Go-to-Market'], summary: 'Product Manager with {years}+ years of experience leading cross-functional teams to deliver user-focused products. Strong at prioritization, roadmap planning, and translating business goals into shipped features.', bullets: ['Owned roadmap and delivery for a B2B product used by 100+ client teams.','Led discovery and prioritization that increased feature adoption by 28%.','Worked with engineering, design, and sales to launch 3 major releases on time.','Used analytics and customer feedback to define PRDs and improve onboarding completion by 20%.'], projects: [{ title: 'Customer Onboarding Revamp', description: 'Led product changes that simplified onboarding and improved activation rates.', tech: ['Analytics','User Research','Jira'] }] },
  'ui-ux-designer': { skills: ['Figma','User Research','Wireframing','Prototyping','Design Systems','Usability Testing','Accessibility','Interaction Design','Visual Design','Information Architecture'], summary: 'UI/UX Designer with {years}+ years of experience designing intuitive digital products. Skilled in user research, prototyping, and building design systems that balance user needs and business goals.', bullets: ['Designed end-to-end flows for web and mobile products, improving task completion rates by 22%.','Built a reusable design system that improved design-to-development handoff speed.','Conducted usability tests and iterated on prototypes based on user feedback.','Collaborated with product and engineering teams to ship accessible, consistent interfaces.'], projects: [{ title: 'SaaS Dashboard Redesign', description: 'Redesigned a complex dashboard to improve clarity and reduce user support requests.', tech: ['Figma','Prototyping','Usability Testing'] }] },
  'digital-marketer': { skills: ['SEO','Google Ads','Meta Ads','Content Marketing','Google Analytics','Email Marketing','Copywriting','Social Media','Conversion Optimization','Campaign Management'], summary: 'Digital Marketing Specialist with {years}+ years of experience driving growth through performance marketing and content strategy. Skilled in campaign optimization, analytics, and lead generation.', bullets: ['Managed paid campaigns with monthly budgets of INR 5L+ and improved ROAS by 32%.','Improved organic traffic by 45% through SEO content and on-page optimization.','Built email and landing page experiments that increased lead conversion by 18%.','Tracked campaign performance in Google Analytics and delivered actionable weekly reports.'], projects: [{ title: 'Lead Generation Campaign', description: 'Planned and executed a multi-channel campaign that increased qualified leads.', tech: ['Google Ads','Analytics','Landing Pages'] }] },
  'sales-executive': { skills: ['B2B Sales','Lead Generation','CRM','Negotiation','Client Relationship','Pipeline Management','Cold Outreach','Presentations','Account Management','Forecasting'], summary: 'Sales Executive with {years}+ years of experience in B2B sales and account growth. Proven ability to build pipelines, close deals, and maintain long-term client relationships.', bullets: ['Generated and managed a pipeline worth INR 1.5Cr+ through outbound and inbound leads.','Achieved 115% of quarterly sales target through consultative selling and follow-ups.','Built strong client relationships that improved repeat business by 20%.','Used CRM to track opportunities, forecast revenue, and improve sales process visibility.'], projects: [{ title: 'Regional Sales Expansion', description: 'Supported expansion into new accounts through targeted outreach and demos.', tech: ['CRM','Sales Presentations'] }] },
  'hr-manager': { skills: ['Recruitment','Onboarding','HR Operations','Employee Relations','Performance Management','HRMS','Payroll Coordination','Policy Implementation','Training','Compliance'], summary: 'HR Manager with {years}+ years of experience managing recruitment and people operations. Skilled in building hiring pipelines, improving employee experience, and supporting compliant HR processes.', bullets: ['Managed end-to-end recruitment for technical and non-technical roles, reducing time-to-hire by 25%.','Improved onboarding processes, increasing new hire satisfaction scores.','Handled employee relations and HR operations for a team of 150+ employees.','Coordinated performance review cycles and supported managers with policy implementation.'], projects: [{ title: 'Hiring Process Improvement', description: 'Standardized interview scorecards and hiring workflows across departments.', tech: ['HRMS','ATS','Process Documentation'] }] },
  'accountant': { skills: ['Tally Prime','GST','TDS','Reconciliation','Accounts Payable','Accounts Receivable','Financial Reporting','Excel','MIS','Compliance'], summary: 'Accountant with {years}+ years of experience managing day-to-day accounting, GST/TDS compliance, and financial reporting. Known for accuracy, timely closures, and strong reconciliation practices.', bullets: ['Managed accounts payable/receivable and monthly reconciliations for 200+ vendor/customer accounts.','Prepared GST and TDS working data and supported timely statutory filings.','Assisted in monthly closing and MIS reporting, improving reporting turnaround time by 20%.','Maintained accurate ledger entries in Tally and resolved discrepancies through regular reconciliation.'], projects: [{ title: 'Reconciliation Process Cleanup', description: 'Standardized reconciliation trackers and reduced pending mismatches.', tech: ['Tally','Excel','GST'] }] },
  'financial-analyst': { skills: ['Financial Modeling','Excel','Budgeting','Forecasting','Variance Analysis','MIS Reporting','Power BI','Valuation Basics','SQL','Presentation'], summary: 'Financial Analyst with {years}+ years of experience supporting budgeting, forecasting, and management reporting. Skilled in financial modeling and turning numbers into clear business recommendations.', bullets: ['Built financial models and forecasts to support quarterly planning and budgeting.','Prepared variance analysis reports that helped leadership identify cost-saving opportunities.','Automated MIS reports in Excel/Power BI, reducing manual reporting time by 30%.','Partnered with business teams to track KPIs and improve financial visibility.'], projects: [{ title: 'Budget Forecast Model', description: 'Developed a dynamic forecast model for revenue and expense planning.', tech: ['Excel','Power BI','Financial Modeling'] }] },
  'business-analyst': { skills: ['Requirements Gathering','BRD/FRD','SQL','Process Mapping','Stakeholder Management','Jira','UAT','Agile','Data Analysis','Documentation'], summary: 'Business Analyst with {years}+ years of experience bridging business and technology teams. Skilled in requirement gathering, process mapping, and delivering clear documentation for successful product delivery.', bullets: ['Gathered and documented business requirements for projects impacting 5+ internal teams.','Created process maps and user stories that improved development clarity and reduced rework.','Coordinated UAT and tracked issues to ensure smooth feature releases.','Used SQL and reports to validate business data and support decision-making.'], projects: [{ title: 'Workflow Automation Requirement', description: 'Documented requirements for an internal workflow automation initiative.', tech: ['Jira','SQL','Process Mapping'] }] },
  'operations-manager': { skills: ['Operations Management','Process Improvement','Vendor Management','Team Leadership','SOPs','Inventory','Reporting','Cost Control','Logistics','Quality'], summary: 'Operations Manager with {years}+ years of experience improving processes and managing day-to-day business operations. Strong at team coordination, vendor management, and cost control.', bullets: ['Managed daily operations and improved process adherence across teams.','Reduced operational delays by 18% by implementing SOPs and tracking dashboards.','Coordinated with vendors and internal stakeholders to improve service delivery timelines.','Led a team of 12+ and monitored KPIs to ensure quality and efficiency.'], projects: [{ title: 'SOP Implementation', description: 'Created SOPs and checklists to standardize operations and reduce errors.', tech: ['Operations','Reporting','SOPs'] }] },
  'customer-support': { skills: ['Customer Support','Ticketing Systems','CRM','Communication','Issue Resolution','SLA Management','Escalation Handling','Documentation','Product Knowledge','Empathy'], summary: 'Customer Support Specialist with {years}+ years of experience resolving customer issues and delivering high-quality support. Skilled in ticket management, communication, and maintaining SLA performance.', bullets: ['Resolved 40+ customer tickets daily while maintaining a 95%+ CSAT score.','Handled escalations and coordinated with product teams for faster issue resolution.','Documented common issues and solutions, improving team response consistency.','Maintained SLA compliance and improved first-response time through better triage.'], projects: [{ title: 'Support Knowledge Base', description: 'Contributed help articles that reduced repeat tickets for common issues.', tech: ['CRM','Documentation','Support Ops'] }] },
  'project-manager': { skills: ['Project Planning','Agile','Scrum','Risk Management','Stakeholder Management','Jira','Budget Tracking','Resource Planning','Communication','Delivery'], summary: 'Project Manager with {years}+ years of experience delivering technology and business projects on time and within scope. Strong at stakeholder communication, planning, and risk management.', bullets: ['Managed cross-functional projects with 8-15 member teams from planning to delivery.','Improved on-time delivery by 20% through better sprint planning and risk tracking.','Coordinated stakeholders, vendors, and engineering teams with clear status reporting.','Tracked project budgets, milestones, and dependencies using Jira and weekly reviews.'], projects: [{ title: 'Product Launch Program', description: 'Managed a multi-team launch plan with clear milestones and risk controls.', tech: ['Jira','Agile','Reporting'] }] }
};

function getArg(name){const i=process.argv.indexOf(name); if(i===-1) return null; return process.argv[i+1]||true;}
function readJson(file,fallback){try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{return fallback;}}
function writeJson(file,data){fs.mkdirSync(path.dirname(file),{recursive:true}); fs.writeFileSync(file, JSON.stringify(data,null,2)+'\n');}
function ensureDir(dir){fs.mkdirSync(dir,{recursive:true});}
function pick(arr,n){return arr[n%arr.length];}
function slugDate(d=new Date()){const pad=n=>String(n).padStart(2,'0'); return `${d.getUTCFullYear()}${pad(d.getUTCMonth()+1)}${pad(d.getUTCDate())}-${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}`;}
function escapeXml(s=''){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function loadIndex(category){return readJson(path.join(ROOT,category,'manifests','index.json'),{version:1,category,updatedAt:new Date().toISOString(),professions:[]});}
function saveIndex(category,index){index.updatedAt=new Date().toISOString(); index.category=category; writeJson(path.join(ROOT,category,'manifests','index.json'),index);}
function loadProfessionManifest(category,professionId){return readJson(path.join(ROOT,category,'manifests',`${professionId}.json`),{profession:professionId,category,updatedAt:new Date().toISOString(),items:[]});}
function saveProfessionManifest(category,professionId,manifest){manifest.updatedAt=new Date().toISOString(); manifest.category=category; manifest.profession=professionId; writeJson(path.join(ROOT,category,'manifests',`${professionId}.json`),manifest);}
function countExisting(){const cats=['approved','pending']; let n=0; for(const c of cats){const idx=loadIndex(c); for(const p of idx.professions) n+=p.count||0;} return n;}

function makeThumbSVG(resume){
  const p = resume.palette;
  const name = escapeXml(resume.profile.name);
  const title = escapeXml(resume.profile.title);
  const role = escapeXml(resume.role);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="594" viewBox="0 0 420 594">
  <rect width="420" height="594" fill="${p.bg}"/>
  <rect x="0" y="0" width="420" height="92" fill="${p.accent}" opacity="0.10"/>
  <text x="32" y="48" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="${p.text}">${name}</text>
  <text x="32" y="72" font-family="Arial, Helvetica, sans-serif" font-size="12" fill="${p.accent}">${title}</text>
  <line x1="32" y1="104" x2="388" y2="104" stroke="${p.line}" stroke-width="1"/>
  <text x="32" y="132" font-family="Arial, Helvetica, sans-serif" font-size="10" font-weight="700" fill="${p.accent}">PROFESSIONAL SUMMARY</text>
  <rect x="32" y="142" width="356" height="6" rx="2" fill="${p.muted}" opacity="0.25"/>
  <rect x="32" y="154" width="320" height="6" rx="2" fill="${p.muted}" opacity="0.20"/>
  <rect x="32" y="166" width="280" height="6" rx="2" fill="${p.muted}" opacity="0.18"/>
  <text x="32" y="204" font-family="Arial, Helvetica, sans-serif" font-size="10" font-weight="700" fill="${p.accent}">EXPERIENCE</text>
  <rect x="32" y="214" width="180" height="7" rx="2" fill="${p.text}" opacity="0.18"/>
  <rect x="32" y="228" width="120" height="6" rx="2" fill="${p.muted}" opacity="0.18"/>
  <rect x="40" y="244" width="300" height="5" rx="2" fill="${p.muted}" opacity="0.16"/>
  <rect x="40" y="256" width="280" height="5" rx="2" fill="${p.muted}" opacity="0.16"/>
  <rect x="40" y="268" width="260" height="5" rx="2" fill="${p.muted}" opacity="0.16"/>
  <text x="32" y="376" font-family="Arial, Helvetica, sans-serif" font-size="10" font-weight="700" fill="${p.accent}">SKILLS</text>
  <rect x="32" y="388" width="64" height="18" rx="9" fill="${p.accent}" opacity="0.10"/>
  <rect x="104" y="388" width="58" height="18" rx="9" fill="${p.accent}" opacity="0.10"/>
  <rect x="170" y="388" width="72" height="18" rx="9" fill="${p.accent}" opacity="0.10"/>
  <text x="32" y="444" font-family="Arial, Helvetica, sans-serif" font-size="10" font-weight="700" fill="${p.accent}">EDUCATION</text>
  <rect x="32" y="454" width="220" height="7" rx="2" fill="${p.text}" opacity="0.18"/>
  <rect x="32" y="468" width="160" height="6" rx="2" fill="${p.muted}" opacity="0.18"/>
  <text x="32" y="548" font-family="Arial, Helvetica, sans-serif" font-size="9" fill="${p.muted}">${role} • ${resume.layout}</text>
</svg>`;
}

function createResume(profession, seq, target) {
  const roleData = ROLE_DATA[profession.id];
  const name = pick(NAMES, seq);
  const city = pick(CITIES, seq + 2);
  const company1 = pick(COMPANIES, seq);
  const company2 = pick(COMPANIES, seq + 3);
  const college = pick(COLLEGES, seq);
  const layout = pick(LAYOUTS, seq);
  const palette = pick(PALETTES, seq);
  const years = 3 + (seq % 6);
  const stamp = slugDate();
  const id = `${profession.id}-${stamp}-${String(seq).padStart(3,'0')}`;
  const dataPath = `${target}/data/${profession.id}/${id}.json`;
  const thumbPath = `${target}/thumbs/${profession.id}/${id}.svg`;
  const now = new Date().toISOString();
  const resume = {
    schemaVersion: 1,
    templateVersion: 1,
    updatedAt: now,
    id,
    profession: profession.id,
    role: profession.role,
    layout,
    palette: { bg: palette.bg, text: palette.text, accent: palette.accent, muted: palette.muted, line: palette.line },
    headings: { summary: 'Professional Summary', experience: 'Experience', education: 'Education', skills: 'Skills', projects: 'Projects', certifications: 'Certifications' },
    sectionsOrder: ['summary','skills','experience','projects','education','certifications'],
    visibleSections: { summary: true, skills: true, experience: true, projects: true, education: true, certifications: false },
    profile: {
      name,
      title: profession.role,
      summary: roleData.summary.replace('{years}', String(years)),
      email: name.toLowerCase().replace(/[^a-z]+/g,'.').replace(/(^\.|\.$)/g,'') + '@example.com',
      phone: '+91 98' + String(10000000 + (seq * 13579 % 89999999)).slice(0,8),
      location: city,
      linkedin: `https://linkedin.com/in/${name.toLowerCase().replace(/[^a-z]+/g,'-')}`,
      github: (profession.id.includes('developer') || profession.id.includes('engineer')) ? `https://github.com/${name.toLowerCase().split(' ')[0]}${seq}` : '',
      website: ''
    },
    skills: roleData.skills,
    experience: [
      { role: profession.role, company: company1, location: city, duration: `${2022 - (seq % 2)} - Present`, bullets: roleData.bullets.slice(0,3) },
      { role: `Junior ${profession.role}`, company: company2, location: pick(CITIES, seq + 5), duration: `${2019 - (seq % 2)} - ${2021 - (seq % 2)}`, bullets: roleData.bullets.slice(2,4) }
    ],
    education: [{ degree: pick(['B.Tech in Computer Science','B.Com','BBA','B.E. in Information Technology','MBA','B.Sc. in Statistics','Bachelor of Engineering'], seq), institution: college, year: String(2018 - (seq % 4)), details: '' }],
    projects: roleData.projects,
    certifications: []
  };
  return { resume, dataPath, thumbPath };
}

function validateResume(resume) {
  const required = ['id','profession','role','layout','palette','headings','sectionsOrder','visibleSections','profile','skills','experience','education','projects','certifications'];
  for (const k of required) if (!(k in resume)) throw new Error(`Missing key: ${k}`);
  if (!resume.profile.name || !resume.profile.title || !resume.profile.summary) throw new Error('Missing profile fields');
  if (!Array.isArray(resume.skills) || resume.skills.length < 5) throw new Error('Skills invalid');
  if (!Array.isArray(resume.experience) || resume.experience.length < 1) throw new Error('Experience invalid');
  const text = JSON.stringify(resume).toLowerCase();
  for (const bad of ['lorem ipsum','rockstar','ninja']) if (text.includes(bad)) throw new Error(`Banned content: ${bad}`);
  return true;
}

function main() {
  if (!['pending','approved'].includes(TARGET)) throw new Error('target must be pending or approved');
  const index = loadIndex(TARGET);
  let total = 0;
  for (let i = 0; i < COUNT; i++) {
    const seq = countExisting() + i + 1;
    const profession = pick(PROFESSIONS, seq);
    const built = createResume(profession, seq, TARGET);
    const { resume, dataPath, thumbPath } = built;
    validateResume(resume);
    ensureDir(path.join(ROOT, TARGET, 'data', profession.id));
    ensureDir(path.join(ROOT, TARGET, 'thumbs', profession.id));
    writeJson(path.join(ROOT, dataPath), resume);
    fs.writeFileSync(path.join(ROOT, thumbPath), makeThumbSVG(resume));

    const pManifest = loadProfessionManifest(TARGET, profession.id);
    if (pManifest.items.some(it => it.id === resume.id)) throw new Error('Duplicate ID');
    pManifest.items.unshift({
      id: resume.id,
      profession: profession.id,
      role: resume.role,
      title: `${resume.role} - ${resume.layout.replace(/-/g,' ')}`,
      layout: resume.layout,
      thumb: thumbPath,
      data: dataPath,
      createdAt: new Date().toISOString(),
      status: TARGET,
      schemaVersion: resume.schemaVersion || 1,
      templateVersion: resume.templateVersion || 1,
      updatedAt: resume.updatedAt || new Date().toISOString()
    });
    saveProfessionManifest(TARGET, profession.id, pManifest);

    let pIndex = index.professions.find(p => p.id === profession.id);
    if (!pIndex) { pIndex = { id: profession.id, label: profession.label, count: 0, file: `${profession.id}.json` }; index.professions.push(pIndex); }
    pIndex.count = pManifest.items.length;
    pIndex.label = profession.label;
    pIndex.file = `${profession.id}.json`;
    total++;
    console.log(`Created ${TARGET} resume: ${resume.id}`);
  }
  index.professions.sort((a,b)=>a.label.localeCompare(b.label));
  index.updatedAt = new Date().toISOString();
  saveIndex(TARGET, index);
  console.log(`Done. Created ${total} resume(s) in ${TARGET}.`);
}

main();
