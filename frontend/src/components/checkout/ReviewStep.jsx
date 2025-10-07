// // // src/components/checkout/ReviewStep.jsx
// // import React, { memo, useMemo } from 'react';
// // import { MapPin, CreditCard, Clock, Shield, AlertTriangle } from 'lucide-react';

// // // Memoized components
// // const OrderItem = memo(({ item }) => (
// //   <div className="flex justify-between items-start py-3 border-b border-gray-100 last:border-b-0">
// //     <div className="flex-1">
// //       <p className="font-medium text-sm">{item.productSnapshot?.name}</p>
// //       <p className="text-xs text-gray-600">
// //         Qty: {item.quantity} × ₹{item.priceAtAdd}
// //       </p>
// //     </div>
// //     <span className="font-medium text-sm">
// //       ₹{(item.priceAtAdd * item.quantity).toFixed(2)}
// //     </span>
// //   </div>
// // ));

// // const PriceRow = memo(({ label, value, highlight = false }) => (
// //   <div className={`flex justify-between py-1 ${highlight ? 'border-t border-gray-200 pt-2' : ''}`}>
// //     <span className={highlight ? 'font-semibold' : 'text-sm'}>{label}</span>
// //     <span className={highlight ? 'font-semibold' : 'text-sm'}>{value}</span>
// //   </div>
// // ));

// // const ReviewStep = memo(({ cart, checkoutData, onBack, onPlaceOrder, loading }) => {
// //   // Memoized calculations
// //   const orderSummary = useMemo(() => ({
// //     subtotal: cart?.summary?.subtotal || 0,
// //     shipping: cart?.summary?.shipping || 0,
// //     tax: cart?.summary?.tax || 0,
// //     discount: cart?.summary?.discount || 0,
// //     total: cart?.summary?.grandTotal || 0
// //   }), [cart]);

// //   const paymentIcons = {
// //     upi: '📱',
// //     card: '💳',
// //     wallet: '👛',
// //     cod: '💰'
// //   };

// //   if (!cart || !checkoutData.selectedAddress) {
// //     return (
// //       <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
// //         <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
// //         <p className="text-gray-600">Please complete previous steps</p>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
// //       <h2 className="text-xl font-semibold mb-6">Review Your Order</h2>

// //       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
// //         {/* Order Details */}
// //         <div>
// //           <h3 className="font-medium mb-4 text-gray-900">Order Details</h3>

// //           {/* Items List */}
// //           <div className="bg-gray-50 rounded-lg p-4 mb-4">
// //             {cart.items.map((item, index) => (
// //               <OrderItem key={`${item.productId}-${item.variantId}-${index}`} item={item} />
// //             ))}
// //           </div>

// //           {/* Price Breakdown */}
// //           <div className="bg-gray-50 rounded-lg p-4">
// //             <PriceRow label="Subtotal" value={`₹${orderSummary.subtotal.toFixed(2)}`} />
// //             <PriceRow label="Shipping" value={`₹${orderSummary.shipping.toFixed(2)}`} />
// //             <PriceRow label="Tax" value={`₹${orderSummary.tax.toFixed(2)}`} />
// //             {orderSummary.discount > 0 && (
// //               <PriceRow label="Discount" value={`-₹${orderSummary.discount.toFixed(2)}`} />
// //             )}
// //             <PriceRow
// //               label="Total"
// //               value={`₹${orderSummary.total.toFixed(2)}`}
// //               highlight={true}
// //             />
// //           </div>
// //         </div>

// //         {/* Delivery & Payment Info */}
// //         <div>
// //           {/* Delivery Address */}
// //           <div className="mb-6">
// //             <div className="flex items-center mb-3">
// //               <MapPin className="w-5 h-5 text-kirana-green mr-2" />
// //               <h3 className="font-medium">Delivery Address</h3>
// //             </div>
// //             <div className="bg-gray-50 rounded-lg p-4">
// //               <p className="font-medium">{checkoutData.selectedAddress.name}</p>
// //               <p className="text-sm text-gray-600">{checkoutData.selectedAddress.line1}</p>
// //               {checkoutData.selectedAddress.line2 && (
// //                 <p className="text-sm text-gray-600">{checkoutData.selectedAddress.line2}</p>
// //               )}
// //               <p className="text-sm text-gray-600">
// //                 {checkoutData.selectedAddress.city}, {checkoutData.selectedAddress.state} - {checkoutData.selectedAddress.pincode}
// //               </p>
// //               <p className="text-sm text-gray-600">Phone: {checkoutData.selectedAddress.phone}</p>
// //             </div>
// //           </div>

// //           {/* Payment Method */}
// //           <div className="mb-6">
// //             <div className="flex items-center mb-3">
// //               <CreditCard className="w-5 h-5 text-kirana-green mr-2" />
// //               <h3 className="font-medium">Payment Method</h3>
// //             </div>
// //             <div className="bg-gray-50 rounded-lg p-4">
// //               <div className="flex items-center">
// //                 <span className="text-2xl mr-3">{paymentIcons[checkoutData.paymentMethod]}</span>
// //                 <div>
// //                   <p className="font-medium capitalize">{checkoutData.paymentMethod}</p>
// //                   <p className="text-sm text-gray-600">
// //                     {checkoutData.paymentMethod === 'cod' ? 'Pay when you receive' : 'Pay now'}
// //                   </p>
// //                 </div>
// //               </div>
// //             </div>
// //           </div>

