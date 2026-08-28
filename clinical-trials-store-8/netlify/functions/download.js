const { getStore } = require('@netlify/blobs');
const { getProduct } = require('./_shared/catalog');

const CONTENT_TYPES = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  pdf: 'application/pdf',
  zip: 'application/zip',
};

exports.handler = async function (event) {
  const token = event.queryStringParameters && event.queryStringParameters.token;
  if (!token) {
    return { statusCode: 400, body: 'Missing token' };
  }

  const tokenStore = getStore('download-tokens');
  const tokenData = await tokenStore.get(token, { type: 'json' });

  if (!tokenData) {
    return { statusCode: 403, body: 'This download link is invalid or has already been used up.' };
  }

  if (Date.now() > tokenData.expiresAt) {
    return { statusCode: 403, body: 'This download link has expired. Contact support with your receipt to get a new one.' };
  }

  const product = getProduct(tokenData.productId);
  if (!product) {
    return { statusCode: 404, body: 'Product not found.' };
  }

  const fileStore = getStore('product-files');
  const fileBuffer = await fileStore.get(tokenData.productId, { type: 'arrayBuffer' });

  // Placeholder mode: no real file uploaded yet for this product.
  if (!fileBuffer) {
    const placeholderText =
      `This is a placeholder for ${product.name}.\n\n` +
      `The real document has not been uploaded yet. Once you upload the actual file ` +
      `(see README.md "Uploading real product files"), this link will serve it instead.`;
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/plain',
        'Content-Disposition': `attachment; filename="${tokenData.productId}-PLACEHOLDER.txt"`,
      },
      body: placeholderText,
    };
  }

  const contentType = CONTENT_TYPES[product.ext] || 'application/octet-stream';

  return {
    statusCode: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${tokenData.productId}.${product.ext}"`,
    },
    body: Buffer.from(fileBuffer).toString('base64'),
    isBase64Encoded: true,
  };
};
