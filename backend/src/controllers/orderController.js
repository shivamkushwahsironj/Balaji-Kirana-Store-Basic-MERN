import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import mongoose from 'mongoose';

// export const createOrder = async (req, res) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const { 
//       addressId, 
//       deliverySlot, 
//       paymentMethod, 
//       couponCode, 
//       notes,
//       items
//     } = req.body;
    
//     const userId = req.user._id;

//     console.log('📦 Order creation started for user:', userId);
//     console.log('📦 Order items:', items);

//     // ✅ Validation
//     if (!addressId || !paymentMethod) {
//       await session.abortTransaction();
//       return res.status(400).json({
//         success: false,
//         message: 'Address and payment method are required'
//       });
//     }

//     // ✅ Get user and address
//     const user = await User.findById(userId).session(session);
//     if (!user) {
//       await session.abortTransaction();
//       return res.status(404).json({
//         success: false,
//         message: 'User not found'
//       });
//     }

//     const address = user.addresses.id(addressId);
//     if (!address) {
//       await session.abortTransaction();
//       return res.status(400).json({
//         success: false,
//         message: 'Address not found'
//       });
//     }

//     let orderItems = [];
//     let subtotal = 0;

//     // ✅ Process items with FIXED variant lookup
//     if (items && items.length > 0) {
//       for (const item of items) {
//         subtotal = await validateAndProcessItem(item, orderItems, subtotal, session);
//       }
//     } else {
//       // Fallback to cart items
//       const cart = await Cart.findOne({ userId }).session(session);
//       if (!cart || !cart.items || cart.items.length === 0) {
//         await session.abortTransaction();
//         return res.status(400).json({
//           success: false,
//           message: 'Cart is empty'
//         });
//       }

//       for (const cartItem of cart.items) {
//         subtotal = await validateAndProcessItem({
//           productId: cartItem.productId,
//           variantId: cartItem.variantId,
//           quantity: cartItem.quantity
//         }, orderItems, subtotal, session);
//       }
//     }

//     // ✅ Calculate totals
//     const shipping = calculateShipping(address.pincode, subtotal);
//     const tax = orderItems.reduce((sum, item) => sum + (item.tax * item.quantity), 0);
//     const discount = calculateDiscount(subtotal, couponCode);
//     const grandTotal = subtotal + shipping + tax - discount;

//     // ✅ Create order
//     const orderData = {
//       userId,
//       items: orderItems,
//       summary: {
//         subtotal: Math.round(subtotal * 100) / 100,
//         shipping: Math.round(shipping * 100) / 100,
//         tax: Math.round(tax * 100) / 100,
//         discount: Math.round(discount * 100) / 100,
//         grandTotal: Math.round(grandTotal * 100) / 100
//       },
//       address: {
//         name: address.name,
//         line1: address.line1,
//         line2: address.line2,
//         city: address.city,
//         state: address.state,
//         pincode: address.pincode,
//         phone: address.phone,
//         type: address.type
//       },
//       deliverySlot: deliverySlot || '',
//       payment: {
//         method: paymentMethod,
//         status: paymentMethod === 'cod' ? 'completed' : 'pending',
//         amount: grandTotal
//       },
//       customerNotes: notes || '',
//       couponCode: couponCode || ''
//     };

//     const order = new Order(orderData);
//     await order.save({ session });

//     // ✅ Clear cart only after successful order creation
//     if (!items || items.length === 0) {
//       await Cart.findOneAndUpdate(
//         { userId },
//         { 
//           items: [],
//           summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
//         },
//         { session }
//       );
//       console.log('🛒 Cart cleared in database for user:', userId);
//     }

//     await session.commitTransaction();
//     session.endSession();

//     console.log('✅ Order created successfully:', order.orderNumber);

//     // ✅ SETUP TRACKING
//     setupOrderTracking(order);
    
//     await order.save({ session });

