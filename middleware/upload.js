const multer = require('multer');
const path = require('path');

function safeSegment(value, fallback = 'general') {
  const cleaned = String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  return cleaned || fallback;
}

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) {
    return cb(null, true);
  }
  cb(new Error('Only JPG, PNG, WEBP, and GIF images are allowed'));
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB max
});

async function uploadToHostinger(file, eventName = 'students') {
  if (!file) return null;

  const remoteUrl = process.env.REMOTE_UPLOAD_URL || 'https://uploads.rdbacademyedu.in/upload.php';
  const uploadSecret = process.env.UPLOAD_SECRET || '';
  const safeEvent = safeSegment(eventName, 'students');

  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const baseName = safeSegment(path.basename(file.originalname || 'image', ext), 'image');
  const cleanFilename = `${baseName}${ext}`;

  const form = new FormData();
  form.append('event_name', safeEvent);
  form.append('image', new Blob([file.buffer], { type: file.mimetype }), cleanFilename);

  const res = await fetch(remoteUrl, {
    method: 'POST',
    headers: {
      'x-upload-key': uploadSecret
    },
    body: form
  });

  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Remote upload returned non-JSON (${res.status}): ${text}`);
  }

  if (!res.ok || data.status !== 'ok') {
    throw new Error(data.message || `Remote upload failed (${res.status})`);
  }

  return data.path; // e.g. "students/1735561234-123456-photo.jpg"
}

module.exports = { upload, uploadToHostinger, safeSegment };