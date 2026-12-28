const { user, admin, owner } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

router.get('/', user, notificationController.getAllNotifications);
router.get('/stats', admin, notificationController.getReadStats);
router.post('/', admin, notificationController.createNotification);
router.delete('/:id', admin, notificationController.deleteNotification);
router.put('/mark-read', owner('userId', 'body'), notificationController.markAllAsRead);
router.patch('/:id/read', owner('userId', 'body'), notificationController.markOneAsRead);

module.exports = router;