//     // ✅ START AUTOMATIC PROGRESS (Background job)
//     setTimeout(() => {
//       autoProgressOrder(order._id);
//     }, 36 * 60 * 60 * 1000); // 36 hours


//     res.status(201).json({
//       success: true,
//       orderId: order._id,
//       orderNumber: order.orderNumber,
//       summary: order.summary,
//       paymentMethod: order.payment.method,
//       message: 'Order created successfully'
//     });


//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();
    
//     console.error('❌ Order creation error:', error);
    
//     if (error.message.includes('not found') || error.message.includes('Variant')) {
//       return res.status(400).json({
//         success: false,
//         message: error.message
//       });
//     }
    
//     if (error.name === 'ValidationError') {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid order data',
//         errors: Object.values(error.errors).map(e => e.message)
//       });
//     }
    
//     res.status(500).json({
//       success: false,
//       message: 'Failed to create order',
//       error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
//     });
//   }
// };

export const createOrder = async (req, res) => {
  try {
    const { 
      addressId, 
      deliverySlot, 
      paymentMethod, 
      couponCode, 
      notes,
      items
    } = req.body;
    
    const userId = req.user._id;

    console.log('📦 Order creation started for user:', userId);
    console.log('📦 Order items:', items);

    // ✅ Validation (without transactions)
    if (!addressId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Address and payment method are required'
      });
    }

    // ✅ Get user and address (without session)
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const address = user.addresses.id(addressId);
    if (!address) {
      return res.status(400).json({
        success: false,
        message: 'Address not found'
      });
    }

    let orderItems = [];
    let subtotal = 0;

    // ✅ Process items (without session)
    if (items && items.length > 0) {
      for (const item of items) {
        subtotal = await validateAndProcessItem(item, orderItems, subtotal);
      }
    }

    // ✅ Calculate totals
    const shipping = calculateShipping(address.pincode, subtotal);
    const tax = orderItems.reduce((sum, item) => sum + (item.tax * item.quantity), 0);
    const discount = calculateDiscount(subtotal, couponCode);
    const grandTotal = subtotal + shipping + tax - discount;

    // ✅ Create order
    const orderData = {
      userId,
      items: orderItems,
      summary: {
        subtotal: Math.round(subtotal * 100) / 100,
        shipping: Math.round(shipping * 100) / 100,
        tax: Math.round(tax * 100) / 100,
        discount: Math.round(discount * 100) / 100,
        grandTotal: Math.round(grandTotal * 100) / 100
      },
      address: {
        name: address.name,
        line1: address.line1,
        line2: address.line2,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        phone: address.phone,
        type: address.type
      },
      deliverySlot: deliverySlot || '',
      payment: {
        method: paymentMethod,
        status: paymentMethod === 'cod' ? 'completed' : 'pending',
        amount: grandTotal
      },
      customerNotes: notes || '',
      couponCode: couponCode || ''
    };

    const order = new Order(orderData);
    await order.save();

    console.log('✅ Order created successfully:', order.orderNumber);

    // ✅ SETUP TRACKING
    setupOrderTracking(order);
    await order.save();

    // ✅ Clear cart
    if (!items || items.length === 0) {
      await Cart.findOneAndUpdate(
        { userId },
        { 
          items: [],
          summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
        }
      );
    }

    // ✅ SEND RESPONSE
    res.status(201).json({
      success: true,
      orderId: order._id,
      orderNumber: order.orderNumber,
      summary: order.summary,
      paymentMethod: order.payment.method,
      message: 'Order created successfully'
    });

  } catch (error) {
    console.error('❌ Order creation error:', error);
    
    if (error.message.includes('not found') || error.message.includes('Variant')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};


export const getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .select('orderNumber summary payment createdAt tracking.status')
      .lean();

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    console.error('❌ Failed to get user orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order history'
    });
  }
};

// ✅ FIXED: Helper function with CORRECT variant lookup
// validateAndProcessItem function mein yeh changes karo
// backend/controllers/orderController.js - validateAndProcessItem function UPDATE KARO
// backend/controllers/orderController.js - QUICK FIX



