import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  productId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Product', 
    required: true 
  },
  variantId: { 
    type: String, 
    required: true 
  },
  quantity: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 100,
    default: 1 
  },
  priceAtAdd: { 
    type: Number, 
    required: true 
  },
  addedAt: { 
    type: Date, 
    default: Date.now 
  },
  productSnapshot: {
    name: String,
    brand: String,
    image: String,
    packSize: String,
    sku: String,
    mrp: Number,
    gstPercent: Number
  }
});

const cartSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    unique: true 
  },
  items: [cartItemSchema],
  couponCode: String,
  appliedCoupon: {
    code: String,
    discountValue: Number,
    type: String, // 'percent' or 'flat'
    maxDiscount: Number,
    description: String
  },
  summary: {
    subtotal: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 }
  },
  lastUpdated: { 
    type: Date, 
    default: Date.now 
  }
}, { 
  timestamps: true 
});

// Index for faster queries
cartSchema.index({ userId: 1 }, { unique: true });
cartSchema.index({ 'lastUpdated': 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 }); // 30 days TTL

// Virtual for item count
cartSchema.virtual('itemCount').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Virtual for total items (unique products)
cartSchema.virtual('totalItems').get(function() {
  return this.items.length;
});

// Method to calculate totals
cartSchema.methods.calculateTotals = function() {
  let subtotal = 0;
  let taxTotal = 0;

  this.items.forEach(item => {
    const itemTotal = item.priceAtAdd * item.quantity;
    subtotal += itemTotal;
    
    // Calculate tax based on GST percentage
    const itemTax = itemTotal * ((item.productSnapshot?.gstPercent || 0) / 100);
    taxTotal += itemTax;
  });

  // Calculate shipping (free above 299)
  const shipping = subtotal >= 299 ? 0 : 40;

  // Apply coupon discount
  let discount = 0;
  if (this.appliedCoupon) {
    if (this.appliedCoupon.type === 'percent') {
      discount = subtotal * (this.appliedCoupon.discountValue / 100);
      if (this.appliedCoupon.maxDiscount) {
        discount = Math.min(discount, this.appliedCoupon.maxDiscount);
      }
    } else {
      discount = Math.min(this.appliedCoupon.discountValue, subtotal);
    }
  }

  this.summary = {
    subtotal: Math.round(subtotal * 100) / 100,
    shipping: Math.round(shipping * 100) / 100,
    tax: Math.round(taxTotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    grandTotal: Math.round((subtotal + shipping + taxTotal - discount) * 100) / 100
  };

  this.lastUpdated = new Date();
};

// Method to add item to cart
cartSchema.methods.addItem = function(productId, variantId, quantity, productSnapshot, price) {
  const existingItemIndex = this.items.findIndex(
    item => item.productId.toString() === productId.toString() && item.variantId === variantId
  );

  if (existingItemIndex > -1) {
    // Update existing item
    this.items[existingItemIndex].quantity += quantity;
    this.items[existingItemIndex].priceAtAdd = price; // Update price if changed
    this.items[existingItemIndex].productSnapshot = productSnapshot;
  } else {
    // Add new item
    this.items.push({
      productId,
      variantId,
      quantity,
      priceAtAdd: price,
      productSnapshot
    });
  }

  this.calculateTotals();
};

// Method to update item quantity
cartSchema.methods.updateItemQuantity = function(productId, variantId, quantity) {
  const itemIndex = this.items.findIndex(
    item => item.productId.toString() === productId.toString() && item.variantId === variantId
  );

  if (itemIndex > -1) {
    this.items[itemIndex].quantity = quantity;
    this.calculateTotals();
    return true;
  }
  return false;
};

// Method to remove item from cart
cartSchema.methods.removeItem = function(productId, variantId) {
  const initialLength = this.items.length;
  this.items = this.items.filter(
    item => !(item.productId.toString() === productId.toString() && item.variantId === variantId)
  );
  
  if (this.items.length !== initialLength) {
    this.calculateTotals();
    return true;
  }
  return false;
};

// Method to clear cart
cartSchema.methods.clearCart = function() {
  this.items = [];
  this.couponCode = undefined;
  this.appliedCoupon = undefined;
  this.calculateTotals();
};

// Method to apply coupon
cartSchema.methods.applyCoupon = function(coupon) {
  this.appliedCoupon = {
    code: coupon.code,
    discountValue: coupon.value,
    type: coupon.type,
    maxDiscount: coupon.maxDiscount,
    description: coupon.description
  };
  this.couponCode = coupon.code;
  this.calculateTotals();
};

// Method to remove coupon
cartSchema.methods.removeCoupon = function() {
  this.appliedCoupon = undefined;
  this.couponCode = undefined;
  this.calculateTotals();
};

// Static method to find cart by user ID
cartSchema.statics.findByUserId = function(userId) {
  return this.findOne({ userId }).populate('items.productId');
};

// Pre-save middleware to calculate totals
cartSchema.pre('save', function(next) {
  if (this.isModified('items') || this.isModified('appliedCoupon')) {
    this.calculateTotals();
  }
  next();
});

export default mongoose.model('Cart', cartSchema);

