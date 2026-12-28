const { owner, namedTutor, admin } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const {
  createEnrollment,
  getAllEnrollments,
  getUserEnrollments,
  getTutorEnrollments,
  updateEnrollmentStatus,
  deleteEnrollment,
  completeEnrollment,
  getUserCertificates,
  verifyCertificate
} = require('../controllers/enrollmentController');

// Specific static routes FIRST (before wildcard /:id routes)
router.get('/certificates/:userId', owner(), getUserCertificates);
router.get('/verify/:certId', verifyCertificate);
router.get('/user/:userId', owner(), getUserEnrollments);
router.get('/tutor/:tutorName', namedTutor, getTutorEnrollments);

// POST - Student enrolls
router.post('/', owner('userId', 'body'), createEnrollment);

// GET - Admin views all
router.get('/', admin, getAllEnrollments);

// Wildcard /:id routes LAST
router.put('/:id/status', admin, updateEnrollmentStatus);
router.patch('/:id/complete', namedTutor, completeEnrollment);
router.delete('/:id', admin, deleteEnrollment);

module.exports = router;
