export const META_PIXEL_ID = '1182832331353926';

let lastPageViewPath = typeof window !== 'undefined' ? window.location.pathname : null;
let lastAddToCartKey = '';
let lastAddToCartTime = 0;
let lastViewContentId = '';
let lastViewContentTime = 0;

function safeFbq(...args) {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq(...args);
  }
}

/**
 * Tracks SPA route navigation PageView without duplicating the initial
 * PageView fired by index.html on first page load.
 */
export function trackPageView(pathname) {
  if (!pathname || pathname === lastPageViewPath) return;
  lastPageViewPath = pathname;
  safeFbq('track', 'PageView');
}

/**
 * Tracks ViewContent on product detail pages with deduplication against
 * React StrictMode double-mounts and re-renders.
 */
export function trackViewContent(product) {
  if (!product?._id) return;

  const now = Date.now();
  if (lastViewContentId === product._id && now - lastViewContentTime < 2000) {
    return;
  }
  lastViewContentId = product._id;
  lastViewContentTime = now;

  safeFbq('track', 'ViewContent', {
    content_ids: [String(product._id)],
    content_name: product.title || '',
    content_type: 'product',
    content_category: product.category || 'Tracksuits',
    value: Number(product.price) || 0,
    currency: 'PKR',
  });
}

/**
 * Tracks AddToCart when a customer adds an item to the cart.
 */
export function trackAddToCart(product, color, size, quantity = 1) {
  if (!product?._id) return;

  const key = `${product._id}-${color || ''}-${size || ''}-${quantity}`;
  const now = Date.now();
  if (lastAddToCartKey === key && now - lastAddToCartTime < 400) {
    return;
  }
  lastAddToCartKey = key;
  lastAddToCartTime = now;

  const unitPrice = Number(product.price) || 0;
  const qty = Number(quantity) || 1;

  safeFbq('track', 'AddToCart', {
    content_ids: [String(product._id)],
    content_name: product.title || '',
    content_type: 'product',
    content_category: product.category || 'Tracksuits',
    contents: [{ id: String(product._id), quantity: qty, item_price: unitPrice }],
    value: unitPrice * qty,
    currency: 'PKR',
  });
}

/**
 * Tracks InitiateCheckout when the checkout page starts with items in cart.
 */
export function trackInitiateCheckout(items = [], subtotal = 0) {
  if (!Array.isArray(items) || items.length === 0) return;

  const contentIds = items.map((item) => String(item.product));
  const contents = items.map((item) => ({
    id: String(item.product),
    quantity: Number(item.quantity) || 1,
    item_price: Number(item.price) || 0,
  }));
  const numItems = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  safeFbq('track', 'InitiateCheckout', {
    content_ids: contentIds,
    contents,
    content_type: 'product',
    num_items: numItems,
    value: Number(subtotal) || 0,
    currency: 'PKR',
  });
}

/**
 * Tracks Purchase strictly after successful order confirmation.
 * Deduplicated per orderNumber in sessionStorage so it never fires twice for the same order.
 */
export function trackPurchase({ orderNumber, orderId, items = [], totalAmount = 0 }) {
  const uniqueOrderRef = String(orderNumber || orderId || '');
  if (!uniqueOrderRef) return;

  try {
    const storageKey = 'elvane_tracked_purchases';
    const tracked = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    if (tracked.includes(uniqueOrderRef)) {
      return;
    }
    tracked.push(uniqueOrderRef);
    sessionStorage.setItem(storageKey, JSON.stringify(tracked.slice(-20)));
  } catch {
    // Continue even if sessionStorage is restricted
  }

  const contentIds = items.map((item) => String(item.product));
  const contents = items.map((item) => ({
    id: String(item.product),
    quantity: Number(item.quantity) || 1,
    item_price: Number(item.price) || 0,
  }));
  const numItems = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  safeFbq('track', 'Purchase', {
    content_ids: contentIds,
    contents,
    content_type: 'product',
    num_items: numItems,
    value: Number(totalAmount) || 0,
    currency: 'PKR',
    order_id: uniqueOrderRef,
  });
}
