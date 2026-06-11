const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const { addOrUpdateRating, getFarmerRatingSummary } = require('../controllers/ratings.controller');

router.post('/', verifyToken, addOrUpdateRating);
router.get('/summary', verifyToken, getFarmerRatingSummary);

module.exports = router;