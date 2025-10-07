// // src/components/product/ProductCard.jsx - + BUTTON FIX
// import React from 'react';
// import { Link } from 'react-router-dom';
// import { Star, Plus } from 'lucide-react';
// import { useCart } from '../../context/CartContext';

// const ProductCard = ({ product, viewMode = 'grid' }) => {
//   const { addToCart } = useCart();
  
//   const mainVariant = product.variants && product.variants.length > 0 ? product.variants[0] : null;
  
//   if (!mainVariant) return null;

//   const getImageUrl = () => {
//     if (mainVariant.images && mainVariant.images.length > 0 && mainVariant.images[0].url) {
//       return mainVariant.images[0].url;
//     }
//     if (product.images && product.images.length > 0 && product.images[0].url) {
//       return product.images[0].url;
//     }
//     return '/placeholder-image.jpg';
//   };

//   const imageUrl = getImageUrl();
//   const discount = mainVariant.mrp > mainVariant.price 
//     ? Math.round(((mainVariant.mrp - mainVariant.price) / mainVariant.mrp) * 100)
//     : 0;

//   // ✅ BETTER ADD TO CART FUNCTION
//   const handleAddToCart = async (e) => {
//     e.preventDefault();
//     e.stopPropagation();
    
//     const result = await addToCart(product._id, mainVariant.variantId, 1);
    
//     if (result.success) {
//       console.log('✅ Product added to cart');
//     } else {
//       console.error('❌ Failed to add to cart:', result.error);
//     }
//   };

//   const productLink = product._id ? `/products/${product._id}` : '#';

//   // Grid View
//   return (
//     <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200 group relative">
//       <Link to={productLink} className="block">
//         {/* Product Image */}
//         <div className="relative mb-4">
//           <img
//             src={imageUrl}
//             alt={product.name}
//             className="w-full h-48 object-cover rounded-lg"
//             onError={(e) => {
//               e.target.src = '/placeholder-image.jpg';
//             }}
//           />
          
//           {discount > 0 && (
//             <span className="absolute top-2 left-2 bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-semibold">
//               {discount}% OFF
//             </span>
//           )}
          
//           {mainVariant.inventory === 0 && (
//             <span className="absolute top-2 right-2 bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-semibold">
//               Out of Stock
//             </span>
//           )}
//         </div>

//         {/* Product Info */}
//         <div>
//           <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">{product.name}</h3>
//           <p className="text-sm text-gray-600 mb-2">{product.brand}</p>
          
//           <div className="flex items-center justify-between mb-2">
//             <div className="flex items-center space-x-1">
//               <div className="flex items-center">
//                 {[...Array(5)].map((_, i) => (
//                   <Star
//                     key={i}
//                     className={`w-3 h-3 ${
//                       i < Math.floor(product.ratingAvg || 0)
//                         ? 'text-yellow-400 fill-current'
//                         : 'text-gray-300'
//                     }`}
//                   />
//                 ))}
//               </div>
//               <span className="text-xs text-gray-600">({product.ratingCount || 0})</span>
//             </div>
            
//             <span className="text-xs text-gray-500">{product.attributes?.packSize}</span>
//           </div>

//           {/* Price */}
//           <div className="flex items-center justify-between">
//             <div className="flex items-center space-x-2">
//               <span className="text-lg font-bold text-gray-900">₹{mainVariant.price}</span>
//               {discount > 0 && (
//                 <span className="text-sm text-gray-500 line-through">₹{mainVariant.mrp}</span>
//               )}
//             </div>
//           </div>
//         </div>
//       </Link>

//       {/* ✅ BETTER + BUTTON - Always visible on hover */}
//       {mainVariant.inventory > 0 && (
//         <button
//           onClick={handleAddToCart}
//           className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm p-2 rounded-full shadow-lg border border-gray-200 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-kirana-green hover:text-white hover:border-kirana-green transform group-hover:scale-110"
//           style={{ zIndex: 10 }}
//           title="Add to cart"
//         >
//           <Plus className="w-4 h-4" />
//         </button>
//       )}
//     </div>
//   );
// };

// export default ProductCard;







// src/components/product/ProductCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  
  const mainVariant = product.variants?.[0];
  if (!mainVariant) return null;

  const getImageUrl = () => {
    if (mainVariant.images?.[0]?.url) return mainVariant.images[0].url;
    if (product.images?.[0]?.url) return product.images[0].url;
    return '/placeholder-image.jpg';
  };

  const imageUrl = getImageUrl();
  const discount = mainVariant.mrp > mainVariant.price 
    ? Math.round(((mainVariant.mrp - mainVariant.price) / mainVariant.mrp) * 100)
    : 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    await addToCart(product._id, mainVariant.variantId, 1);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200 group relative">
      <Link to={`/products/${product._id}`} className="block">
        {/* Product Image */}
        <div className="relative mb-4">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-48 object-cover rounded-lg"
          />
          
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-semibold">
              {discount}% OFF
            </span>
          )}
        </div>

        {/* Product Info */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
          <p className="text-sm text-gray-600 mb-2">{product.brand}</p>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-gray-900">₹{mainVariant.price}</span>
              {discount > 0 && (
                <span className="text-sm text-gray-500 line-through">₹{mainVariant.mrp}</span>
              )}
            </div>
          </div>
        </div>
      </Link>

      {/* Add to Cart Button */}
      {mainVariant.inventory > 0 && (
        <button
          onClick={handleAddToCart}
          className="absolute top-3 right-3 bg-white p-2 rounded-full shadow-lg border border-gray-200 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-kirana-green hover:text-white"
        >
          <Plus className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default ProductCard;