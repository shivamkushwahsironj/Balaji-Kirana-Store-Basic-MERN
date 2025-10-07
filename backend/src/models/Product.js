// import mongoose from 'mongoose';

// // models/Product.js mein variantSchema update karo
// const variantSchema = new mongoose.Schema({
//   variantId: { 
//     type: String, 
//     required: true 
//   },
//   sku: { 
//     type: String, 
//     required: true
//   },
//   price: { 
//     type: Number, 
//     required: true, 
//     min: 0 
//   },
//   mrp: {  // ✅ YEH ADD KARO - baseMrp ki jagah
//     type: Number, 
//     required: true, 
//     min: 0
//   },
//   basePrice: { // ✅ YEH ADD KARO
//     type: Number,
//     required: true,
//     min: 0
//   },
//   gstPercent: { 
//     type: Number, 
//     default: 0, 
//     min: 0, 
//     max: 100 
//   },
//   inventory: { 
//     type: Number, 
//     default: 0, 
//     min: 0 
//   },
//   images: [{
//     url: String,
//     alt: String,
//     isPrimary: { type: Boolean, default: false }
//   }],
//   isActive: { type: Boolean, default: true }
// }, { timestamps: true });

// const reviewSchema = new mongoose.Schema({
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   rating: { type: Number, required: true, min: 1, max: 5 },
//   title: String,
//   comment: String,
//   images: [String],
//   verifiedPurchase: { type: Boolean, default: false },
//   helpful: { type: Number, default: 0 },
//   notHelpful: { type: Number, default: 0 },
//   status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
// }, { timestamps: true });

// const productSchema = new mongoose.Schema({
//   sku: { 
//     type: String, 
//     required: true, 
//     unique: true,
//     uppercase: true,
//     trim: true
//   },
//   name: { 
//     type: String, 
//     required: true, 
//     trim: true,
//     maxlength: 200 
//   },
//   brand: { 
//     type: String, 
//     required: true, 
//     trim: true 
//   },
//   description: { 
//     type: String, 
//     required: true,
//     maxlength: 2000 
//   },
//   shortDescription: { 
//     type: String, 
//     maxlength: 500 
//   },

//   // Categorization
//   category: { 
//     type: String, 
//     required: true,
//     enum: [
//       'pulses', 'rice', 'spices', 'oils', 'snacks', 'beverages', 
//       'dairy', 'grains', 'flour', 'tea-coffee', 'sweets', 'pickles',
//       'breakfast', 'frozen', 'personal-care', 'cleaning'
//     ] 
//   },
//   subcategory: String,
//   tags: [String],

//   // Product Details
//   attributes: {
//     // Common attributes for kirana products
//     vegetarian: { type: Boolean, default: true },
//     glutenFree: Boolean,
//     organic: Boolean,
//     packageType: { type: String, enum: ['packet', 'bottle', 'jar', 'box', 'pouch'] },
//     shelfLife: String,
//     storage: String,
//     origin: String,
//     manufacturer: String,
//     importer: String,
//     // Food-specific attributes
//     foodType: { type: String, enum: ['veg', 'non-veg', 'egg'] },
//     // Measurement attributes
//     netQuantity: String,
//     grossWeight: Number,
//     // Nutritional information (simplified)
//     nutritionalInfo: {
//       energy: String, // kcal
//       protein: String,
//       carbohydrates: String,
//       sugar: String,
//       fat: String,
//       fiber: String
//     }
//   },

//   // Variants Management
//   variants: [variantSchema],
//   defaultVariant: { type: String, required: true },

//   // Media
//   images: [{
//     url: String,
//     alt: String,
//     isPrimary: { type: Boolean, default: false },
//     order: Number
//   }],
//   videos: [{
//     url: String,
//     thumbnail: String,
//     title: String
//   }],

//   // Pricing and Inventory
//   basePrice: { type: Number, required: true },
//   baseMrp: { type: Number, required: true },
//   costPrice: Number,
//   taxCode: String,
//   hsnCode: String,

//   // Ratings and Reviews
//   ratings: {
//     average: { type: Number, default: 0, min: 0, max: 5 },
//     count: { type: Number, default: 0 },
//     distribution: {
//       1: { type: Number, default: 0 },
//       2: { type: Number, default: 0 },
//       3: { type: Number, default: 0 },
//       4: { type: Number, default: 0 },
//       5: { type: Number, default: 0 }
//     }
//   },
//   reviews: [reviewSchema],

//   // SEO and Display
//   metaTitle: String,
//   metaDescription: String,
//   slug: { type: String, unique: true, sparse: true },
//   featured: { type: Boolean, default: false },
//   trending: { type: Boolean, default: false },
//   displayOrder: { type: Number, default: 0 },

