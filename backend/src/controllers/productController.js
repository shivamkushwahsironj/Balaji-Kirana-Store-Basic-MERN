import Product from '../models/Product.js';
import mongoose from 'mongoose';

export const getProducts = async (req, res) => {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      inStock,
      sort = 'name',
      page = 1,
      limit = 20
    } = req.query;

    console.log('📦 Fetching products with filters:', { category, search, minPrice, maxPrice, inStock, sort, page, limit });

    // Build filter object
    const filter = { isActive: true };
    
    if (category) {
      filter.category = new RegExp(category, 'i');
    }
    
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { brand: new RegExp(search, 'i') },
        { tags: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    // Price range filter
    if (minPrice || maxPrice) {
      filter['variants.price'] = {};
      if (minPrice) filter['variants.price'].$gte = Number(minPrice);
      if (maxPrice) filter['variants.price'].$lte = Number(maxPrice);
    }

    // Inventory filter
    if (inStock === 'true') {
      filter['variants.inventory'] = { $gt: 0 };
    }

    // Build sort object
    let sortOption = {};
    switch (sort) {
      case 'price':
        sortOption = { 'variants.price': 1 };
        break;
      case 'price_desc':
        sortOption = { 'variants.price': -1 };
        break;
      case 'rating':
        sortOption = { ratingAvg: -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'popular':
        sortOption = { ratingCount: -1 };
        break;
      default:
        sortOption = { name: 1 };
    }

    const skip = (page - 1) * limit;

    // Execute queries in parallel
    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(Number(limit))
        .select('-__v')
        .lean(), // Convert to plain objects for better performance
      Product.countDocuments(filter)
    ]);

    // Get categories for filters
    const categories = await Product.distinct('category', { isActive: true });
    
    // Get price range for filters
    const priceRange = await getPriceRange();

    console.log(`✅ Found ${products.length} products out of ${total}`);

    res.json({
      success: true,
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
        totalProducts: total
      },
      filters: {
        categories: categories.filter(Boolean).sort(),
        priceRange
      }
    });
  } catch (error) {
    console.error('❌ Get products error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch products',
      error: error.message 
    });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    
    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found' 
      });
    }

    if (!product.isActive) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product is not available' 
      });
    }

    // Get related products (same category)
    const relatedProducts = await Product.find({
      category: product.category,
      isActive: true,
      _id: { $ne: product._id }
    })
    .limit(4)
    .select('name brand variants ratingAvg ratingCount images')
    .lean();

    // Calculate review summary
    const reviewSummary = calculateReviewSummary(product.ratingAvg, product.ratingCount);

    res.json({
      success: true,
      product: {
        ...product,
        relatedProducts: relatedProducts.map(p => p._id),
        reviewSummary
      }
    });
  } catch (error) {
    console.error('❌ Get product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch product',
      error: error.message 
    });
  }
};

export const searchProducts = async (req, res) => {
  try {
    const { q: query, limit = 10 } = req.query;

    if (!query || query.length < 2) {
      return res.json({
        success: true,
        products: [],
        message: 'Query too short'
      });
    }

    const products = await Product.find({
      isActive: true,
      $or: [
        { name: new RegExp(query, 'i') },
        { brand: new RegExp(query, 'i') },
        { category: new RegExp(query, 'i') },
        { tags: new RegExp(query, 'i') }
      ]
    })
    .limit(Number(limit))
    .select('name brand variants ratingAvg images')
    .lean();

    res.json({
      success: true,
      products,
      query
    });
  } catch (error) {
    console.error('❌ Search products error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Search failed',
      error: error.message 
    });
  }
};

// Helper functions
async function getPriceRange() {
  try {
    const result = await Product.aggregate([
      { $match: { isActive: true } },
      { $unwind: '$variants' },
      {
        $group: {
          _id: null,
          min: { $min: '$variants.price' },
          max: { $max: '$variants.price' }
        }
      }
    ]);
    
    return result[0] ? { min: result[0].min, max: result[0].max } : { min: 0, max: 1000 };
  } catch (error) {
    console.error('Error getting price range:', error);
    return { min: 0, max: 1000 };
  }
}

