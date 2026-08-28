// The Clinical Research Shop — catalog rendering + checkout flow
// PRODUCTS and STICKERS come from js/products-data.js (loaded before this file)

const grid = document.getElementById('product-grid');
const stickerGrid = document.getElementById('sticker-grid');
const filterButtons = document.querySelectorAll('.filter-btn');

const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const modalIncludes = document.getElementById('modal-includes');
const modalPrice = document.getElementById('modal-price');
const modalMeta = document.getElementById('modal-meta');
const modalStamp = document.getElementById('modal-stamp');
const buyBtn = document.getElementById('buy-btn');
const checkoutStatus = document.getElementById('checkout-status');
const closeBtn = document.getElementById('modal-close');

let activeProduct = null;

function formatPrice(n) {
  return '$' + n.toFixed(2);
}

function renderCard(product) {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <div class="card-body">
      <div class="card-tags">
        <span class="tag">${product.category}</span>
        <span class="tag">${product.format}</span>
      </div>
      <h3>${product.name}</h3>
      <p class="desc">${product.description}</p>
      <div class="card-footer">
        <div class="price">${formatPrice(product.price)}</div>
        <button class="btn-small" data-id="${product.id}">View</button>
      </div>
    </div>
  `;
  card.querySelector('.btn-small').addEventListener('click', () => openModal(product));
  card.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') openModal(product);
  });
  return card;
}

function renderStickerCard(sticker) {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <div class="sticker-preview">${sticker.emoji}</div>
    <div class="card-body">
      <div class="card-tags">
        <span class="tag">${sticker.format}</span>
      </div>
      <h3>${sticker.name}</h3>
      <p class="desc">${sticker.description}</p>
      <div class="card-footer">
        <div>
          <div class="price">${formatPrice(sticker.price)}</div>
        </div>
        <button class="btn-small" data-id="${sticker.id}">View</button>
      </div>
    </div>
  `;
  card.querySelector('.btn-small').addEventListener('click', () => openModal(sticker));
  card.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') openModal(sticker);
  });
  return card;
}

function renderGrid(filter) {
  grid.innerHTML = '';
  const items = filter === 'All' ? PRODUCTS : PRODUCTS.filter(p => p.category === filter);
  items.forEach(p => grid.appendChild(renderCard(p)));
}

function renderStickerGrid() {
  if (!stickerGrid) return;
  stickerGrid.innerHTML = '';
  STICKERS.forEach(s => stickerGrid.appendChild(renderStickerCard(s)));
}

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderGrid(btn.dataset.filter);
  });
});

function openModal(product) {
  activeProduct = product;
  modalTitle.textContent = product.name;
  modalDesc.textContent = product.description;
  modalIncludes.innerHTML = product.includes.map(i => `<li>${i}</li>`).join('');
  modalPrice.textContent = formatPrice(product.price);
  const isGraphic = product.category === 'Graphic';
  modalStamp.style.display = isGraphic ? 'none' : 'block';
  modalMeta.style.gridTemplateColumns = isGraphic ? '1fr' : 'repeat(2, 1fr)';
  modalMeta.innerHTML = isGraphic
    ? `<div><span>Format</span>${product.format}</div>`
    : `
    <div><span>Effective date</span>${product.effDate}</div>
    <div><span>Format</span>${product.format}</div>
  `;
  checkoutStatus.textContent = '';
  checkoutStatus.className = 'checkout-status';
  buyBtn.disabled = false;
  buyBtn.textContent = 'Buy & download';
  modalBackdrop.classList.add('open');
}

function closeModal() {
  modalBackdrop.classList.remove('open');
  activeProduct = null;
}

closeBtn.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) closeModal();
});

buyBtn.addEventListener('click', async () => {
  if (!activeProduct) return;
  buyBtn.disabled = true;
  buyBtn.textContent = 'Redirecting to checkout…';
  checkoutStatus.textContent = '';
  checkoutStatus.className = 'checkout-status';

  try {
    const res = await fetch('/.netlify/functions/create-checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: activeProduct.id })
    });

    if (!res.ok) throw new Error('Checkout could not be created.');

    const data = await res.json();
    if (data.url) {
      window.location.href = data.url; // redirect to Stripe Checkout
    } else {
      throw new Error('No checkout URL returned.');
    }
  } catch (err) {
    checkoutStatus.textContent = 'Something went wrong starting checkout. Please try again.';
    checkoutStatus.className = 'checkout-status error';
    buyBtn.disabled = false;
    buyBtn.textContent = 'Buy & download';
  }
});

// Quick nav shortcuts scroll + filter
document.getElementById('nav-plans').addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelector('[data-filter="Plan"]').click();
  document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
});
document.getElementById('nav-trackers').addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelector('[data-filter="Tracker"]').click();
  document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
});

renderGrid('All');
renderStickerGrid();

// If redirected back from Stripe with a session_id, show a success/download page
const params = new URLSearchParams(window.location.search);
if (params.get('session_id')) {
  showPostCheckout(params.get('session_id'));
}

async function showPostCheckout(sessionId) {
  const banner = document.createElement('div');
  banner.className = 'wrap';
  banner.style.padding = '16px 24px';
  banner.innerHTML = `<div style="background:#E7F1EC;border:1px solid #2B6E4F;padding:16px;border-radius:4px;font-size:14px;">Verifying your payment…</div>`;
  document.querySelector('.hero').after(banner);

  try {
    const res = await fetch(`/.netlify/functions/verify-download?session_id=${encodeURIComponent(sessionId)}`);
    const data = await res.json();
    if (data.downloadUrl) {
      banner.innerHTML = `<div style="background:#E7F1EC;border:1px solid #2B6E4F;padding:16px;border-radius:4px;font-size:14px;">
        Payment confirmed. <a href="${data.downloadUrl}" style="font-weight:600;color:#2B6E4F;">Download your file</a> (link is valid for 30 days — re-download anytime in that window from this same link).
      </div>`;
    } else {
      banner.innerHTML = `<div style="background:#FBEAE8;border:1px solid #B4443A;padding:16px;border-radius:4px;font-size:14px;">
        We couldn't verify that payment. Contact support with your receipt for a manual resend.
      </div>`;
    }
  } catch (err) {
    banner.innerHTML = `<div style="background:#FBEAE8;border:1px solid #B4443A;padding:16px;border-radius:4px;font-size:14px;">
      We couldn't verify that payment. Contact support with your receipt for a manual resend.
    </div>`;
  }
}
