import React, { createContext, useState, useContext, useEffect } from 'react';
import { cartAPI } from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
// ✅ CartContext.jsx mein yeh function ADD KARO
const getProductIdString = (productId) => {
  if (!productId) {
    console.warn('⚠️ getProductIdString: productId is null/undefined');
    return '';
  }
  
  // ✅ SIMPLE CHECK - Direct return if string
  if (typeof productId === 'string') {
    return productId;
  }
  
  // ✅ OBJECT CHECK - Return _id if exists
  if (typeof productId === 'object' && productId._id) {
    return productId._id;
  }
  
  // ✅ FALLBACK - Use toString() as last resort
  try {
    const str = productId.toString();
    if (str && str !== '[object Object]') {
      return str;
    }
  } catch (error) {
    console.error('❌ Error converting productId to string:', error);
  }
  
  console.warn('⚠️ getProductIdString: Could not extract valid productId');
  return '';
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null); // Start with null instead of empty cart
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, user } = useAuth();

  // ✅ ALWAYS sync with backend when user changes
  useEffect(() => {
    console.log('🔄 User/auth changed, syncing cart...', { isAuthenticated, user: user?._id });

    if (isAuthenticated && user) {
      fetchCart();
    } else {
      // User logged out - clear frontend cart
      setCart(null);
    }
  }, [isAuthenticated, user]);

  // ✅ RELIABLE cart fetching from backend
  const fetchCart = async () => {
    if (!isAuthenticated) {
      console.log('🚫 Not authenticated, skipping cart fetch');
      return;
    }

    try {
      setLoading(true);
      console.log('🛒 Fetching cart from backend...');

      const response = await cartAPI.getCart();

      if (response.data.success) {
        console.log('✅ Cart received from backend:', response.data.cart);
        setCart(response.data.cart);
      } else {
        console.log('❌ Backend returned empty cart');
        setCart({
          items: [],
          summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
        });
      }
    } catch (error) {
      console.error('❌ Failed to fetch cart from backend:', error);
      // On error, set empty cart to avoid UI breaks
      setCart({
        items: [],
        summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
      });
    } finally {
      setLoading(false);
    }
  };
  // ✅ CartContext.jsx mein yeh function ADD KARO
  const getProductIdString = (productId) => {
    if (!productId) {
      console.warn('⚠️ getProductIdString: productId is null/undefined');
      return '';
    }

    // ✅ SIMPLE CHECK - Direct return if string
    if (typeof productId === 'string') {
      return productId;
    }

    // ✅ OBJECT CHECK - Return _id if exists
    if (typeof productId === 'object' && productId._id) {
      return productId._id;
    }

    // ✅ FALLBACK - Use toString() as last resort
    try {
      const str = productId.toString();
      if (str && str !== '[object Object]') {
        return str;
      }
    } catch (error) {
      console.error('❌ Error converting productId to string:', error);
    }

    console.warn('⚠️ getProductIdString: Could not extract valid productId');
    return '';
  };
  // ✅ ALWAYS sync with backend after cart operations
// ✅ ENSURE: addToCart mein proper productId send karo
const addToCart = async (productId, variantId, quantity = 1) => {
  if (!isAuthenticated) {
    alert('Please login to add items to cart');
    return { success: false, error: 'Please login first' };
  }

  try {
    // ✅ ENSURE productId string format mein hai
    let actualProductId = productId;
    
    // Agar productId object hai toh _id extract karo
    if (productId && typeof productId === 'object' && productId._id) {
      actualProductId = productId._id;
      console.log('🔄 Converted object productId to string for API:', actualProductId);
    }
    
    console.log('➕ Adding to cart:', { 
      originalProductId: productId,
      actualProductId,
      variantId, 
      quantity 
    });
    
    const response = await cartAPI.addToCart({
      productId: actualProductId, // ✅ Proper string format
      variantId: variantId || 'default',
      quantity
    });
    
    if (response.data.success) {
      await fetchCart(); // ✅ Sync with backend
      return { success: true };
    }
    
    return { success: false, error: response.data.message };
  } catch (error) {
    console.error('❌ Add to cart failed:', error);
    return { success: false, error: 'Failed to add to cart' };
  }
};

  // ✅ UPDATE: getProductIdString use karo
  const updateQuantity = async (productId, variantId, quantity) => {
    if (!isAuthenticated) return { success: false, error: 'Not authenticated' };

    try {
      const actualProductId = getProductIdString(productId); // ✅ YEH LINE ADD KARO
      console.log('✏️ API Call - Updating quantity:', {
        actualProductId,
        variantId,
        quantity
      });

      const response = await cartAPI.updateCartItem(actualProductId, variantId, quantity);

      console.log('✅ API Response - Update quantity:', response.data);

      if (response.data.success) {
        setCart(response.data.cart);
        return { success: true };
      } else {
        return {
          success: false,
          error: response.data.message || 'Failed to update quantity'
        };
      }
    } catch (error) {
      console.error('❌ API Error - Update quantity:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update quantity'
      };
    }
  };

  const removeFromCart = async (productId, variantId, skipConfirm = false) => {
    if (!isAuthenticated) return { success: false, error: 'Not authenticated' };

    if (!skipConfirm) {
      const confirmRemove = window.confirm('Are you sure you want to remove this item from cart?');
      if (!confirmRemove) return { success: false, error: 'Cancelled by user' };
    }

    try {
      const actualProductId = getProductIdString(productId); // ✅ YEH LINE ADD KARO
      console.log('🗑️ Removing item:', {
        actualProductId,
        variantId
      });

      const response = await cartAPI.removeFromCart(actualProductId, variantId);

      if (response.data.success) {
        setCart(response.data.cart);
        return { success: true };
      } else {
        return {
          success: false,
          error: response.data.message || 'Failed to remove item'
        };
      }
    } catch (error) {
      console.error('❌ Failed to remove from cart:', error);
      return { success: false, error: 'Failed to remove item' };
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) return { success: false, error: 'Not authenticated' };

    try {
      console.log('🧹 Clearing cart...');
      const response = await cartAPI.clearCart();

      if (response.data.success) {
        console.log('✅ Cart cleared, syncing...');
        await fetchCart();
        return { success: true };
      }
      return { success: false };
    } catch (error) {
      console.error('❌ Clear cart failed:', error);
      return { success: false, error: 'Failed to clear cart' };
    }
  };

  // ✅ Calculate totals safely
  const cartTotal = cart?.summary?.grandTotal || 0;
  const itemCount = cart?.items?.reduce((total, item) => total + (item.quantity || 0), 0) || 0;

  const value = {
    cart,
    loading,
    itemCount,
    cartTotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    refreshCart: fetchCart,
    getProductIdString // ✅ This now properly syncs with backend
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};