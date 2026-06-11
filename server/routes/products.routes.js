const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const verifyToken = require('../middleware/auth.middleware');
const { addProduct, getProducts, getFarmerProducts, deleteProduct, updateProduct } = require('../controllers/products.controller');

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

const allowedMimeTypes = new Set(['image/jpeg', 'image/pjpeg', 'image/jfif', 'image/png', 'image/webp', 'image/gif']);
const allowedExtensions = new Set(['.jpg', '.jpeg', '.jfif', '.png', '.webp', '.gif']);

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname || '').toLowerCase();
    const isMimeAllowed = allowedMimeTypes.has(file.mimetype);
    const isExtensionAllowed = allowedExtensions.has(extension);

    if (!isMimeAllowed && !isExtensionAllowed) {
      return cb(new Error('Only image files are allowed (JPG, JPEG, JFIF, PNG, WEBP, GIF).'));
    }
    cb(null, true);
  },
});

const uploadProductImage = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Image size must be 5MB or less.' });
    }

    return res.status(400).json({ message: err.message || 'Invalid image upload.' });
  });
};

router.get('/', getProducts);
router.post('/add', verifyToken, uploadProductImage, addProduct);
router.get('/my-products', verifyToken, getFarmerProducts);
router.delete('/:id', verifyToken, deleteProduct);
router.patch('/:id', verifyToken, updateProduct);

module.exports = router;