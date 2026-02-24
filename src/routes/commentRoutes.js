const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { modifyReply, removeReply } = require('../controllers/commentController');

router.patch('/:id', authenticate, modifyReply);
router.delete('/:id', authenticate, removeReply);

module.exports = router;
