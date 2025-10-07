import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import mongoose from 'mongoose';

// backend/src/controllers/cartController.js - FIX IMAGE DATA
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id })
      .populate('items.productId', 'name brand images attributes variants'); // ✅ Images include karo

    if (!cart) {
      cart = new Cart({ 
        userId: req.user._id, 
        items: [],
        summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
      });
      await cart.save();
    }

    // ✅ FIXED: Ensure images are properly included in response
    const cartWithImages = {
      ...cart.toObject(),
      items: cart.items.map(item => {
        const product = item.productId;
        let imageUrl = '/placeholder-image.jpg';
        
        // ✅ Pehle variant images check karo
        if (product && product.variants) {
          const variant = product.variants.find(v => v.variantId === item.variantId);
          if (variant && variant.images && variant.images.length > 0) {
            imageUrl = variant.images[0].url;
          }
        }
        
        // ✅ Phir product level images check karo
        if ((!imageUrl || imageUrl === '/placeholder-image.jpg') && product && product.images && product.images.length > 0) {
          imageUrl = product.images[0].url;
        }

        return {
          ...item.toObject(),
          productSnapshot: {
            ...item.productSnapshot,
            image: imageUrl // ✅ Proper image URL set karo
          }
        };
      })
    };

    res.json({
      success: true,
      cart: cartWithImages
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch cart',
      error: error.message 
    });
  }
};

// backend/src/controllers/cartController.js - addToCart function
export const addToCart = async (req, res) => {
  try {
    const { productId, variantId, quantity = 1 } = req.body;

    // Validate input
    if (!productId || !variantId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Product ID and variant ID are required' 
      });
    }

    // Validate product and variant
    const product = await Product.findOne({ 
      _id: productId, 
      isActive: true,
      'variants.variantId': variantId,
      'variants.isActive': true
    });

    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found or unavailable' 
      });
    }

    const variant = product.variants.find(v => v.variantId === variantId);
    if (!variant) {
      return res.status(404).json({ 
        success: false, 
        message: 'Variant not found' 
      });
    }

    let cart = await Cart.findOne({ userId: req.user._id });

    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }

    // ✅ FIXED: Get proper image URL for product snapshot
    let imageUrl = '/placeholder-image.jpg';
    if (variant.images && variant.images.length > 0) {
      imageUrl = variant.images[0].url;
    } else if (product.images && product.images.length > 0) {
      imageUrl = product.images[0].url;
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      item => item.productId.toString() === productId && item.variantId === variantId
    );

    if (existingItemIndex > -1) {
      // Update quantity
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // Add new item with proper image data
      cart.items.push({
        productId,
        variantId,
        quantity,
        priceAtAdd: variant.price,
        productSnapshot: {
          name: product.name,
          brand: product.brand,
          image: imageUrl, // ✅ Proper image URL
          packSize: product.attributes.packSize,
          sku: variant.sku
        }
      });
    }

    await updateCartTotals(cart);
    await cart.save();

    res.json({
      success: true,
      message: 'Item added to cart',
      cart
    });
  } catch (error) {
    console.error('❌ Add to cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to add item to cart',
      error: error.message 
    });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { productId, variantId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1 || quantity > 100) {
      return res.status(400).json({ 
        success: false, 
        message: 'Quantity must be between 1 and 100' 
      });
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ 
        success: false, 
        message: 'Cart not found' 
      });
    }

    const itemIndex = cart.items.findIndex(
      item => item.productId.toString() === productId && item.variantId === variantId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ 
        success: false, 
        message: 'Item not found in cart' 
      });
    }

    // Check inventory
    const product = await Product.findById(productId);
    const variant = product.variants.find(v => v.variantId === variantId);
    
    if (variant.inventory < quantity) {
      return res.status(400).json({ 
        success: false, 
        message: 'Insufficient inventory' 
      });
    }

    cart.items[itemIndex].quantity = quantity;
    await updateCartTotals(cart);
    await cart.save();

    res.json({
      success: true,
      message: 'Cart updated',
      cart
    });
  } catch (error) {
    console.error('❌ Update cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update cart',
      error: error.message 
    });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const { productId, variantId } = req.params;

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ 
        success: false, 
        message: 'Cart not found' 
      });
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter(
      item => !(item.productId.toString() === productId && item.variantId === variantId)
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({ 
        success: false, 
        message: 'Item not found in cart' 
      });
    }

    await updateCartTotals(cart);
    await cart.save();

    res.json({
      success: true,
      message: 'Item removed from cart',
      cart
    });
  } catch (error) {
    console.error('❌ Remove from cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to remove item from cart',
      error: error.message 
    });
  }
};

export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    
    if (!cart) {
      return res.status(404).json({ 
        success: false, 
        message: 'Cart not found' 
      });
    }

    cart.items = [];
    cart.appliedCoupon = null;
    await updateCartTotals(cart);
    await cart.save();

    res.json({
      success: true,
      message: 'Cart cleared',
      cart
    });
  } catch (error) {
    console.error('❌ Clear cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to clear cart',
      error: error.message 
    });
  }
};

// Helper function to update cart totals
async function updateCartTotals(cart) {
  let subtotal = 0;
  let taxTotal = 0;

  // Update prices and calculate totals
  for (let item of cart.items) {
    const product = await Product.findById(item.productId);
    if (product && product.isActive) {
      const variant = product.variants.find(v => v.variantId === item.variantId);
      if (variant && variant.isActive) {
        // Update price if it changed
        item.priceAtAdd = variant.price;
        
        const itemTotal = variant.price * item.quantity;
        const itemTax = itemTotal * (variant.gstPercent / 100);
        
        subtotal += itemTotal;
        taxTotal += itemTax;

        // Update product snapshot
        item.productSnapshot = {
          name: product.name,
          brand: product.brand,
          image: variant.images[0] || '',
          packSize: product.attributes.packSize,
          sku: variant.sku
        };
      }
    }
  }

  // Calculate shipping (free above 299)
  const shipping = subtotal >= 299 ? 0 : 40;

  // Apply coupon if exists
  let discount = 0;
  if (cart.appliedCoupon) {
    discount = calculateDiscount(subtotal, cart.appliedCoupon);
  }

  cart.summary = {
    subtotal: Math.round(subtotal * 100) / 100,
    shipping: Math.round(shipping * 100) / 100,
    tax: Math.round(taxTotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    grandTotal: Math.round((subtotal + shipping + taxTotal - discount) * 100) / 100
  };
}

function calculateDiscount(subtotal, coupon) {
  if (coupon.type === 'percent') {
    const discount = subtotal * (coupon.discountValue / 100);
    return coupon.maxDiscount ? Math.min(discount, coupon.maxDiscount) : discount;
  } else {
    return Math.min(coupon.discountValue, subtotal);
  }
}


