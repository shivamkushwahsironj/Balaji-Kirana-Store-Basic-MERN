// import mongoose from 'mongoose';
// import bcrypt from 'bcryptjs';

// const addressSchema = new mongoose.Schema({
//   name: { 
//     type: String, 
//     required: true,
//     trim: true  
//   },
//   line1: { 
//     type: String, 
//     required: true,
//     trim: true 
//   },
//   line2: { 
//     type: String, 
//     trim: true 
//   },
//   city: { 
//     type: String, 
//     required: true,
//     trim: true 
//   },
//   state: { 
//     type: String, 
//     required: true,
//     trim: true 
//   },
//   pincode: { 
//     type: String, 
//     required: true,
//     match: [/^\d{6}$/, 'Please enter a valid 6-digit pincode']
//   },
//   lat: { type: Number },
//   lng: { type: Number },
//   isDefault: { 
//     type: Boolean, 
//     default: false 
//   },
//   phone: { 
//     type: String,
//     required: true 
//   },
//   type: {
//     type: String,
//     enum: ['home', 'work', 'other'],
//     default: 'home'
//   }
// }, { 
//   timestamps: true 
// });

// const userSchema = new mongoose.Schema({
//   name: { 
//     type: String, 
//     required: true,
//     trim: true,
//     maxlength: 50
//   },
//   email: { 
//     type: String, 
//     sparse: true,
//     trim: true,
//     lowercase: true,
//     match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
//   },
//   phone: { 
//     type: String, 
//     required: true, 
//     unique: true,
//     match: [/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number']
//   },
//   phoneVerified: { 
//     type: Boolean, 
//     default: false 
//   },
//   dateOfBirth: { type: Date },
//   gender: {
//     type: String,
//     enum: ['male', 'female', 'other', 'prefer_not_to_say'],
//     default: 'prefer_not_to_say'
//   },
//   addresses: [addressSchema],
//   preferences: {
//     notifications: {
//       email: { type: Boolean, default: true },
//       sms: { type: Boolean, default: true },
//       push: { type: Boolean, default: true }
//     },
//     communication: {
//       promotions: { type: Boolean, default: true },
//       updates: { type: Boolean, default: true }
//     },
//     preferredPayment: { 
//       type: String, 
//       enum: ['upi', 'card', 'netbanking', 'cod', 'wallet'],
//       default: 'upi' 
//     },
//     defaultAddress: { type: mongoose.Schema.Types.ObjectId }
//   },
//   wallet: {
//     balance: { type: Number, default: 0, min: 0 },
//     transactions: [{
//       amount: { type: Number, required: true },
//       type: { 
//         type: String, 
//         enum: ['credit', 'debit'],
//         required: true 
//       },
//       description: { type: String, required: true },
//       orderId: { type: mongoose.Schema.Types.ObjectId },
//       createdAt: { type: Date, default: Date.now }
//     }]
//   },
//   loyalty: {
//     points: { type: Number, default: 0, min: 0 },
//     tier: {
//       type: String,
//       enum: ['bronze', 'silver', 'gold', 'platinum'],
//       default: 'bronze'
//     },
//     joinedDate: { type: Date, default: Date.now }
//   },
//   stats: {
//     totalOrders: { type: Number, default: 0 },
//     totalSpent: { type: Number, default: 0 },
//     lastOrderDate: { type: Date }
//   },
//   otp: {
//     code: String,
//     expiresAt: Date,
//     attempts: { type: Number, default: 0 }
//   },
//   isActive: { type: Boolean, default: true },
//   lastLogin: { type: Date }
// }, { 
//   timestamps: true 
// });

// // Indexes for better performance
// userSchema.index({ phone: 1 });
// userSchema.index({ email: 1 }, { sparse: true });
// userSchema.index({ 'otp.expiresAt': 1 }, { expireAfterSeconds: 0 });
// userSchema.index({ 'loyalty.tier': 1 });
// userSchema.index({ 'stats.totalSpent': -1 });

// // Virtual for full name
// userSchema.virtual('fullName').get(function() {
//   return this.name;
// });

// // Method to check if user can receive promotions
// userSchema.methods.canReceivePromotions = function() {
//   return this.preferences.communication.promotions && this.phoneVerified;
// };

// // Method to add loyalty points
// userSchema.methods.addLoyaltyPoints = function(points, reason) {
//   this.loyalty.points += points;
  
//   // Update tier based on points
//   if (this.loyalty.points >= 1000) {
//     this.loyalty.tier = 'platinum';
//   } else if (this.loyalty.points >= 500) {
//     this.loyalty.tier = 'gold';
//   } else if (this.loyalty.points >= 100) {
//     this.loyalty.tier = 'silver';
//   }
  
//   return this.save();
// };

// // Method to add wallet balance
// userSchema.methods.addWalletBalance = function(amount, description, orderId = null) {
//   this.wallet.balance += amount;
//   this.wallet.transactions.push({
//     amount,
//     type: 'credit',
//     description,
//     orderId
//   });
//   return this.save();
// };

// // Method to deduct wallet balance
// userSchema.methods.deductWalletBalance = function(amount, description, orderId = null) {
//   if (this.wallet.balance < amount) {
//     throw new Error('Insufficient wallet balance');
//   }
  
//   this.wallet.balance -= amount;
//   this.wallet.transactions.push({
//     amount,
//     type: 'debit',
//     description,
//     orderId
//   });
//   return this.save();
// };

// // Static method to find by phone
// userSchema.statics.findByPhone = function(phone) {
//   return this.findOne({ phone });
// };

// // Static method to get top customers
// userSchema.statics.getTopCustomers = function(limit = 10) {
//   return this.find({ isActive: true })
//     .sort({ 'stats.totalSpent': -1 })
//     .limit(limit)
//     .select('name phone stats loyalty');
// };

// // Update stats when an order is placed
// userSchema.methods.updateOrderStats = function(orderAmount) {
//   this.stats.totalOrders += 1;
//   this.stats.totalSpent += orderAmount;
//   this.stats.lastOrderDate = new Date();
//   return this.save();
// };

// export default mongoose.model('User', userSchema);


// backend/models/User.js - INTERNATIONAL NUMBERS SUPPORT
import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
  name: { type: String, required: true },
  line1: { type: String, required: true },
  line2: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  phone: { type: String, required: true },
  type: {
    type: String,
    enum: ['home', 'work', 'other'],
    default: 'home'
  },
  isDefault: {
    type: Boolean,
    default: false
  }
});

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: false,
    default: 'Customer'
  },
  email: { 
    type: String, 
    required: false
  },
  phone: { 
    type: String, 
    required: true, 
    unique: true,
    // ✅ FIX: Accept international numbers with +
    match: [/^\+\d{10,15}$/, 'Please enter a valid international phone number with country code']
  },
  phoneVerified: { 
    type: Boolean, 
    default: false 
  },
  otp: {
    type: String,
    required: false
  },
  otpExpiry: {
    type: Date,
    required: false
  },
  addresses: [addressSchema],
  isActive: { 
    type: Boolean, 
    default: true 
  },
  lastLogin: { 
    type: Date 
  }
}, { 
  timestamps: true 
});

userSchema.index({ phone: 1 });
userSchema.index({ otpExpiry: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('User', userSchema);