// //           {/* Delivery Time */}
// //           {checkoutData.deliverySlot && (
// //             <div className="mb-6">
// //               <div className="flex items-center mb-3">
// //                 <Clock className="w-5 h-5 text-kirana-green mr-2" />
// //                 <h3 className="font-medium">Delivery Time</h3>
// //               </div>
// //               <div className="bg-gray-50 rounded-lg p-4">
// //                 <p className="font-medium">{checkoutData.deliverySlot}</p>
// //                 <p className="text-sm text-gray-600">Estimated delivery</p>
// //               </div>
// //             </div>
// //           )}
// //         </div>
// //       </div>

// //       {/* Order Notes */}
// //       {checkoutData.orderNotes && (
// //         <div className="mt-6">
// //           <h3 className="font-medium mb-2">Delivery Instructions</h3>
// //           <div className="bg-gray-50 rounded-lg p-4">
// //             <p className="text-sm text-gray-700">{checkoutData.orderNotes}</p>
// //           </div>
// //         </div>
// //       )}

// //       {/* Security & Actions */}
// //       <div className="mt-6">
// //         <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
// //           <div className="flex items-center text-green-800">
// //             <Shield className="w-4 h-4 mr-2" />
// //             <span className="text-sm">Your order is secure. We protect your privacy and data.</span>
// //           </div>
// //         </div>

// //         <div className="flex justify-between items-center">
// //           <button
// //             onClick={onBack}
// //             disabled={loading}
// //             className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
// //           >
// //             Back to Payment
// //           </button>

// //           <div className="text-right">
// //             <p className="text-sm text-gray-600 mb-2">By placing order, you agree to our Terms & Conditions</p>
// //             {/* <button
// //               onClick={onPlaceOrder}
// //               disabled={loading}
// //               className="bg-kirana-green text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
// //             >
// //               {loading ? (
// //                 <>
// //                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
// //                   Placing Order...
// //                 </>
// //               ) : (
// //                 `Place Order - ₹${orderSummary.total.toFixed(2)}`
// //               )}
// //             </button> */}
// //             // src/components/checkout/ReviewStep.jsx (Updated)
// //             <button
// //               onClick={onPlaceOrder}
// //               disabled={loading}
// //               className="bg-kirana-green text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
// //             >
// //               {loading ? (
// //                 <>
// //                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
// //                   Processing...
// //                 </>
// //               ) : (
// //                 `Pay Now - ₹${orderSummary.total.toFixed(2)}` // ✅ Changed from "Place Order" to "Pay Now"
// //               )}
// //             </button>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // });

// // export default ReviewStep;













// // src/components/checkout/ReviewStep.jsx
// import React, { memo } from 'react';
// import { MapPin, CreditCard, Shield } from 'lucide-react';

// const ReviewStep = memo(({ cart, checkoutData, onBack, onPlaceOrder, loading }) => {
//   const paymentIcons = {
//     upi: '📱',
//     card: '💳', 
//     netbanking: '🏦'
//   };

//   return (
//     <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
//       <h2 className="text-xl font-semibold mb-6">Review Your Order</h2>

//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         <div>
//           <h3 className="font-medium mb-4">Order Details</h3>
          
//           <div className="bg-gray-50 rounded-lg p-4 mb-4">
//             {cart.items.map((item, index) => (
//               <div key={index} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-b-0">
//                 <div className="flex-1">
//                   <p className="font-medium text-sm">{item.productSnapshot?.name}</p>
//                   <p className="text-xs text-gray-600">Qty: {item.quantity} × ₹{item.priceAtAdd}</p>
//                 </div>
//                 <span className="font-medium text-sm">₹{(item.priceAtAdd * item.quantity).toFixed(2)}</span>
//               </div>
//             ))}
//           </div>

//           <div className="bg-gray-50 rounded-lg p-4">
//             <div className="flex justify-between py-1 text-sm">
//               <span>Subtotal</span>
//               <span>₹{cart.summary?.subtotal?.toFixed(2)}</span>
//             </div>
//             <div className="flex justify-between py-1 text-sm">
//               <span>Shipping</span>
//               <span>₹{cart.summary?.shipping?.toFixed(2)}</span>
//             </div>
//             <div className="flex justify-between py-1 text-sm">
//               <span>Tax</span>
//               <span>₹{cart.summary?.tax?.toFixed(2)}</span>
//             </div>
//             {cart.summary?.discount > 0 && (
//               <div className="flex justify-between py-1 text-sm text-green-600">
//                 <span>Discount</span>
//                 <span>-₹{cart.summary.discount.toFixed(2)}</span>
//               </div>
//             )}
//             <div className="border-t border-gray-200 pt-2">
//               <div className="flex justify-between font-semibold">
//                 <span>Total</span>
//                 <span>₹{cart.summary?.grandTotal?.toFixed(2)}</span>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div>
//           <div className="mb-6">
//             <div className="flex items-center mb-3">
//               <MapPin className="w-5 h-5 text-kirana-green mr-2" />
//               <h3 className="font-medium">Delivery Address</h3>
//             </div>
//             <div className="bg-gray-50 rounded-lg p-4">
//               <p className="font-medium">{checkoutData.selectedAddress?.name}</p>
//               <p className="text-sm text-gray-600">{checkoutData.selectedAddress?.line1}</p>
//               <p className="text-sm text-gray-600">
//                 {checkoutData.selectedAddress?.city}, {checkoutData.selectedAddress?.state} - {checkoutData.selectedAddress?.pincode}
//               </p>
//             </div>
//           </div>

