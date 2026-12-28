const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { AwsClient } = require('aws4fetch');

const prefix = '/uploads/resumes/';
const directory = path.join(__dirname, '../uploads/resumes');
const mode = process.env.RESUME_STORAGE || 'disk';
if (!['disk', 'r2'].includes(mode) || (process.env.RENDER && mode !== 'r2')) {
  throw new Error('Invalid résumé storage: Render requires RESUME_STORAGE=r2');
}

let client;
let base;
if (mode === 'r2') {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required for private downloads');
  const { R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  if (!/^[a-f0-9]{32}$/i.test(R2_ACCOUNT_ID || '') ||
      !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(R2_BUCKET || '') ||
      !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error('Missing or invalid private R2 configuration');
  }
  base = `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/resumes/`;
  client = new AwsClient({
    accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY,
    service: 's3', region: 'auto', retries: 1,
  });
}

function filename(url) {
  const name = url.slice(prefix.length);
  if (!url.startsWith(prefix) || !name || /[/\\:\x00-\x1f]/.test(name) || name === '.' || name === '..') {
    throw new Error('Invalid résumé path');
  }
  return name;
}

async function object(method, name, body) {
  const result = await client.fetch(base + encodeURIComponent(name), {
    method, body, redirect: 'error', signal: AbortSignal.timeout(20000),
  });
  if (result.status === 404 && method === 'GET') return null;
  if (!result.ok) throw new Error(`Private storage ${method} failed (${result.status})`);
  return result;
}

exports.createUrl = file => prefix + randomUUID() + path.extname(file.originalname).toLowerCase();

exports.save = async (url, buffer) => {
  const name = filename(url);
  if (client) await object('PUT', name, buffer);
  else await fs.writeFile(path.join(directory, name), buffer, { flag: 'wx' });
};

exports.remove = async url => {
  const name = filename(url);
  if (client) await object('DELETE', name);
  else await fs.rm(path.join(directory, name), { force: true });
};

exports.download = async (req, res) => {
  const name = filename(prefix + req.params.name);
  res.set('Cache-Control', 'private, no-store');
  res.attachment(name).type('application/octet-stream');
  if (!client) return res.sendFile(name, { root: directory }, err => {
    if (err && !res.headersSent) res.sendStatus(err.status === 404 ? 404 : 500);
  });
  const result = await object('GET', name);
  if (!result) return res.sendStatus(404);
  res.send(Buffer.from(await result.arrayBuffer()));
};