// async function validateAndProcessItem(item, orderItems, currentSubtotal, session) {
//   const { productId, variantId, quantity } = item;

//   console.log(`🔍 Validating: product=${productId}, variant=${variantId || 'default'}`);

//   // Find product
//   const product = await Product.findOne({ 
//     _id: productId, 
//     isActive: true 
//   }).session(session);

//   if (!product) {
//     throw new Error(`Product not found: ${productId}`);
//   }

//   // ✅ SIMPLE VARIANT FIX - Use first variant if specified not found
//   let variant = product.variants.find(v => v.variantId === variantId);
  
//   if (!variant) {
//     console.log(`⚠️ Variant ${variantId} not found, using first available variant`);
//     variant = product.variants[0];
//   }

//   if (!variant) {
//     throw new Error(`No variants available for ${product.name}`);
//   }

//   // Check inventory
//   if (variant.inventory < quantity) {
//     throw new Error(`Only ${variant.inventory} items available for ${product.name}`);
//   }

//   // Calculate prices
//   const itemTotal = variant.price * quantity;
//   const itemTax = (variant.price * (variant.gstPercent || 0) / 100) * quantity;

//   // Add to order
//   orderItems.push({
//     productId: product._id,
//     variantId: variant.variantId,
//     quantity: quantity,
//     price: variant.price,
//     mrp: variant.mrp || variant.price,
//     tax: itemTax,
//     gstPercent: variant.gstPercent || 0,
//     productSnapshot: {
//       name: product.name,
//       brand: product.brand,
//       image: variant.images?.[0] || product.images?.[0] || '/placeholder.jpg',
//       packSize: product.attributes?.packSize || '1kg',
//       sku: variant.sku,
//       category: product.category
//     }
//   });

//   // Update inventory
//   variant.inventory -= quantity;
//   await product.save({ session });

//   return currentSubtotal + itemTotal;
// }

async function validateAndProcessItem(item, orderItems, currentSubtotal) {
  const { productId, variantId, quantity } = item;

  console.log(`🔍 Validating: product=${productId}, variant=${variantId || 'default'}`);

  // Find product (without session)
  const product = await Product.findOne({ 
    _id: productId, 
    isActive: true 
  });

  if (!product) {
    throw new Error(`Product not found: ${productId}`);
  }

  // ✅ SIMPLE VARIANT FIX
  let variant = product.variants.find(v => v.variantId === variantId);
  
  if (!variant) {
    console.log(`⚠️ Variant ${variantId} not found, using first available variant`);
    variant = product.variants[0];
  }

  if (!variant) {
    throw new Error(`No variants available for ${product.name}`);
  }

  // Check inventory
  if (variant.inventory < quantity) {
    throw new Error(`Only ${variant.inventory} items available for ${product.name}`);
  }

  // Calculate prices
  const itemTotal = variant.price * quantity;
  const itemTax = (variant.price * (variant.gstPercent || 0) / 100) * quantity;

  // Add to order
  orderItems.push({
    productId: product._id,
    variantId: variant.variantId,
    quantity: quantity,
    price: variant.price,
    mrp: variant.mrp || variant.price,
    tax: itemTax,
    gstPercent: variant.gstPercent || 0,
    productSnapshot: {
      name: product.name,
      brand: product.brand,
      image: variant.images?.[0] || product.images?.[0] || '/placeholder.jpg',
      packSize: product.attributes?.packSize || '1kg',
      sku: variant.sku,
      category: product.category
    }
  });

  // Update inventory
  variant.inventory -= quantity;
  await product.save();

  return currentSubtotal + itemTotal;
}


// ✅ Helper function to get product image
function getProductImage(product, variant) {
  if (variant.images && variant.images.length > 0) {
    return variant.images[0].url;
  }
  if (product.images && product.images.length > 0) {
    return product.images[0].url;
  }
  return '/placeholder-product.jpg';
}

