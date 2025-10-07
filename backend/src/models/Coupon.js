import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: { 
    type: String, 
    required: true, 
    unique: true, 
    uppercase: true,
    trim: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  description: String,
  
  // Coupon type and value
  type: { 
    type: String, 
    required: true, 
    enum: ['percent', 'flat', 'free_shipping'] 
  },
  value: { 
    type: Number, 
    required: true, 
    min: 0 
  },
  maxDiscount: { 
    type: Number 
  }, // For percent coupons
  minOrder: { 
    type: Number, 
    default: 0 
  },
  
  // Validity period
  validFrom: { 
    type: Date, 
    required: true 
  },
  validTo: { 
    type: Date, 
    required: true 
  },
  
  // Usage limits
  usageLimit: { 
    type: Number 
  }, // Total usage limit
  usedCount: { 
    type: Number, 
    default: 0 
  },
  userUsageLimit: { 
    type: Number, 
    default: 1 
  }, // Per user limit
  
  // Applicability
  categories: [String], // Applicable categories
  products: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Product' 
  }],
  brands: [String],
  excludeProducts: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Product' 
  }],
  
  // Customer eligibility
  customerEligibility: {
    newCustomersOnly: { type: Boolean, default: false },
    minOrders: { type: Number, default: 0 }, // Minimum orders required
    minSpent: { type: Number, default: 0 }, // Minimum amount spent
    specificCustomers: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User' 
    }],
    customerGroups: [String] // bronze, silver, gold, platinum
  },
  
  // Stacking and combinations
  allowCombination: { 
    type: Boolean, 
    default: false 
  },
  excludeFromLoyalty: { 
    type: Boolean, 
    default: false 
  },
  
  // Status and visibility
  isActive: { 
    type: Boolean, 
    default: true 
  },
  isPublic: { 
    type: Boolean, 
    default: true 
  }, // Show on website
  featured: { 
    type: Boolean, 
    default: false 
  },
  
  // Campaign information
  campaign: {
    name: String,
    description: String,
    channel: [String] // email, sms, push, banner
  },
  
  // Analytics
  totalDiscountGiven: { 
    type: Number, 
    default: 0 
  },
  totalOrders: { 
    type: Number, 
    default: 0 
  },
  
  // Audit fields
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  updatedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }

}, { 
  timestamps: true 
});

// Indexes for better performance
couponSchema.index({ code: 1 }, { unique: true });
couponSchema.index({ validFrom: 1, validTo: 1 });
couponSchema.index({ isActive: 1, isPublic: 1 });
couponSchema.index({ featured: 1 });
couponSchema.index({ categories: 1 });
couponSchema.index({ 'campaign.channel': 1 });

// Virtual for isExpired
couponSchema.virtual('isExpired').get(function() {
  return new Date() > this.validTo;
});

// Virtual for isActiveNow
couponSchema.virtual('isActiveNow').get(function() {
  const now = new Date();
  return this.isActive && now >= this.validFrom && now <= this.validTo;
});

// Virtual for usagePercentage
couponSchema.virtual('usagePercentage').get(function() {
  return this.usageLimit ? (this.usedCount / this.usageLimit) * 100 : 0;
});

// Virtual for daysRemaining
couponSchema.virtual('daysRemaining').get(function() {
  const diffTime = Math.abs(this.validTo - new Date());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Method to check if coupon can be applied
couponSchema.methods.canBeApplied = function(orderAmount, user = null) {
  // Check basic validity
  if (!this.isActiveNow) {
    return { valid: false, reason: 'Coupon is not active or has expired' };
  }
  
  // Check usage limits
  if (this.usageLimit && this.usedCount >= this.usageLimit) {
    return { valid: false, reason: 'Coupon usage limit reached' };
  }
  
  // Check minimum order amount
  if (orderAmount < this.minOrder) {
    return { 
      valid: false, 
      reason: `Minimum order amount of ₹${this.minOrder} required` 
    };
  }
  
  // Check customer eligibility
  if (user) {
    if (this.customerEligibility.newCustomersOnly && user.stats.totalOrders > 0) {
      return { valid: false, reason: 'Coupon only for new customers' };
    }
    
    if (user.stats.totalOrders < this.customerEligibility.minOrders) {
      return { 
        valid: false, 
        reason: `Minimum ${this.customerEligibility.minOrders} orders required` 
      };
    }
    
    if (user.stats.totalSpent < this.customerEligibility.minSpent) {
      return { 
        valid: false, 
        reason: `Minimum spend of ₹${this.customerEligibility.minSpent} required` 
      };
    }
    
    if (this.customerEligibility.specificCustomers.length > 0) {
      const isEligible = this.customerEligibility.specificCustomers.some(
        customerId => customerId.toString() === user._id.toString()
      );
      if (!isEligible) {
        return { valid: false, reason: 'Coupon not applicable for this customer' };
      }
    }
    
    if (this.customerEligibility.customerGroups.length > 0) {
      const userTier = user.loyalty.tier;
      if (!this.customerEligibility.customerGroups.includes(userTier)) {
        return { valid: false, reason: 'Coupon not available for your loyalty tier' };
      }
    }
  }
  
  return { valid: true };
};

// Method to calculate discount amount
couponSchema.methods.calculateDiscount = function(orderAmount) {
  let discount = 0;
  
  switch (this.type) {
    case 'percent':
      discount = orderAmount * (this.value / 100);
      if (this.maxDiscount) {
        discount = Math.min(discount, this.maxDiscount);
      }
      break;
      
    case 'flat':
      discount = Math.min(this.value, orderAmount);
      break;
      
    case 'free_shipping':
      // Free shipping typically means discount equals shipping cost
      // This would be calculated based on actual shipping cost
      discount = 40; // Standard shipping cost
      break;
  }
  
  return Math.round(discount * 100) / 100;
};

// Method to record usage
couponSchema.methods.recordUsage = function(orderAmount, userId) {
  this.usedCount++;
  this.totalDiscountGiven += this.calculateDiscount(orderAmount);
  this.totalOrders++;
  
  // Record user usage (you might want to maintain a separate collection for this)
  return this.save();
};

// Static method to find valid coupons
couponSchema.statics.findValidCoupons = function() {
  const now = new Date();
  return this.find({
    isActive: true,
    validFrom: { $lte: now },
    validTo: { $gte: now },
    $or: [
      { usageLimit: { $exists: false } },
      { usageLimit: { $gt: 0 } },
      { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
    ]
  });
};

// Pre-save middleware to validate dates
couponSchema.pre('save', function(next) {
  if (this.validFrom >= this.validTo) {
    return next(new Error('Valid From date must be before Valid To date'));
  }
  next();
});

export default mongoose.model('Coupon', couponSchema);

