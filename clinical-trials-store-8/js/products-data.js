// Product catalog — edit this list to add, remove, or update items shown on the site.
// Pricing shown here is DISPLAY ONLY. The actual charge is set in
// netlify/functions/_shared/catalog.js — keep both files in sync by hand.

const PRODUCTS = [
  {
    "id": "CRS-PLN-001",
    "name": "Vendor Oversight Plan",
    "category": "Plan",
    "format": "Word",
    "rev": "1.0",
    "effDate": "2026-05-01",
    "status": "Approved",
    "price": 34.00,
    "description": "A plan template for overseeing CROs, central labs, and other third-party vendors, covering qualification, ongoing monitoring, and escalation procedures.",
    "includes": ["Editable .docx plan", "Vendor qualification checklist", "Oversight visit log section"]
  },
  {
    "id": "CRS-PLN-002",
    "name": "Clinical Monitoring Plan",
    "category": "Plan",
    "format": "Word",
    "rev": "2.0",
    "effDate": "2026-04-12",
    "status": "Approved",
    "price": 39.00,
    "description": "Defines monitoring visit frequency, source data verification scope, and risk-based monitoring triggers across the trial lifecycle.",
    "includes": ["Editable .docx plan", "Risk-based monitoring matrix", "Visit report cross-reference section"]
  },
  {
    "id": "CRS-TPL-003",
    "name": "Study Team Update PowerPoint Template",
    "category": "Template",
    "format": "PowerPoint",
    "rev": "1.2",
    "effDate": "2026-03-20",
    "status": "Approved",
    "price": 19.00,
    "description": "A ready-to-fill slide deck for recurring study team meetings — enrollment status, safety updates, upcoming milestones, and open action items.",
    "includes": ["Editable .pptx deck", "Enrollment status slide layout", "Action item tracker slide"]
  },
  {
    "id": "CRS-TRK-004",
    "name": "Subject Enrollment & Retention Tracker",
    "category": "Tracker",
    "format": "Excel",
    "rev": "1.4",
    "effDate": "2026-02-20",
    "status": "Approved",
    "price": 29.00,
    "description": "Excel tracker for screening, enrollment, and retention across sites, with automated screen-failure rate and dropout calculations and a rolling enrollment chart.",
    "includes": ["Multi-site tracking tabs", "Auto-calculated enrollment metrics", "Built-in enrollment trend chart"]
  },
  {
    "id": "CRS-TRK-005",
    "name": "Protocol Deviation Log",
    "category": "Tracker",
    "format": "Excel",
    "rev": "1.0",
    "effDate": "2026-03-05",
    "status": "Approved",
    "price": 24.00,
    "description": "Excel log for capturing, classifying, and closing out protocol deviations by site, with severity tagging and CAPA status tracking.",
    "includes": ["Deviation classification tags", "CAPA status column set", "Site-level summary tab"]
  },
  {
    "id": "CRS-PLN-006",
    "name": "Site Initiation Visit (SIV) Plan & Checklist",
    "category": "Plan",
    "format": "PDF",
    "rev": "1.3",
    "effDate": "2025-12-10",
    "status": "Approved",
    "price": 34.00,
    "description": "Ready-to-use SIV agenda and readiness checklist covering regulatory documentation, IP accountability setup, and staff training verification.",
    "includes": ["SIV agenda template", "Site readiness checklist", "Training log cross-reference"]
  },
  {
    "id": "CRS-PLN-007",
    "name": "TMF Plan",
    "category": "Plan",
    "format": "Word",
    "rev": "1.1",
    "effDate": "2026-01-08",
    "status": "Approved",
    "price": 39.00,
    "description": "Defines your Trial Master File structure, filing responsibilities, quality control checks, and reconciliation cadence — built around eTMF filing conventions.",
    "includes": ["Editable .docx plan", "TMF index/structure reference", "QC reconciliation checklist"]
  },
  {
    "id": "CRS-PLN-008",
    "name": "Data Management Plan",
    "category": "Plan",
    "format": "Word",
    "rev": "1.0",
    "effDate": "2026-06-01",
    "status": "Approved",
    "price": 34.00,
    "description": "Covers data flow, edit check strategy, database lock criteria, and query management procedures for your trial's data management team.",
    "includes": ["Editable .docx plan", "Database lock checklist", "Query management workflow section"]
  },
  {
    "id": "CRS-PLN-009",
    "name": "Risk-Based Quality Management (RBQM) Plan",
    "category": "Plan",
    "format": "Word",
    "rev": "1.0",
    "effDate": "2026-06-15",
    "status": "Approved",
    "price": 39.00,
    "description": "Defines critical-to-quality factors, risk indicators, and mitigation procedures in line with ICH E6(R2) risk-based approaches to trial oversight.",
    "includes": ["Editable .docx plan", "Critical-to-quality factor worksheet", "Risk indicator dashboard outline"]
  }
];

const STICKERS = [
  {
    "id": "STK-001",
    "name": "\"I Survived My First Monitoring Visit\" Pack",
    "category": "Graphic",
    "format": "Graphic Pack",
    "rev": "1.0",
    "effDate": "2026-06-01",
    "status": "Approved",
    "price": 3.99,
    "emoji": "🎉",
    "description": "6 digital graphics for the CRA who made it through another monitoring visit unscathed. Sized for Slack, Zoom, and iMessage.",
    "includes": ["6 PNG graphics (transparent background)", "Slack emoji-ready sizing", "Print-ready versions included"]
  },
  {
    "id": "STK-002",
    "name": "\"Powered by Coffee & ICH-GCP\" Pack",
    "category": "Graphic",
    "format": "Graphic Pack",
    "rev": "1.0",
    "effDate": "2026-06-01",
    "status": "Approved",
    "price": 3.99,
    "emoji": "☕",
    "description": "6 graphics for anyone who's memorized more of the ICH-GCP guideline than they'd like to admit.",
    "includes": ["6 PNG graphics (transparent background)", "Slack emoji-ready sizing", "Print-ready versions included"]
  },
  {
    "id": "STK-003",
    "name": "\"Query Resolved... Eventually\" Pack",
    "category": "Graphic",
    "format": "Graphic Pack",
    "rev": "1.0",
    "effDate": "2026-06-01",
    "status": "Approved",
    "price": 3.99,
    "emoji": "✅",
    "description": "6 graphics celebrating the small, hard-won victories of clinical data management.",
    "includes": ["6 PNG graphics (transparent background)", "Slack emoji-ready sizing", "Print-ready versions included"]
  },
  {
    "id": "STK-BND",
    "name": "All Graphic Packs Bundle",
    "category": "Graphic",
    "format": "Graphic Pack",
    "rev": "1.0",
    "effDate": "2026-06-01",
    "status": "Approved",
    "price": 9.99,
    "emoji": "🎁",
    "description": "All current graphic packs in one download, plus every new pack we add for the rest of the year.",
    "includes": ["18+ PNG graphics across all packs", "Future packs added automatically", "Print-ready versions included"]
  }
];