function calculateReviewSummary(ratingAvg, ratingCount) {
  if (!ratingCount) {
    return { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  }

  // Simple distribution calculation
  return {
    5: Math.floor(ratingCount * (ratingAvg / 5) * 0.6),
    4: Math.floor(ratingCount * (ratingAvg / 5) * 0.25),
    3: Math.floor(ratingCount * (ratingAvg / 5) * 0.1),
    2: Math.floor(ratingCount * (ratingAvg / 5) * 0.03),
    1: Math.floor(ratingCount * (ratingAvg / 5) * 0.02)
  };
}















// import Product from '../models/Product.js';

// export const getProducts = async (req, res) => {
//   try {
//     const {
//       category,
//       search,
//       minPrice,
//       maxPrice,
//       inStock,
//       sort = 'name',
//       page = 1,
//       limit = 20
//     } = req.query;

//     console.log('📦 Fetching products with filters:', { category, search, minPrice, maxPrice, inStock, sort, page, limit });

//     // Build filter object
//     const filter = { isActive: true };
    
//     if (category) {
//       filter.category = new RegExp(category, 'i');
//     }
    
//     if (search) {
//       filter.$or = [
//         { name: new RegExp(search, 'i') },
//         { brand: new RegExp(search, 'i') },
//         { tags: new RegExp(search, 'i') },
//         { description: new RegExp(search, 'i') }
//       ];
//     }

//     // Build sort object
//     let sortOption = {};
//     switch (sort) {
//       case 'price':
//         sortOption = { 'variants.price': 1 };
//         break;
//       case 'price_desc':
//         sortOption = { 'variants.price': -1 };
//         break;
//       case 'rating':
//         sortOption = { ratingAvg: -1 };
//         break;
//       case 'newest':
//         sortOption = { createdAt: -1 };
//         break;
//       case 'popular':
//         sortOption = { ratingCount: -1 };
//         break;
//       default:
//         sortOption = { name: 1 };
//     }

//     const skip = (page - 1) * limit;

//     // Execute queries in parallel
//     const [products, total] = await Promise.all([
//       Product.find(filter)
//         .sort(sortOption)
//         .skip(skip)
//         .limit(Number(limit))
//         .lean(),
//       Product.countDocuments(filter)
//     ]);

//     // Get categories for filters
//     const categories = await Product.distinct('category', { isActive: true });
    
//     console.log(`✅ Found ${products.length} products out of ${total}`);

//     res.json({
//       success: true,
//       products: products.map(product => ({
//         ...product,
//         // Add virtual fields for frontend
//         inStock: product.variants[0]?.inventory > 0,
//         discountPercent: product.variants[0]?.mrp > product.variants[0]?.price 
//           ? Math.round(((product.variants[0].mrp - product.variants[0].price) / product.variants[0].mrp) * 100)
//           : 0
//       })),
//       pagination: {
//         page: Number(page),
//         limit: Number(limit),
//         totalPages: Math.ceil(total / limit),
//         totalProducts: total
//       },
//       filters: {
//         categories: categories.filter(Boolean).sort()
//       }
//     });
//   } catch (error) {
//     console.error('❌ Get products error:', error);
//     res.status(500).json({ 
//       success: false, 
//       message: 'Failed to fetch products',
//       error: error.message 
//     });
//   }
// };

// export const getProductById = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id).lean();
    
//     if (!product) {
//       return res.status(404).json({ 
//         success: false, 
//         message: 'Product not found' 
//       });
//     }

//     if (!product.isActive) {
//       return res.status(404).json({ 
//         success: false, 
//         message: 'Product is not available' 
//       });
//     }

//     // Get related products (same category)
//     const relatedProducts = await Product.find({
//       category: product.category,
//       isActive: true,
//       _id: { $ne: product._id }
//     })
//     .limit(4)
//     .lean();

//     // Calculate discount percentage
//     const discountPercent = product.variants[0]?.mrp > product.variants[0]?.price 
//       ? Math.round(((product.variants[0].mrp - product.variants[0].price) / product.variants[0].mrp) * 100)
//       : 0;

//     res.json({
//       success: true,
//       product: {
//         ...product,
//         discountPercent,
//         inStock: product.variants[0]?.inventory > 0,
//         relatedProducts
//       }
//     });
//   } catch (error) {
//     console.error('❌ Get product error:', error);
//     res.status(500).json({ 
//       success: false, 
//       message: 'Failed to fetch product',
//       error: error.message 
//     });
//   }
// };