//   // Inventory Management
//   totalStock: { type: Number, default: 0 },
//   lowStockAlert: { type: Boolean, default: false },
//   trackInventory: { type: Boolean, default: true },

//   // Shipping and Handling
//   shipping: {
//     weight: Number,
//     dimensions: {
//       length: Number,
//       width: Number,
//       height: Number
//     },
//     fragile: { type: Boolean, default: false },
//     requiresCooling: { type: Boolean, default: false }
//   },

//   // Status and Timestamps
//   status: { 
//     type: String, 
//     enum: ['draft', 'active', 'inactive', 'discontinued'], 
//     default: 'active' 
//   },
//   approved: { type: Boolean, default: true },
//   approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
//   approvedAt: Date,

//   // Audit Fields
//   createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
//   updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }

// }, { 
//   timestamps: true 
// });

// // Indexes for better performance
// productSchema.index({ category: 1, status: 1 });
// productSchema.index({ brand: 1 });
// productSchema.index({ tags: 1 });
// productSchema.index({ 'ratings.average': -1 });
// productSchema.index({ createdAt: -1 });
// productSchema.index({ featured: 1, status: 1 });
// productSchema.index({ sku: 1 }, { unique: true });
// productSchema.index({ slug: 1 }, { sparse: true });
// productSchema.index({ 'variants.sku': 1 }, { sparse: true });

// // Virtual for discount percentage
// productSchema.virtual('discountPercent').get(function() {
//   const defaultVariant = this.variants.find(v => v.variantId === this.defaultVariant);
//   if (!defaultVariant || defaultVariant.mrp <= defaultVariant.price) return 0;
//   return Math.round(((defaultVariant.mrp - defaultVariant.price) / defaultVariant.mrp) * 100);
// });

// // Virtual for in-stock status
// productSchema.virtual('inStock').get(function() {
//   if (!this.trackInventory) return true;
//   const defaultVariant = this.variants.find(v => v.variantId === this.defaultVariant);
//   return defaultVariant ? defaultVariant.inventory > 0 : false;
// });

// // Virtual for low stock status
// productSchema.virtual('lowStock').get(function() {
//   if (!this.trackInventory) return false;
//   const defaultVariant = this.variants.find(v => v.variantId === this.defaultVariant);
//   return defaultVariant ? defaultVariant.inventory <= defaultVariant.lowStockThreshold : false;
// });

// // Method to update ratings when new review is added
// productSchema.methods.updateRatings = function(newRating) {
//   this.ratings.count += 1;
//   this.ratings.average = ((this.ratings.average * (this.ratings.count - 1)) + newRating) / this.ratings.count;
//   this.ratings.distribution[newRating] = (this.ratings.distribution[newRating] || 0) + 1;
//   return this.save();
// };

// // Method to check inventory
// productSchema.methods.hasSufficientInventory = function(variantId, quantity) {
//   if (!this.trackInventory) return true;
  
//   const variant = this.variants.find(v => v.variantId === variantId);
//   if (!variant) return false;
  
//   return variant.inventory >= quantity;
// };

// // Method to reserve inventory
// productSchema.methods.reserveInventory = function(variantId, quantity) {
//   if (!this.trackInventory) return true;
  
//   const variant = this.variants.find(v => v.variantId === variantId);
//   if (!variant || variant.inventory < quantity) {
//     throw new Error('Insufficient inventory');
//   }
  
//   variant.inventory -= quantity;
//   this.totalStock -= quantity;
  
//   // Check low stock alert
//   this.lowStockAlert = variant.inventory <= variant.lowStockThreshold;
  
//   return this.save();
// };

// // Method to restore inventory
// productSchema.methods.restoreInventory = function(variantId, quantity) {
//   if (!this.trackInventory) return true;
  
//   const variant = this.variants.find(v => v.variantId === variantId);
//   if (variant) {
//     variant.inventory += quantity;
//     this.totalStock += quantity;
//     this.lowStockAlert = variant.inventory <= variant.lowStockThreshold;
//   }
  
//   return this.save();
// };

// // Static method to get products by category
// productSchema.statics.getByCategory = function(category, limit = 20) {
//   return this.find({ 
//     category, 
//     status: 'active',
//     approved: true 
//   })
//   .sort({ 'ratings.average': -1, createdAt: -1 })
//   .limit(limit)
//   .select('name brand variants images ratings category');
// };

// // Static method to get featured products
// productSchema.statics.getFeatured = function(limit = 10) {
//   return this.find({ 
//     featured: true,
//     status: 'active',
//     approved: true 
//   })
//   .sort({ displayOrder: 1, createdAt: -1 })
//   .limit(limit)
//   .select('name brand variants images ratings');
// };

