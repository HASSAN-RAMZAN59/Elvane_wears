import crypto from 'crypto';
import dns from 'dns';

dns.setDefaultResultOrder('ipv4first');

const GRAPH_API_VERSION = 'v21.0';

function sha256(value) {
  if (!value || typeof value !== 'string') return undefined;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return undefined;
  return crypto.createHash('sha256').update(trimmed).digest('hex');
}

function normalizePhone(phone) {
  if (!phone) return undefined;
  let digits = String(phone).replace(/\D/g, '');
  if (!digits) return undefined;
  // Normalize Pakistani local mobile format (03XXXXXXXXX -> 923XXXXXXXXX)
  if (digits.startsWith('0') && digits.length === 11) {
    digits = '92' + digits.slice(1);
  }
  return sha256(digits);
}

function extractClientIp(req) {
  if (!req) return undefined;
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers?.['x-real-ip'] || req.ip || req.socket?.remoteAddress || undefined;
}

function splitName(fullName) {
  if (!fullName || typeof fullName !== 'string') return {};
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return {};
  const fn = parts[0];
  const ln = parts.length > 1 ? parts.slice(1).join(' ') : undefined;
  return { fn, ln };
}

function buildUserData(req, userData = {}) {
  const { fn, ln } = splitName(userData.fullName);
  const ip = extractClientIp(req);
  const userAgent = req?.headers?.['user-agent'];
  const fbp = userData.fbp || req?.cookies?._fbp;
  const fbc = userData.fbc || req?.cookies?._fbc;

  const result = {};
  const emHash = sha256(userData.email);
  const phHash = normalizePhone(userData.phone);
  const fnHash = sha256(userData.firstName || fn);
  const lnHash = sha256(userData.lastName || ln);
  const ctHash = sha256(userData.city?.replace(/[^a-zA-Z0-9]/g, ''));
  const stHash = sha256(userData.state?.replace(/[^a-zA-Z0-9]/g, ''));
  const zpHash = sha256(userData.zip);
  const countryHash = sha256(userData.country || 'pk');
  const extHash = userData.externalId ? sha256(String(userData.externalId)) : undefined;

  if (emHash) result.em = [emHash];
  if (phHash) result.ph = [phHash];
  if (fnHash) result.fn = [fnHash];
  if (lnHash) result.ln = [lnHash];
  if (ctHash) result.ct = [ctHash];
  if (stHash) result.st = [stHash];
  if (zpHash) result.zp = [zpHash];
  if (countryHash) result.country = [countryHash];
  if (extHash) result.external_id = [extHash];
  if (ip) result.client_ip_address = ip;
  if (userAgent) result.client_user_agent = userAgent;
  if (fbp) result.fbp = String(fbp);
  if (fbc) result.fbc = String(fbc);

  return result;
}

/**
 * Sends a server-side event to Meta Conversions API (CAPI) with event_id deduplication.
 * Never throws or exposes the access token.
 */
export async function sendMetaCapiEvent({
  eventName,
  eventId,
  eventSourceUrl,
  req,
  userData = {},
  customData = {},
  testEventCode,
}) {
  const pixelId = process.env.META_PIXEL_ID;
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN;

  if (!pixelId || !accessToken) {
    return { ok: false, skipped: true, reason: 'META_PIXEL_ID or META_CAPI_ACCESS_TOKEN not configured' };
  }

  if (!eventName || !eventId) {
    return { ok: false, skipped: true, reason: 'Missing eventName or eventId' };
  }

  const eventPayload = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: String(eventId),
    action_source: 'website',
    event_source_url: eventSourceUrl || 'https://elvanewears.com/',
    user_data: buildUserData(req, userData),
  };

  if (customData && Object.keys(customData).length > 0) {
    eventPayload.custom_data = customData;
  }

  const requestBody = {
    data: [eventPayload],
    access_token: accessToken,
  };

  if (testEventCode || process.env.META_TEST_EVENT_CODE) {
    requestBody.test_event_code = testEventCode || process.env.META_TEST_EVENT_CODE;
  }

  try {
    const response = await fetch(`https://graph.facebook.com/${GRAPH_API_VERSION}/${pixelId}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json();
    if (!response.ok) {
      console.warn(`⚠️ [Meta CAPI] ${eventName} error:`, data?.error?.message || response.statusText);
      return { ok: false, status: response.status, error: data?.error?.message || 'Meta Graph API error' };
    }

    return {
      ok: true,
      eventsReceived: data.events_received || 0,
      fbtraceId: data.fbtrace_id,
    };
  } catch (err) {
    console.warn(`⚠️ [Meta CAPI] ${eventName} request failed:`, err.message);
    return { ok: false, error: err.message };
  }
}
