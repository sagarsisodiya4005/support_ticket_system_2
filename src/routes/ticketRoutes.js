const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const requestCtrl = require('../controllers/ticketController');
const replyCtrl = require('../controllers/commentController');

router.post('/', authenticate, authorize('USER', 'MANAGER'), requestCtrl.openNewRequest);
router.get('/', authenticate, requestCtrl.fetchRequests);
router.patch('/:id/assign', authenticate, authorize('MANAGER', 'SUPPORT'), requestCtrl.delegateRequest);
router.patch('/:id/status', authenticate, authorize('MANAGER', 'SUPPORT'), requestCtrl.changeRequestState);
router.delete('/:id', authenticate, authorize('MANAGER'), requestCtrl.removeRequest);

router.post('/:id/comments', authenticate, replyCtrl.postReply);
router.get('/:id/comments', authenticate, replyCtrl.fetchReplies);

module.exports = router;