// // Static method to search products
// productSchema.statics.search = function(query, limit = 20) {
//   return this.find({
//     status: 'active',
//     approved: true,
//     $or: [
//       { name: new RegExp(query, 'i') },
//       { brand: new RegExp(query, 'i') },
//       { category: new RegExp(query, 'i') },
//       { tags: new RegExp(query, 'i') },
//       { description: new RegExp(query, 'i') }
//     ]
//   })
//   .sort({ 'ratings.average': -1, createdAt: -1 })
//   .limit(limit)
//   .select('name brand variants images ratings category');
// };

// // Pre-save middleware to generate slug
// productSchema.pre('save', function(next) {
//   if (this.isModified('name') && !this.slug) {
//     this.slug = this.name
//       .toLowerCase()
//       .replace(/[^a-z0-9 -]/g, '')
//       .replace(/\s+/g, '-')
//       .replace(/-+/g, '-')
//       .substring(0, 100);
//   }
  
//   // Update total stock
//   if (this.isModified('variants')) {
//     this.totalStock = this.variants.reduce((total, variant) => total + variant.inventory, 0);
//   }
  
//   next();
// });

// // Pre-save middleware to set default variant
// productSchema.pre('save', function(next) {
//   if (this.variants.length > 0 && !this.defaultVariant) {
//     this.defaultVariant = this.variants[0].variantId;
//   }
//   next();
// });

// export default mongoose.model('Product', productSchema);





















import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  variantId: { 
    type: String, 
    required: true 
  },
  sku: { 
    type: String, 
    required: true
  },
  price: { 
    type: Number, 
    required: true, 
    min: 0 
  },
  mrp: {  // ✅ YEH ADD KARO - baseMrp ki jagah
    type: Number, 
    required: true, 
    min: 0
  },
  basePrice: { // ✅ YEH ADD KARO
    type: Number,
    required: true,
    min: 0
  },
  gstPercent: { 
    type: Number, 
    default: 0, 
    min: 0, 
    max: 100 
  },
  inventory: { 
    type: Number, 
    default: 0, 
    min: 0 
  },
  images: [{
    url: String,
    alt: String,
    isPrimary: { type: Boolean, default: false }
  }],
  isActive: { type: Boolean, default: true }
});
const validCategories = [
  'grains-flours','rice','flour','oils','pulse','dry-fruits','tea-coffee','bakery','essentials', // ✅ YEH ADD KARO
  'grains', 'pulses', 'spices', 'oil', 'dairy', 
  'snacks', 'beverages', 'personal_care', 'cleaners'
];
const productSchema = new mongoose.Schema({
  // Basic Information
  sku: { 
    type: String, 
    required: true,
    trim: true
  },
  name: { 
    type: String, 
    required: true, 
    trim: true
  },
  brand: { 
    type: String, 
    required: true, 
    trim: true 
  },
  description: { 
    type: String, 
    required: true
  },
  shortDescription: { 
    type: String 
  },

  // Categorization
  category: { 
    type: String, 
    required: true
  },
  subcategory: String,
  tags: [String],

  // Product Details
  attributes: {
    packSize: String,
    weightGrams: Number,
    vegetarian: { type: Boolean, default: true },
    shelfLife: String,
    storage: String
  },

  // Variants Management
  variants: [variantSchema],
  defaultVariant: { type: String, required: true },

  // Media
  images: [{
    url: String,
    alt: String,
    isPrimary: { type: Boolean, default: false }
  }],

    category: { 
    type: String, 
    required: true,
    enum: validCategories // ✅ YEH ADD KARO
  },

  // Ratings and Reviews
  ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },

  // Status and Timestamps
  isActive: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  trending: { type: Boolean, default: false }

}, { 
  timestamps: true 
});

// Indexes for better performance
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ ratingAvg: -1 });
productSchema.index({ createdAt: -1 });

// Virtual for discount percentage
productSchema.virtual('discountPercent').get(function() {
  const defaultVariant = this.variants.find(v => v.variantId === this.defaultVariant);
  if (!defaultVariant || defaultVariant.mrp <= defaultVariant.price) return 0;
  return Math.round(((defaultVariant.mrp - defaultVariant.price) / defaultVariant.mrp) * 100);
});

// Virtual for in-stock status
productSchema.virtual('inStock').get(function() {
  const defaultVariant = this.variants.find(v => v.variantId === this.defaultVariant);
  return defaultVariant ? defaultVariant.inventory > 0 : false;
});

export default mongoose.model('Product', productSchema);