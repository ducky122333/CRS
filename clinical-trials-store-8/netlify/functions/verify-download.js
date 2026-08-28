const Stripe = require('stripe');
const { getStore } = require('@netlify/blobs');
const crypto = require('crypto');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const TOKEN_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

exports.handler = async function (event) {
  const sessionId = event.queryStringParameters && event.queryStringParameters.session_id;
  if (!sessionId) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing session_id' }) };
  }

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId);
  } catch (err) {
    return { statusCode: 404, body: JSON.stringify({ error: 'Session not found' }) };
  }

  if (session.payment_status !== 'paid') {
    return { statusCode: 402, body: JSON.stringify({ error: 'Payment not completed' }) };
  }

  const productId = session.metadata && session.metadata.productId;
  if (!productId) {
    return { statusCode: 400, body: JSON.stringify({ error: 'No product associated with this session' }) };
  }

  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + TOKEN_LIFETIME_MS;

  const tokenStore = getStore('download-tokens');
  await tokenStore.setJSON(token, { productId, expiresAt, sessionId });

  const siteUrl = process.env.URL || process.env.DEPLOY_PRIME_URL || 'http://localhost:8888';

  return {
    statusCode: 200,
    body: JSON.stringify({
      downloadUrl: `${siteUrl}/.netlify/functions/download?token=${token}`,
    }),
  };
};
