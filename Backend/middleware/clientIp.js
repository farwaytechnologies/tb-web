const { isIP } = require('node:net');
const { ipKeyGenerator } = require('express-rate-limit');

// Render public web ingress goes through Cloudflare. Do not trust a caller's
// X-Forwarded-For chain or assume a fixed number of intermediate proxies.
function clientIp(req) {
  const host = process.env.RENDER_EXTERNAL_HOSTNAME;
  const edgeIp = req.headers['cf-connecting-ip'];
  const publicIngress = process.env.RENDER === 'true' && host && req.hostname === host &&
    req.headers['cf-ray'] && isIP(edgeIp);
  const ip = publicIngress ? edgeIp : req.socket.remoteAddress;
  return ip?.replace(/^::ffff:(?=\d+\.)/i, '') || 'unknown';
}

// Preserve express-rate-limit's IPv6 subnet grouping.
function clientKey(req) {
  return ipKeyGenerator(clientIp(req));
}

module.exports = { clientIp, clientKey };
