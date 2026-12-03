import express from 'express';
import { sendMetaCapiEvent } from '../services/metaCapiService.js';

const router = express.Router();

// Purchase is intentionally excluded here so it can only be triggered server-side after DB order creation
const ALLOWED_EVENTS = new Set(['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout']);

router.post('/event', async (req, res) => {
  try {
    const { eventName, eventId, eventSourceUrl, customData, fbp, fbc } = req.body || {};

    if (!ALLOWED_EVENTS.has(eventName) || !eventId) {
      return res.status(400).json({ ok: false, message: 'Invalid tracking event' });
    }

    const result = await sendMetaCapiEvent({
      eventName,
      eventId: String(eventId),
      eventSourceUrl,
      req,
      userData: { fbp, fbc },
      customData: customData && typeof customData === 'object' ? customData : {},
    });

    return res.status(200).json({
      ok: Boolean(result.ok),
      eventId: String(eventId),
      eventsReceived: result.eventsReceived || 0,
    });
  } catch {
    return res.status(200).json({ ok: false });
  }
});

export default router;
