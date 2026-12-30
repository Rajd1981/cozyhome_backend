const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { BASE_UPLOADS_DIR, safeSegment } = require('../middleware/upload');

const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map(o => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// GET /api/uploads/:eventName/:imageName
router.get('/:eventName/:imageName', (req, res) => {
  const apiKey = req.headers['x-api-key'];
  const referer = req.headers.referer || '';
  const origin = req.headers.origin || '';

  const hasValidKey = process.env.API_KEY && apiKey === process.env.API_KEY;
  const fromAllowedApp = allowedOrigins.some(
    allowed => origin.startsWith(allowed) || referer.startsWith(allowed)
  );

  if (!hasValidKey && !fromAllowedApp) {
    return res.status(403).json({
      status: 'error',
      message: 'Direct access forbidden. Open inside the app only.'
    });
  }

  const eventName = safeSegment(req.params.eventName, '');
  const imageName = path.basename(req.params.imageName); // Blocks ../ traversal
  const filePath = path.join(BASE_UPLOADS_DIR, eventName, imageName);

  if (!eventName || !fs.existsSync(filePath)) {
    return res.status(404).json({ status: 'error', message: 'Image not found' });
  }

  res.setHeader('Cache-Control', 'private, max-age=86400');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.sendFile(filePath);
});

module.exports = router;