// ✅ Shipping calculation
const calculateShipping = (pincode, subtotal) => {
  // Free shipping above ₹499
  if (subtotal >= 499) return 0;
  
  // Basic shipping calculation
  return 40;
};

// ✅ Discount calculation
const calculateDiscount = (subtotal, couponCode) => {
  if (!couponCode) return 0;
  
  // Basic discount calculation
  if (couponCode === 'WELCOME10' && subtotal >= 299) {
    return Math.min(subtotal * 0.1, 100);
  }
  
  return 0;
};

// Export other functions...
export const getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const order = await Order.findOne({ _id: id, userId })
      .populate('userId', 'name email phone')
      .exec();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      order: formatOrderResponse(order)
    });

  } catch (error) {
    console.error('❌ Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order details'
    });
  }
};

// ... other exports remain the same
function formatOrderResponse(order) {
  return {
    _id: order._id,
    orderNumber: order.orderNumber,
    items: order.items,
    summary: order.summary,
    address: order.address,
    deliverySlot: order.deliverySlot,
    payment: order.payment,
    status: order.status,
    timeline: order.timeline,
    customerNotes: order.customerNotes,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt
  };
}

// ✅ ORDER TRACKING SETUP FUNCTION
const setupOrderTracking = (order) => {
  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 8); // 8 days from now
  
  const steps = [
    {
      step: 1,
      status: 'pending',
      title: 'Order Placed',
      description: 'We have received your order',
      completed: true,
      timestamp: new Date()
    },
    {
      step: 2,
      status: 'confirmed', 
      title: 'Order Confirmed',
      description: 'Seller has processed your order',
      completed: false,
      timestamp: null
    },
    {
      step: 3,
      status: 'packed',
      title: 'Packed',
      description: 'Your items are packed and ready',
      completed: false,
      timestamp: null
    },
    {
      step: 4,
      status: 'shipped',
      title: 'Shipped',
      description: 'Your order is out for delivery',
      completed: false,
      timestamp: null
    },
    {
      step: 5,
      status: 'delivered',
      title: 'Delivered',
      description: 'Your order has been delivered',
      completed: false,
      timestamp: null
    }
  ];

  order.tracking = {
    estimatedDelivery,
    currentStep: 1,
    steps: steps,
    deliveryPartner: {
      name: 'Kirana Express',
      trackingId: `KX${Date.now()}`,
      contact: '+91-9876543210'
    }
  };
};

// ✅ AUTOMATIC PROGRESS FUNCTION (36 hours)
const autoProgressOrder = async (orderId) => {
  try {
    const order = await Order.findById(orderId);
    if (!order || order.status === 'delivered') return;

    const now = new Date();
    const orderAge = now - order.createdAt;
    const hoursPassed = orderAge / (1000 * 60 * 60);

    // ✅ 36 hours par ek step aage badhao
    const expectedStep = Math.min(5, Math.floor(hoursPassed / 36) + 1);
    
    if (expectedStep > order.tracking.currentStep) {
      // Update steps
      order.tracking.steps.forEach((step, index) => {
        if (index + 1 <= expectedStep) {
          step.completed = true;
          step.timestamp = step.timestamp || new Date();
        }
      });

      // Update status based on step
      const statusMap = {
        1: 'pending',
        2: 'confirmed', 
        3: 'packed',
        4: 'shipped',
        5: 'delivered'
      };

      order.status = statusMap[expectedStep];
      order.tracking.currentStep = expectedStep;

      await order.save();
      console.log(`✅ Order ${order.orderNumber} progressed to step ${expectedStep}`);
    }
  } catch (error) {
    console.error('Order progress error:', error);
  }
};

export const getOrderHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10, status } = req.query;

    const query = { userId };
    if (status && status !== 'all') {
      query.status = status;
    }

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      orders: orders.map(formatOrderResponse),
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        totalOrders: total
      }
    });

  } catch (error) {
    console.error('❌ Get order history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order history'
    });
  }
};