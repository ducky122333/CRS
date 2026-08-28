#!/usr/bin/env node
/**
 * Upload a real product file into Netlify Blobs storage, replacing the
 * placeholder that download.js serves for that product ID.
 *
 * Usage:
 *   NETLIFY_SITE_ID=... NETLIFY_AUTH_TOKEN=... node scripts/upload-file.js CTS-PRT-014 ./real-files/protocol.docx
 *
 * Where to get these:
 *   NETLIFY_SITE_ID    -> Site settings -> General -> Site details -> Site ID
 *   NETLIFY_AUTH_TOKEN -> User settings -> Applications -> Personal access tokens -> New token
 */

const fs = require('fs');
const path = require('path');
const { getStore } = require('@netlify/blobs');

const [productId, filePath] = process.argv.slice(2);

if (!productId || !filePath) {
  console.error('Usage: node scripts/upload-file.js <PRODUCT_ID> <path-to-file>');
  process.exit(1);
}

if (!process.env.NETLIFY_SITE_ID || !process.env.NETLIFY_AUTH_TOKEN) {
  console.error('Set NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN environment variables first.');
  process.exit(1);
}

async function main() {
  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) {
    console.error(`File not found: ${absPath}`);
    process.exit(1);
  }

  const fileBuffer = fs.readFileSync(absPath);

  const store = getStore({
    name: 'product-files',
    siteID: process.env.NETLIFY_SITE_ID,
    token: process.env.NETLIFY_AUTH_TOKEN,
  });

  await store.set(productId, fileBuffer);
  console.log(`Uploaded ${absPath} as product file for ${productId}.`);
}

main().catch((err) => {
  console.error('Upload failed:', err);
  process.exit(1);
});
