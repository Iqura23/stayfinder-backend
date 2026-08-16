const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Property = require('../models/Property');
const Booking = require('../models/Booking');

// @desc    Get all reviews for a property
// @route   GET /api/properties/:propertyId/reviews
// @access  Public
const getPropertyReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ property: req.params.propertyId })
    .populate('user', 'name avatar')
    .sort('-createdAt');

  res.status(200).json({ success: true, count: reviews.length, reviews });
});

// @desc    Create a review for a property
// @route   POST /api/properties/:propertyId/reviews
// @access  Private (must have completed a booking for this property)
const createReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const propertyId = req.params.propertyId;

  const property = await Property.findById(propertyId);
  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  // Ensure the user has a completed booking for this property
  const hasBooking = await Booking.findOne({
    property: propertyId,
    guest: req.user._id,
    status: 'completed',
  });

  if (!hasBooking) {
    res.status(403);
    throw new Error('You can only review properties you have stayed at');
  }

  const alreadyReviewed = await Review.findOne({
    property: propertyId,
    user: req.user._id,
  });

  if (alreadyReviewed) {
    res.status(400);
    throw new Error('You have already reviewed this property');
  }

  const review = await Review.create({
    property: propertyId,
    user: req.user._id,
    rating,
    comment,
  });

  res.status(201).json({ success: true, review });
});

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private (owner only)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this review');
  }

  await review.deleteOne();

  res.status(200).json({ success: true, message: 'Review deleted' });
});

module.exports = { getPropertyReviews, createReview, deleteReview };
