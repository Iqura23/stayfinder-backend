const mongoose = require('mongoose');
const Property = require('./Property');

const reviewSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Please add a comment'],
    },
  },
  { timestamps: true }
);

// Prevent a user from reviewing the same property twice
reviewSchema.index({ property: 1, user: 1 }, { unique: true });

// Recalculate property average rating after save/remove
reviewSchema.statics.calcAverageRating = async function (propertyId) {
  const stats = await this.aggregate([
    { $match: { property: propertyId } },
    {
      $group: {
        _id: '$property',
        numReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' },
      },
    },
  ]);

  await Property.findByIdAndUpdate(propertyId, {
    numReviews: stats[0]?.numReviews || 0,
    averageRating: stats[0]?.averageRating || 0,
  });
};

reviewSchema.post('save', function () {
  this.constructor.calcAverageRating(this.property);
});

reviewSchema.post('deleteOne', { document: true, query: false }, function () {
  this.constructor.calcAverageRating(this.property);
});

module.exports = mongoose.model('Review', reviewSchema);
