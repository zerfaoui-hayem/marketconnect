const express = require('express');
const router = express.Router();
const { register, login, forgotPassword, getFarmers } = require('../controllers/auth.controller');
const authController = require('../controllers/auth.controller');
const verifyToken = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/farmers', getFarmers);
router.patch('/profile', verifyToken, authController.updateProfile);

module.exports = router;