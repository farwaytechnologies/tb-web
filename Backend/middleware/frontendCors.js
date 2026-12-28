const cors = require('cors');

module.exports = function frontendCors(frontendUrl) {
  const allowed = new URL(frontendUrl);
  if (!['http:', 'https:'].includes(allowed.protocol)) throw new Error('Invalid FRONTEND_URL');
  const allowFrontend = cors({ origin: allowed.origin });
  // sendBeacon uses credentials mode "include", even without session cookies.
  const allowBeacon = cors({ origin: allowed.origin, credentials: true });
  return (req, res, next) => {
    const origin = req.get('Origin');
    if (origin && origin !== allowed.origin) return res.sendStatus(403);
    if (req.path === '/api/visitors/end-session') return allowBeacon(req, res, next);
    return allowFrontend(req, res, next);
  };
};
