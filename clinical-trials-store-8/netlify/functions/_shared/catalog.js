// Server-side product catalog.
// This is the SOURCE OF TRUTH for pricing — Stripe Checkout is always built
// from these values, never from anything the browser sends. Keep this file
// in sync with js/products-data.js on the frontend (same ids), but this
// file is what actually determines what the customer is charged.

const CATALOG = {
  // ---- Documents ----
  'CRS-PLN-001': { name: 'Vendor Oversight Plan', priceCents: 3400, ext: 'docx' },
  'CRS-PLN-002': { name: 'Clinical Monitoring Plan', priceCents: 3900, ext: 'docx' },
  'CRS-TPL-003': { name: 'Study Team Update PowerPoint Template', priceCents: 1900, ext: 'pptx' },
  'CRS-TRK-004': { name: 'Subject Enrollment & Retention Tracker', priceCents: 2900, ext: 'xlsx' },
  'CRS-TRK-005': { name: 'Protocol Deviation Log', priceCents: 2400, ext: 'xlsx' },
  'CRS-PLN-006': { name: 'Site Initiation Visit (SIV) Plan & Checklist', priceCents: 3400, ext: 'pdf' },
  'CRS-PLN-007': { name: 'TMF Plan', priceCents: 3900, ext: 'docx' },
  'CRS-PLN-008': { name: 'Data Management Plan', priceCents: 3400, ext: 'docx' },
  'CRS-PLN-009': { name: 'Risk-Based Quality Management (RBQM) Plan', priceCents: 3900, ext: 'docx' },

  // ---- Graphics ----
  'STK-001': { name: '"I Survived My First Monitoring Visit" Pack', priceCents: 399, ext: 'zip' },
  'STK-002': { name: '"Powered by Coffee & ICH-GCP" Pack', priceCents: 399, ext: 'zip' },
  'STK-003': { name: '"Query Resolved... Eventually" Pack', priceCents: 399, ext: 'zip' },
  'STK-BND': { name: 'All Graphic Packs Bundle', priceCents: 999, ext: 'zip' },
};

function getProduct(productId) {
  return CATALOG[productId] || null;
}

module.exports = { CATALOG, getProduct };
