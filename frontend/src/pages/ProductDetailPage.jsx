import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsAPI } from '../utils/api';
import { useCart } from '../context/CartContext';
import { Star, Truck, Shield, ArrowLeft, Heart, Share2 } from 'lucide-react';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching product with ID:', id);
      
      const response = await productsAPI.getProductById(id);
      console.log('✅ API Response:', response.data);
      
      if (response.data && response.data.product) {
        setProduct(response.data.product);
        
        if (response.data.product.variants && response.data.product.variants.length > 0) {
          setSelectedVariant(response.data.product.variants[0]);
        } else {
          console.error('❌ No variants found for product');
        }
      } else {
        console.error('❌ Product not found in response');
        setProduct(null);
      }
    } catch (error) {
      console.error('❌ Failed to fetch product:', error);
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  // ✅ CORRECTED: Favorite Button - Simple Toggle
  const handleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    console.log('❤️ Favorite toggled:', !isFavorite);
  };

  // ✅ CORRECTED: Share Button - Copy Link
  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const productUrl = window.location.href;
    
    try {
      await navigator.clipboard.writeText(productUrl);
      alert('Product link copied to clipboard! 📋');
      console.log('📤 Link copied:', productUrl);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = productUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Product link copied!');
    }
  };

  const handleAddToCart = async () => {
    if (!selectedVariant || !product) return;
    
    setAddingToCart(true);
    const result = await addToCart(product._id, selectedVariant.variantId, quantity);
    
    if (result.success) {
      console.log('✅ Product added to cart');
    }
    setAddingToCart(false);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-24 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-gray-200 rounded-lg h-96"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-6 bg-gray-200 rounded w-24"></div>
              <div className="h-12 bg-gray-200 rounded w-32"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Product not found</h2>
        <button onClick={() => navigate('/products')} className="btn-primary">
          Back to Products
        </button>
      </div>
    );
  }

  const mainVariant = selectedVariant || (product.variants && product.variants[0]);
  
  if (!mainVariant) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Product configuration error</h2>
        <p className="text-gray-600">This product has no variants configured.</p>
      </div>
    );
  }

  const mainImage = mainVariant.images && mainVariant.images.length > 0 
    ? mainVariant.images[activeImage] 
    : { url: '/placeholder-image.jpg' };

  const discount = mainVariant.mrp > mainVariant.price 
    ? Math.round(((mainVariant.mrp - mainVariant.price) / mainVariant.mrp) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
        <button onClick={() => navigate('/products')} className="flex items-center hover:text-kirana-green">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Products
        </button>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Images */}
        <div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <img
              src={mainImage.url}
              alt={product.name}
              className="w-full h-80 object-contain rounded-lg"
            />
          </div>
          
          {mainVariant.images && mainVariant.images.length > 1 && (
            <div className="flex space-x-2 overflow-x-auto">
              {mainVariant.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(index)}
                  className={`flex-shrink-0 w-16 h-16 border-2 rounded-lg overflow-hidden ${
                    activeImage === index ? 'border-kirana-green' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={image.url}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2">
                {product.name}
              </h1>
              <p className="text-lg text-gray-600 mb-4">{product.brand}</p>
            </div>
            
            {/* ✅ CORRECTED: Favorite & Share Buttons */}
            <div className="flex space-x-2">
              {/* Favorite Button */}
              <button
                onClick={handleFavorite}
                className={`p-2 border rounded-lg transition-colors ${
                  isFavorite 
                    ? 'border-red-500 bg-red-50 text-red-500' 
                    : 'border-gray-300 text-gray-600 hover:border-gray-400'
                }`}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
              
              {/* Share Button */}
              <button
                onClick={handleShare}
                className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 transition-colors"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center mb-6">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < Math.floor(product.ratingAvg || 0)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="ml-2 text-gray-600">
              {product.ratingAvg || 0} ({product.ratingCount || 0} reviews)
            </span>
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 1 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Pack Size</h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.variantId}
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-4 py-2 border rounded-lg ${
                      selectedVariant?.variantId === variant.variantId
                        ? 'border-kirana-green bg-green-50 text-kirana-green'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {product.attributes?.packSize || 'Standard'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Price */}
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-3xl font-bold text-gray-900">
                ₹{mainVariant.price}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-xl text-gray-500 line-through">
                    ₹{mainVariant.mrp}
                  </span>
                  <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-sm font-semibold">
                    {discount}% OFF
                  </span>
                </>
              )}
            </div>
            {product.attributes?.weightGrams && (
              <p className="text-sm text-gray-600">
                (₹{(mainVariant.price / (product.attributes.weightGrams / 1000)).toFixed(2)} per kg)
              </p>
            )}
          </div>

          {/* Quantity and Add to Cart */}
          <div className="mb-8">
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-50"
                >
                  -
                </button>
                <span className="px-4 py-2 w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-50"
                >
                  +
                </button>
              </div>
              
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || mainVariant.inventory === 0}
                className="flex-1 bg-kirana-green text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addingToCart ? 'Adding...' : mainVariant.inventory === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>
            
            {mainVariant.inventory > 0 && mainVariant.inventory < 10 && (
              <p className="text-sm text-orange-600">
                Only {mainVariant.inventory} left in stock!
              </p>
            )}
          </div>

          {/* Features */}
          <div className="space-y-3 border-t border-gray-200 pt-6">
            <div className="flex items-center text-sm text-gray-600">
              <Truck className="w-4 h-4 mr-2 text-kirana-green" />
              Free delivery on orders above ₹299
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Shield className="w-4 h-4 mr-2 text-kirana-green" />
              7-day return policy
            </div>
          </div>
        </div>
      </div>

      {/* Product Description */}
      <div className="mt-12 border-t border-gray-200 pt-8">
        <h3 className="text-xl font-semibold mb-4">Product Description</h3>
        <div className="prose max-w-none text-gray-600">
          <p>{product.description}</p>
          
          {product.attributes && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              {Object.entries(product.attributes).map(([key, value]) => (
                <div key={key} className="flex">
                  <span className="font-medium w-32 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                  <span>{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;