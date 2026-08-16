const asyncHandler = require('express-async-handler');
const Booking = require('../models/Booking');
const Property = require('../models/Property');

// @desc    Create a booking
// @route   POST /api/bookings
// @access  Private
const createBooking = asyncHandler(async (req, res) => {
  const { propertyId, checkIn, checkOut, guests } = req.body;

  const property = await Property.findById(propertyId);
  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  // Check for overlapping bookings
  const overlapping = await Booking.findOne({
    property: propertyId,
    status: { $in: ['pending', 'confirmed'] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) },
  });

  if (overlapping) {
    res.status(400);
    throw new Error('Property is already booked for these dates');
  }

  const nights =
    (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24);

  if (nights <= 0) {
    res.status(400);
    throw new Error('Invalid check-in/check-out dates');
  }

  const totalPrice = nights * property.pricePerNight;

  const booking = await Booking.create({
    property: propertyId,
    guest: req.user._id,
    checkIn,
    checkOut,
    guests,
    totalPrice,
  });

  res.status(201).json({ success: true, booking });
});

// @desc    Get logged-in user's bookings
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate('property', 'title images location pricePerNight')
    .sort('-createdAt');

  res.status(200).json({ success: true, count: bookings.length, bookings });
});

// @desc    Get bookings for properties owned by logged-in host
// @route   GET /api/bookings/host
// @access  Private (host)
const getHostBookings = asyncHandler(async (req, res) => {
  const hostProperties = await Property.find({ host: req.user._id }).select('_id');
  const propertyIds = hostProperties.map((p) => p._id);

  const bookings = await Booking.find({ property: { $in: propertyIds } })
    .populate('property', 'title location')
    .populate('guest', 'name email')
    .sort('-createdAt');

  res.status(200).json({ success: true, count: bookings.length, bookings });
});

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('property')
    .populate('guest', 'name email');

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const isOwner = booking.guest._id.toString() === req.user._id.toString();
  const isHost = booking.property.host.toString() === req.user._id.toString();

  if (!isOwner && !isHost && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this booking');
  }

  res.status(200).json({ success: true, booking });
});

// @desc    Update booking status (confirm/cancel/complete)
// @route   PUT /api/bookings/:id/status
// @access  Private (host or guest depending on action)
const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id).populate('property');

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const isGuest = booking.guest.toString() === req.user._id.toString();
  const isHost = booking.property.host.toString() === req.user._id.toString();

  if (!isGuest && !isHost && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this booking');
  }

  // Guests can only cancel; hosts can confirm, cancel, or complete
  if (isGuest && !isHost && status !== 'cancelled') {
    res.status(403);
    throw new Error('Guests can only cancel bookings');
  }

  booking.status = status;
  await booking.save();

  res.status(200).json({ success: true, booking });
});

module.exports = {
  createBooking,
  getMyBookings,
  getHostBookings,
  getBooking,
  updateBookingStatus,
};
