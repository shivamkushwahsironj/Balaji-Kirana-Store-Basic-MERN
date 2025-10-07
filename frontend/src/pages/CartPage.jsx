import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext'; // ✅ Yeh line honi chahiyeimport { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
// ✅ SEPARATE COMPONENT FOR CART ITEM
const CartItem = ({ 
  item, 
  onUpdateQuantity, 
  onRemoveItem, 
  isUpdating 
}) => {
  const { getProductIdString } = useCart();
  
  const actualProductId = getProductIdString(item.productId);
  const itemKey = `${actualProductId}-${item.variantId}`;
  
  // ✅ FIXED: Image URL directly from productSnapshot
  const imageUrl = item.productSnapshot?.image || '/placeholder-image.jpg';

  return (
    <div className="flex items-center p-6 border-b border-gray-200 last:border-b-0">
      {/* ✅ SIMPLE IMAGE - No complex loading states */}
      <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
        <img
          src={imageUrl}
          alt={item.productSnapshot?.name || 'Product'}
          className="w-full h-full object-cover"
          onError={(e) => {
            // ✅ Fallback if image fails to load
            e.target.src = '/placeholder-image.jpg';
          }}
        />
      </div>
      
      <div className="flex-1 ml-4 min-w-0">
        <h3 className="font-semibold text-gray-900 mb-1 truncate">
          {item.productSnapshot?.name || 'Product'}
        </h3>
        <p className="text-sm text-gray-600 mb-1">{item.productSnapshot?.brand || ''}</p>
        <p className="text-sm text-gray-500">{item.productSnapshot?.packSize || ''}</p>
        <p className="text-sm text-kirana-green font-medium">₹{item.priceAtAdd} each</p>
      </div>
      
      <div className="text-right flex-shrink-0">
        <div className="flex items-center space-x-2 mb-2 justify-end">
          <button
            onClick={() => onUpdateQuantity(item.productId, item.variantId, item.quantity - 1)}
            disabled={isUpdating || item.quantity <= 1}
            className="w-8 h-8 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          
          <span className="w-8 text-center font-medium">
            {isUpdating ? '...' : item.quantity}
          </span>
          
          <button
            onClick={() => onUpdateQuantity(item.productId, item.variantId, item.quantity + 1)}
            disabled={isUpdating}
            className="w-8 h-8 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center space-x-4 justify-end">
          <span className="font-semibold">₹{(item.priceAtAdd * item.quantity).toFixed(2)}</span>
          
          <button
            onClick={() => onRemoveItem(item.productId, item.variantId)}
            disabled={isUpdating}
            className="text-red-600 hover:text-red-700 p-1 disabled:opacity-50 transition-colors"
            title="Remove from cart"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

const CartPage = () => {
const { 
    cart, 
    loading, 
    updateQuantity, 
    removeFromCart, 
    clearCart,
    getProductIdString // ✅ Yeh line ADD karo
  } = useCart();  const navigate = useNavigate();
  const [updatingItems, setUpdatingItems] = useState({});

  // ✅ FIXED: Quantity update function
  const handleQuantityUpdate = async (productId, variantId, newQuantity) => {
    if (newQuantity < 1 || newQuantity > 100) return;
    
    const actualProductId = getProductIdString(productId);
    const itemKey = `${actualProductId}-${variantId}`;
    
    setUpdatingItems(prev => ({ ...prev, [itemKey]: true }));
    
    console.log('🔄 Updating quantity:', { actualProductId, variantId, newQuantity });
    
    const result = await updateQuantity(productId, variantId, newQuantity);
    
    if (!result.success) {
      console.error('❌ Failed to update quantity:', result.error);
      alert(result.error || 'Failed to update quantity');
    } else {
      console.log('✅ Quantity updated successfully');
    }
    
    setUpdatingItems(prev => ({ ...prev, [itemKey]: false }));
  };

  // ✅ FIXED: Remove item function
  const handleRemoveItem = async (productId, variantId) => {
    const actualProductId = getProductIdString(productId);
    const itemKey = `${actualProductId}-${variantId}`;
    
    setUpdatingItems(prev => ({ ...prev, [itemKey]: true }));
    
    console.log('🗑️ Removing item:', { actualProductId, variantId });
    
    const result = await removeFromCart(productId, variantId, true);
    
    if (!result.success && result.error !== 'Cancelled by user') {
      console.error('❌ Failed to remove item:', result.error);
      alert(result.error || 'Failed to remove item');
    } else {
      console.log('✅ Item removed successfully');
    }
    
    setUpdatingItems(prev => ({ ...prev, [itemKey]: false }));
  };

  if (loading && !cart?.items) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-8"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!cart?.items || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="max-w-md mx-auto">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">
            Looks like you haven't added any items to your cart yet.
          </p>
          <Link to="/products" className="btn-primary inline-flex items-center">
            Start Shopping
            <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-heading font-bold mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            {cart.items.map((item) => {
              const actualProductId = getProductIdString(item.productId);
              const itemKey = `${actualProductId}-${item.variantId}`;
              const isUpdating = updatingItems[itemKey];

              return (
                <CartItem 
                  key={itemKey}
                  item={item}
                  onUpdateQuantity={handleQuantityUpdate}
                  onRemoveItem={handleRemoveItem}
                  isUpdating={isUpdating}
                />
              );
            })}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-4">
            <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span>Subtotal ({cart.items.reduce((total, item) => total + item.quantity, 0)} items)</span>
                <span>₹{cart.summary?.subtotal?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Shipping</span>
                <span>₹{cart.summary?.shipping?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tax</span>
                <span>₹{cart.summary?.tax?.toFixed(2) || '0.00'}</span>
              </div>
              {cart.summary?.discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span>-₹{cart.summary.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>₹{cart.summary?.grandTotal?.toFixed(2) || '0.00'}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              disabled={cart.items.length === 0}
              className="w-full bg-kirana-green text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed mb-4 transition-colors"
            >
              Proceed to Checkout
            </button>
            
            <Link
              to="/products"
              className="w-full border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-50 text-center block transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;