const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    images: [
      {
        url: String,
        public_id: String,
      },
    ],
    pricePerNight: {
      type: Number,
      required: [true, 'Please add a price per night'],
    },
    location: {
      address: String,
      city: { type: String, required: true },
      state: String,
      country: { type: String, required: true },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    amenities: [String],
    propertyType: {
      type: String,
      enum: ['apartment', 'house', 'villa', 'cabin', 'studio', 'other'],
      default: 'apartment',
    },
    maxGuests: {
      type: Number,
      default: 1,
    },
    bedrooms: {
      type: Number,
      default: 1,
    },
    bathrooms: {
      type: Number,
      default: 1,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

propertySchema.index({ 'location.city': 'text', title: 'text' });

module.exports = mongoose.model('Property', propertySchema);
