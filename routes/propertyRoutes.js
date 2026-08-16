const express = require('express');
const {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  uploadPropertyImages,
} = require('../controllers/propertyController');
const {
  getPropertyReviews,
  createReview,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router
  .route('/')
  .get(getProperties)
  .post(protect, authorize('host', 'admin'), createProperty);

router
  .route('/:id')
  .get(getProperty)
  .put(protect, authorize('host', 'admin'), updateProperty)
  .delete(protect, authorize('host', 'admin'), deleteProperty);

router.post(
  '/:id/images',
  protect,
  authorize('host', 'admin'),
  upload.array('images', 10),
  uploadPropertyImages
);

// Nested review routes
router
  .route('/:propertyId/reviews')
  .get(getPropertyReviews)
  .post(protect, createReview);

module.exports = router;
