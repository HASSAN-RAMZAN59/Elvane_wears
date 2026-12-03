export const META_PIXEL_ID = '1182832331353926';

let lastPageViewPath = typeof window !== 'undefined' ? window.location.pathname : null;
let lastAddToCartKey = '';
let lastAddToCartTime = 0;
let lastViewContentId = '';
let lastViewContentTime = 0;
let initialPvSynced = false;

export function generateEventId(prefix = 'ev') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getCookie(name) {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/([$?*|{}()[\]\\/+^])/g, '\\$1') + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : undefined;
}

export function getFbp() {
  return getCookie('_fbp');
}

export function getFbc() {
  const cookieFbc = getCookie('_fbc');
  if (cookieFbc) return cookieFbc;
  if (typeof window !== 'undefined' && window.location?.search) {
    const params = new URLSearchParams(window.location.search);
    const fbclid = params.get('fbclid');
    if (fbclid) {
      return `fb.1.${Date.now()}.${fbclid}`;
    }
  }
  return undefined;
}

function getTrackingEndpoint() {
  try {
    const rawBase = import.meta?.env?.VITE_API_URL;
    return rawBase ? `${rawBase.replace(/\/$/, '')}/api/tracking/event` : '/api/tracking/event';
  } catch {
    return '/api/tracking/event';
  }
}

function sendServerEvent({ eventName, eventId, customData = {} }) {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;

  const payload = JSON.stringify({
    eventName,
    eventId,
    eventSourceUrl: window.location.href,
    fbp: getFbp(),
    fbc: getFbc(),
    customData,
  });

  fetch(getTrackingEndpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    keepalive: true,
    credentials: 'include',
  }).catch(() => {});
}

function safeFbq(...args) {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq(...args);
  }
}

/**
 * Sends the initial PageView event_id (fired in index.html) to Meta CAPI once
 * so the initial page load is deduplicated between Browser Pixel and CAPI.
 */
export function syncInitialPageView() {
  if (initialPvSynced || typeof window === 'undefined') return;
  initialPvSynced = true;
  const initPvId = window.__elvaneInitPvId || generateEventId('pv');
  delete window.__elvaneInitPvId;
  sendServerEvent({ eventName: 'PageView', eventId: initPvId });
}

/**
 * Tracks SPA route navigation PageView without duplicating the initial
 * PageView fired by index.html on first page load.
 */
export function trackPageView(pathname) {
  if (!pathname || pathname === lastPageViewPath) return;
  lastPageViewPath = pathname;
  const eventId = generateEventId('pv');
  safeFbq('track', 'PageView', {}, { eventID: eventId });
  sendServerEvent({ eventName: 'PageView', eventId });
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

  const eventId = generateEventId('vc');
  const customData = {
    content_ids: [String(product._id)],
    content_name: product.title || '',
    content_type: 'product',
    content_category: product.category || 'Tracksuits',
    value: Number(product.price) || 0,
    currency: 'PKR',
  };

  safeFbq('track', 'ViewContent', customData, { eventID: eventId });
  sendServerEvent({ eventName: 'ViewContent', eventId, customData });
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
  const eventId = generateEventId('atc');

  const customData = {
    content_ids: [String(product._id)],
    content_name: product.title || '',
    content_type: 'product',
    content_category: product.category || 'Tracksuits',
    contents: [{ id: String(product._id), quantity: qty, item_price: unitPrice }],
    value: unitPrice * qty,
    currency: 'PKR',
  };

  safeFbq('track', 'AddToCart', customData, { eventID: eventId });
  sendServerEvent({ eventName: 'AddToCart', eventId, customData });
}

/**
 * Tracks InitiateCheckout when the checkout page starts with items in cart.
 */
export function trackInitiateCheckout(items = [], subtotal = 0) {
  if (!Array.isArray(items) || items.length === 0) return;

  const eventId = generateEventId('ic');
  const contentIds = items.map((item) => String(item.product));
  const contents = items.map((item) => ({
    id: String(item.product),
    quantity: Number(item.quantity) || 1,
    item_price: Number(item.price) || 0,
  }));
  const numItems = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  const customData = {
    content_ids: contentIds,
    contents,
    content_type: 'product',
    num_items: numItems,
    value: Number(subtotal) || 0,
    currency: 'PKR',
  };

  safeFbq('track', 'InitiateCheckout', customData, { eventID: eventId });
  sendServerEvent({ eventName: 'InitiateCheckout', eventId, customData });
}

/**
 * Tracks browser-side Purchase strictly after successful order confirmation,
 * using the same eventId sent to Meta CAPI by POST /api/orders for deduplication.
 */
export function trackPurchase({ orderNumber, orderId, eventId, items = [], totalAmount = 0 }) {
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
  const resolvedEventId = String(eventId || `purchase_${uniqueOrderRef}`);

  safeFbq(
    'track',
    'Purchase',
    {
      content_ids: contentIds,
      contents,
      content_type: 'product',
      num_items: numItems,
      value: Number(totalAmount) || 0,
      currency: 'PKR',
      order_id: uniqueOrderRef,
    },
    { eventID: resolvedEventId }
  );
}
