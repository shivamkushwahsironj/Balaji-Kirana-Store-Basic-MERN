import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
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
    min: 1 
  },
  price: { 
    type: Number, 
    required: true 
  },
  mrp: { 
    type: Number, 
    required: true 
  },
  tax: { 
    type: Number, 
    default: 0 
  },
  gstPercent: { 
    type: Number, 
    default: 0 
  },
  productSnapshot: {
    name: String,
    brand: String,
    image: String,
    packSize: String,
    sku: String,
    category: String
  }
});

const addressSchema = new mongoose.Schema({
  name: { type: String, required: true },
  line1: { type: String, required: true },
  line2: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  phone: { type: String, required: true },
  type: { type: String, enum: ['home', 'work', 'other'], default: 'home' }
});

const paymentSchema = new mongoose.Schema({
  method: { 
    type: String, 
    required: true, 
    enum: ['upi', 'card', 'netbanking', 'cod', 'wallet'] 
  },
  provider: { 
    type: String, 
    default: 'razorpay' 
  },
  providerId: String,
  transactionId: String,
  status: { 
    type: String, 
    enum: ['pending', 'completed', 'failed', 'refunded'], 
    default: 'pending' 
  },
  amount: Number,
  currency: { 
    type: String, 
    default: 'INR' 
  },
  notes: mongoose.Schema.Types.Mixed
});

const timelineSchema = new mongoose.Schema({
  status: { 
    type: String, 
    required: true 
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  },
  note: String,
  updatedBy: String // system, admin, customer
});

const orderSchema = new mongoose.Schema({
  orderNumber: { 
    type: String, 
    unique: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  items: [orderItemSchema],
  
  // Pricing summary
  summary: {
    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    savings: { type: Number, default: 0 } // Total savings from MRP
  },
  
  // Delivery information
  address: addressSchema,
  deliverySlot: {
    date: Date,
    timeSlot: String, // e.g., "10:00-12:00"
    preferred: Boolean
  },
  
  // Payment information
  payment: paymentSchema,
  
  // Order status
  // Order status phases
status: {
  type: String,
  enum: [
    'pending',       // Step 1: Order placed
    'confirmed',     // Step 2: Payment confirmed
    'packed',        // Step 3: Items packed
    'shipped',       // Step 4: Out for delivery
    'delivered'      // Step 5: Order delivered
  ],
  default: 'pending'
},
tracking: {
  estimatedDelivery: { type: Date }, // 8 days from order
  currentStep: { type: Number, default: 1 }, // 1 to 5
  steps: [{
    step: Number,
    status: String,
    title: String,
    description: String,
    completed: Boolean,
    timestamp: Date
  }],
  deliveryPartner: {
    name: String,
    trackingId: String,
    contact: String
  }
},
  
  // Timeline for tracking order progress
  timeline: [timelineSchema],
  
  // Coupon information
  couponCode: String,
  appliedCoupon: {
    code: String,
    discountValue: Number,
    type: String,
    description: String
  },
  
  // Delivery information
  deliveryPartner: {
    name: String,
    trackingId: String,
    contact: String
  },
  
  // Customer notes
  customerNotes: String,
  
  // Admin notes
  adminNotes: String,
  
  // Flags
  isGift: { type: Boolean, default: false },
  giftMessage: String,
  requiresSignature: { type: Boolean, default: false },
  
  // Analytics
  source: { type: String, default: 'web' }, // web, mobile, app
  deviceInfo: String,
  
  // Audit fields
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }

}, { 
  timestamps: true 
});

// Indexes for better performance
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ orderNumber: 1 }, { unique: true });
orderSchema.index({ status: 1 });
orderSchema.index({ 'payment.status': 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'address.pincode': 1 });

// Virtual for order age
orderSchema.virtual('orderAge').get(function() {
  return Date.now() - this.createdAt;
});

// Virtual for isDelayed
orderSchema.virtual('isDelayed').get(function() {
  if (this.status === 'delivered') return false;
  const expectedDelivery = new Date(this.createdAt);
  expectedDelivery.setDate(expectedDelivery.getDate() + 3); // 3 days delivery
  return Date.now() > expectedDelivery;
});

// Method to generate order number
orderSchema.statics.generateOrderNumber = async function() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  const startOfDay = new Date(date.setHours(0, 0, 0, 0));
  const endOfDay = new Date(date.setHours(23, 59, 59, 999));
  
  const dailyOrderCount = await this.countDocuments({
    createdAt: { $gte: startOfDay, $lte: endOfDay }
  });
  
  return `KIR${year}${month}${day}${String(dailyOrderCount + 1).padStart(4, '0')}`;
};

// Method to update status
orderSchema.methods.updateStatus = function(newStatus, note = '', updatedBy = 'system') {
  if (this.status !== newStatus) {
    this.status = newStatus;
    this.timeline.push({
      status: newStatus,
      note,
      updatedBy
    });
  }
};

// Method to calculate savings
orderSchema.methods.calculateSavings = function() {
  this.summary.savings = this.items.reduce((total, item) => {
    return total + ((item.mrp - item.price) * item.quantity);
  }, 0);
};

// Pre-save middleware
orderSchema.pre('save', async function(next) {
  if (this.isNew) {
    // Generate order number
    this.orderNumber = await this.constructor.generateOrderNumber();
    
    // Add initial timeline entry
    this.timeline.push({
      status: 'pending',
      note: 'Order placed successfully',
      updatedBy: 'system'
    });
    
    // Calculate savings
    this.calculateSavings();
  }
  
  // Ensure grand total is calculated
  if (this.isModified('items') || this.isModified('summary')) {
    const calculatedTotal = this.summary.subtotal + this.summary.shipping + this.summary.tax - this.summary.discount;
    if (this.summary.grandTotal !== calculatedTotal) {
      this.summary.grandTotal = calculatedTotal;
    }
  }
  
  next();
});

// Post-save middleware to update user stats
orderSchema.post('save', async function() {
  if (this.status === 'delivered') {
    const User = mongoose.model('User');
    await User.findByIdAndUpdate(this.userId, {
      $inc: { 
        'stats.totalOrders': 1,
        'stats.totalSpent': this.summary.grandTotal
      },
      $set: { 'stats.lastOrderDate': new Date() }
    });
  }
});

export default mongoose.model('Order', orderSchema);


