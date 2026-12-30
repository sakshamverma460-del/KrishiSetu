const express = require('express');
const router = express.Router();
const tokenController = require('../controllers/tokenController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/book', authMiddleware, tokenController.bookSlot);
router.get('/my-tokens', authMiddleware, tokenController.getMyTokens);
router.get('/search', tokenController.searchTokens);
router.get('/details/:identifier', tokenController.getTokenDetails);
router.put('/:id/cancel', authMiddleware, tokenController.cancelToken);

module.exports = router;
