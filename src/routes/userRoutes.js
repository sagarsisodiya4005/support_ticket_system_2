const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { registerMember, fetchAllMembers } = require('../controllers/userController');

router.post('/', authenticate, authorize('MANAGER'), registerMember);
router.get('/', authenticate, authorize('MANAGER'), fetchAllMembers);

module.exports = router;
