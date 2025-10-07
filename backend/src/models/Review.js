import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  productId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Product', 
    required: true 
  },
  orderId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Order' 
  },
  rating: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 5 
  },
  title: { 
    type: String, 
    maxlength: 100 
  },
  comment: { 
    type: String, 
    maxlength: 1000 
  },
  images: [{
    url: String,
    alt: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  // Helpful votes
  helpful: { 
    type: Number, 
    default: 0 
  },
  notHelpful: { 
    type: Number, 
    default: 0 
  },
  voters: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    helpful: Boolean,
    votedAt: { type: Date, default: Date.now }
  }],
  
  // Verification
  verifiedPurchase: { 
    type: Boolean, 
    default: false 
  },
  purchasedVariant: String,
  
  // Moderation
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'flagged'], 
    default: 'pending' 
  },
  moderatedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  moderatedAt: Date,
  moderationNotes: String,
  
  // Flags
  isFeatured: { type: Boolean, default: false },
  isEdited: { type: Boolean, default: false },
  editHistory: [{
    comment: String,
    editedAt: { type: Date, default: Date.now }
  }],
  
  // Analytics
  viewCount: { type: Number, default: 0 },
  shareCount: { type: Number, default: 0 },
  reportCount: { type: Number, default: 0 },
  
  // Reports
  reports: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: String,
    description: String,
    reportedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'resolved'], default: 'pending' }
  }]

}, { 
  timestamps: true 
});

// Compound index for unique user-product review
reviewSchema.index({ userId: 1, productId: 1 }, { unique: true });

// Indexes for better performance
reviewSchema.index({ productId: 1, status: 1, rating: -1 });
reviewSchema.index({ productId: 1, helpful: -1 });
reviewSchema.index({ userId: 1, createdAt: -1 });
reviewSchema.index({ status: 1, createdAt: -1 });
reviewSchema.index({ verifiedPurchase: 1 });
reviewSchema.index({ isFeatured: 1 });

// Virtual for helpful percentage
reviewSchema.virtual('helpfulPercentage').get(function() {
  const totalVotes = this.helpful + this.notHelpful;
  return totalVotes > 0 ? (this.helpful / totalVotes) * 100 : 0;
});

// Virtual for age of review
reviewSchema.virtual('reviewAge').get(function() {
  const diffTime = Math.abs(new Date() - this.createdAt);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Age in days
});

// Method to mark as helpful
reviewSchema.methods.markHelpful = function(userId) {
  const existingVote = this.voters.find(vote => vote.userId.toString() === userId.toString());
  
  if (existingVote) {
    if (!existingVote.helpful) {
      // Changing from not helpful to helpful
      this.notHelpful--;
      this.helpful++;
      existingVote.helpful = true;
      existingVote.votedAt = new Date();
    }
  } else {
    // New helpful vote
    this.helpful++;
    this.voters.push({
      userId,
      helpful: true,
      votedAt: new Date()
    });
  }
};

// Method to mark as not helpful
reviewSchema.methods.markNotHelpful = function(userId) {
  const existingVote = this.voters.find(vote => vote.userId.toString() === userId.toString());
  
  if (existingVote) {
    if (existingVote.helpful) {
      // Changing from helpful to not helpful
      this.helpful--;
      this.notHelpful++;
      existingVote.helpful = false;
      existingVote.votedAt = new Date();
    }
  } else {
    // New not helpful vote
    this.notHelpful++;
    this.voters.push({
      userId,
      helpful: false,
      votedAt: new Date()
    });
  }
};

// Method to report review
reviewSchema.methods.report = function(userId, reason, description) {
  const existingReport = this.reports.find(report => report.userId.toString() === userId.toString());
  
  if (!existingReport) {
    this.reports.push({
      userId,
      reason,
      description,
      reportedAt: new Date()
    });
    this.reportCount++;
    return true;
  }
  return false;
};

// Static method to get average rating for a product
reviewSchema.statics.getAverageRating = async function(productId) {
  const result = await this.aggregate([
    { 
      $match: { 
        productId: mongoose.Types.ObjectId(productId),
        status: 'approved'
      } 
    },
    {
      $group: {
        _id: '$productId',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
        ratingDistribution: {
          $push: '$rating'
        }
      }
    }
  ]);
  
  if (result.length > 0) {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    result[0].ratingDistribution.forEach(rating => {
      distribution[rating]++;
    });
    
    return {
      averageRating: Math.round(result[0].averageRating * 10) / 10,
      totalReviews: result[0].totalReviews,
      distribution
    };
  }
  
  return {
    averageRating: 0,
    totalReviews: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  };
};

// Pre-save middleware to update product ratings
reviewSchema.post('save', async function() {
  if (this.status === 'approved') {
    const Product = mongoose.model('Product');
    const ratingStats = await this.constructor.getAverageRating(this.productId);
    
    await Product.findByIdAndUpdate(this.productId, {
      'ratings.average': ratingStats.averageRating,
      'ratings.count': ratingStats.totalReviews,
      'ratings.distribution': ratingStats.distribution
    });
  }
});

// Pre-remove middleware to update product ratings
reviewSchema.post('remove', async function() {
  const Product = mongoose.model('Product');
  const ratingStats = await this.constructor.getAverageRating(this.productId);
  
  await Product.findByIdAndUpdate(this.productId, {
    'ratings.average': ratingStats.averageRating,
    'ratings.count': ratingStats.totalReviews,
    'ratings.distribution': ratingStats.distribution
  });
});

export default mongoose.model('Review', reviewSchema);