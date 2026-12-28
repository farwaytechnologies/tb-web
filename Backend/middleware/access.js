const User = require('../models/user');
const { authenticateUser, authenticateAdmin } = require('./authMiddleware');

const deny = res => res.status(403).json({ message: 'Access denied.' });
const roles = (...allowed) => [authenticateUser, (req, res, next) =>
  allowed.includes(req.user.role) ? next() : deny(res)];

function owner(field = 'userId', source = 'params', requiredRole) {
  return [authenticateUser, (req, res, next) => {
    if (req.user.role === 'admin') return next();
    if (requiredRole && req.user.role !== requiredRole) return deny(res);
    return req[source]?.[field] === String(req.user._id) ? next() : deny(res);
  }];
}

function validAdminCode(code) {
  const expected = process.env.ADMIN_ACCESS_CODE;
  return Boolean(expected?.trim()) && code === expected;
}

function registration(req, res, next) {
  const { role = 'student', adminCode } = req.body || {};
  if (role === 'student' || role === 'tutor') return next();
  if (role === 'admin' && validAdminCode(adminCode)) return next();
  if (role !== 'admin' && role !== 'sales_executive') return deny(res);
  if (!req.headers.authorization) return deny(res);
  return authenticateAdmin(req, res, next);
}

// Legacy courses and blogs store display names, not tutor IDs.
const namedTutor = [...roles('tutor', 'admin'), async (req, res, next) => {
  if (req.user.role === 'admin') return next();
  const name = req.user.name;
  if (!name?.trim() || (req.params.tutorName && req.params.tutorName !== name)) return deny(res);
  try {
    if (await User.countDocuments({ name, role: 'tutor' }) !== 1) return deny(res);
    next();
  } catch (err) { next(err); }
}];

function content(field) {
  const guard = field === 'createdBy' ? roles('admin', 'tutor') : namedTutor;
  return [...guard, (req, res, next) => {
    if (req.user.role === 'tutor') {
      const value = field === 'createdBy' ? req.user._id : req.user.name;
      req.contentScope = { [field]: value };
      if (req.method !== 'DELETE') {
        if (!req.body || Array.isArray(req.body) || typeof req.body !== 'object') return deny(res);
        req.body[field] = value;
      }
    }
    next();
  }];
}

module.exports = {
  admin: authenticateAdmin, user: authenticateUser, roles, owner, registration,
  validAdminCode, namedTutor, content,
};
