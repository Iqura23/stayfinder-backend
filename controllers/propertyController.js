const asyncHandler = require('express-async-handler');
const Property = require('../models/Property');
const cloudinary = require('../config/cloudinary');

// @desc    Get all properties (with search/filter)
// @route   GET /api/properties
// @access  Public
const getProperties = asyncHandler(async (req, res) => {
  const { city, minPrice, maxPrice, guests, propertyType, search } = req.query;

  const query = {};

  if (city) query['location.city'] = { $regex: city, $options: 'i' };
  if (propertyType) query.propertyType = propertyType;
  if (guests) query.maxGuests = { $gte: Number(guests) };
  if (minPrice || maxPrice) {
    query.pricePerNight = {};
    if (minPrice) query.pricePerNight.$gte = Number(minPrice);
    if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
  }
  if (search) query.$text = { $search: search };

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const properties = await Property.find(query)
    .populate('host', 'name email avatar')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  const total = await Property.countDocuments(query);

  res.status(200).json({
    success: true,
    count: properties.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    properties,
  });
});

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
const getProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id).populate(
    'host',
    'name email avatar phone'
  );

  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  res.status(200).json({ success: true, property });
});

// @desc    Create a property
// @route   POST /api/properties
// @access  Private (host)
const createProperty = asyncHandler(async (req, res) => {
  req.body.host = req.user._id;

  const property = await Property.create(req.body);

  res.status(201).json({ success: true, property });
});

// @desc    Update a property
// @route   PUT /api/properties/:id
// @access  Private (host - owner only)
const updateProperty = asyncHandler(async (req, res) => {
  let property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  if (property.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this property');
  }

  property = await Property.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, property });
});

// @desc    Delete a property
// @route   DELETE /api/properties/:id
// @access  Private (host - owner only)
const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  if (property.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this property');
  }

  // Remove images from Cloudinary
  for (const img of property.images) {
    if (img.public_id) {
      await cloudinary.uploader.destroy(img.public_id);
    }
  }

  await property.deleteOne();

  res.status(200).json({ success: true, message: 'Property deleted' });
});

// @desc    Upload property images
// @route   POST /api/properties/:id/images
// @access  Private (host - owner only)
const uploadPropertyImages = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  if (property.host.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this property');
  }

  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('Please upload at least one image');
  }

  const uploadedImages = [];

  for (const file of req.files) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'stayfinder/properties',
    });
    uploadedImages.push({ url: result.secure_url, public_id: result.public_id });
  }

  property.images.push(...uploadedImages);
  await property.save();

  res.status(200).json({ success: true, images: property.images });
});

module.exports = {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  uploadPropertyImages,
};
