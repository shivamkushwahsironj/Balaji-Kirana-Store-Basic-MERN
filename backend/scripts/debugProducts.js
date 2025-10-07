// Add this to your CheckoutPage.jsx temporarily
const debugProductVariants = async () => {
  try {
    const cart = await cartAPI.getCart();
    console.log('🛒 Current Cart Items:', cart.data.cart.items);
    
    // Check each product's variants
    for (const item of cart.data.cart.items) {
      const product = await productsAPI.getProductById(item.productId);
      console.log(`📦 Product: ${product.data.product.name}`);
      console.log(`🔍 Variants:`, product.data.product.variants);
      console.log(`🛍️ Cart expects variant: ${item.variantId}`);
    } 
  } catch (error) {
    console.error('Debug error:', error);
  }
};

// Call this before checkout to see what's happening
// debugProductVariants();