//           <div className="mb-6">
//             <div className="flex items-center mb-3">
//               <CreditCard className="w-5 h-5 text-kirana-green mr-2" />
//               <h3 className="font-medium">Payment Method</h3>
//             </div>
//             <div className="bg-gray-50 rounded-lg p-4">
//               <div className="flex items-center">
//                 <span className="text-2xl mr-3">{paymentIcons[checkoutData.paymentMethod]}</span>
//                 <div>
//                   <p className="font-medium capitalize">{checkoutData.paymentMethod}</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="mt-6">
//         <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
//           <div className="flex items-center text-green-800">
//             <Shield className="w-4 h-4 mr-2" />
//             <span className="text-sm">Your order is secure</span>
//           </div>
//         </div>

//         <div className="flex justify-between items-center">
//           <button
//             onClick={onBack}
//             disabled={loading}
//             className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
//           >
//             Back to Payment
//           </button>
          
//           <button
//             onClick={onPlaceOrder}
//             disabled={loading}
//             className="bg-kirana-green text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 flex items-center"
//           >
//             {loading ? (
//               <>
//                 <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
//                 Processing...
//               </>
//             ) : (
//               `Pay Now - ₹${cart.summary?.grandTotal?.toFixed(2)}`
//             )}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// });

// export default ReviewStep;














// src/components/checkout/ReviewStep.jsx
import React from 'react';
import { Check, AlertCircle } from 'lucide-react';

const ReviewStep = ({ checkoutData, cart, onBack, onPayment, onCOD, loading, isRazorpayLoaded }) => {
  const isCOD = checkoutData.paymentMethod === 'cod';
  
  const canProceed = () => {
    if (!checkoutData.selectedAddress) return false;
    if (!checkoutData.paymentMethod) return false;
    if (!isRazorpayLoaded && !isCOD) return false;
    return true;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-semibold mb-2">Review Your Order</h2>
      <p className="text-gray-600 mb-6">👋 Please review your order details before payment</p>

      {/* Order Summary */}
      <div className="space-y-6">
        {/* Delivery Address */}
        <div>
          <h3 className="font-semibold mb-2">Delivery Address</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="font-medium">{checkoutData.selectedAddress?.name}</p>
            <p className="text-gray-600">{checkoutData.selectedAddress?.line1}</p>
            <p className="text-gray-600">
              {checkoutData.selectedAddress?.city}, {checkoutData.selectedAddress?.state} - {checkoutData.selectedAddress?.pincode}
            </p>
            <p className="text-gray-600">Phone: {checkoutData.selectedAddress?.phone}</p>
          </div>
        </div>

        {/* Payment Method */}
        <div>
          <h3 className="font-semibold mb-2">Payment Method</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="font-medium capitalize">
              {isCOD ? 'Cash on Delivery' : checkoutData.paymentMethod}
            </p>
            {!isCOD && (
              <p className="text-sm text-gray-600 mt-1">
                You will be redirected to secure payment gateway
              </p>
            )}
          </div>
        </div>

        {/* Delivery Slot */}
        {checkoutData.deliverySlot && (
          <div>
            <h3 className="font-semibold mb-2">Delivery Slot</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-600">{checkoutData.deliverySlot}</p>
            </div>
          </div>
        )}

        {/* Order Notes */}
        {checkoutData.orderNotes && (
          <div>
            <h3 className="font-semibold mb-2">Order Notes</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-600">{checkoutData.orderNotes}</p>
            </div>
          </div>
        )}

        {/* Security Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center text-blue-800">
            <Check className="w-4 h-4 mr-2" />
            <span className="text-sm">Your order and payment details are secure</span>
          </div>
        </div>

        {/* Razorpay Loading Warning */}
        {!isRazorpayLoaded && !isCOD && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center text-yellow-800">
              <AlertCircle className="w-4 h-4 mr-2" />
              <span className="text-sm">Payment gateway is loading. Please wait...</span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-8">
        <button
          onClick={onBack}
          disabled={loading}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Back to Payment
        </button>
        
        {isCOD ? (
          <button
            onClick={onCOD}
            disabled={loading || !canProceed()}
            className="bg-kirana-green text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Placing Order...' : 'Place COD Order'}
          </button>
        ) : (
          <button
            onClick={onPayment}
            disabled={loading || !canProceed()}
            className="bg-kirana-green text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Proceed to Payment'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ReviewStep;