// src/pages/CartPage.js

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaTrashAlt } from "react-icons/fa";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from 'react-hot-toast';

const CartPage = () => {
  // 1. GET CART DATA AND FUNCTIONS FROM AUTHCONTEXT
  // No more useState for cartItems! The single source of truth is now the context.
  const { cart, removeFromCart, createCheckoutSession, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // 2. CREATE A HANDLER FOR REMOVING ITEMS
  const handleRemoveFromCart = async (productId) => {
    const loadingToast = toast.loading('Removing item...');
    try {
      // The removeFromCart function in the context will handle the API call and state update.
      await removeFromCart(productId);
      toast.success('Item removed from cart!', { id: loadingToast });
    } catch (error) {
      toast.error('Failed to remove item.', { id: loadingToast });
      console.error("Remove from cart error:", error);
    }
  };

  // 3. CREATE A HANDLER FOR THE CHECKOUT PROCESS
  const handleCheckout = async () => {
    if (!cart || cart.items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setIsCheckingOut(true);
    const loadingToast = toast.loading('Redirecting to checkout...');

    try {
      // This function in the context will call our backend to create a Stripe session.
      const checkoutUrl = await createCheckoutSession();
      
      // Redirect the user to the Stripe-hosted checkout page.
      window.location.href = checkoutUrl;
      toast.dismiss(loadingToast);
    } catch (error) {
      setIsCheckingOut(false);
      toast.error('Could not proceed to checkout. Please try again.', { id: loadingToast });
      console.error("Checkout error:", error);
    }
  };

  // 4. CALCULATE TOTALS FROM THE CONTEXT CART
  // Note: The total price should ideally come from the backend for security.
  // But for UI purposes, calculating it here is fine.
  const getTotalPrice = () => {
    if (!cart || !cart.items) return '0.00';
    return cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0).toFixed(2);
  };

  const getTotalItems = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  };

  // 5. HANDLE UI STATES: LOADING, NOT AUTHENTICATED, EMPTY CART
  if (isLoading) {
    return <div className="min-h-screen flex justify-center items-center"><p>Loading Your Cart...</p></div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center text-center px-6">
        <h2 className="text-2xl font-bold mb-4">Please Log In</h2>
        <p className="text-gray-600 mb-6">You need to be logged in to view your shopping cart.</p>
        <button onClick={() => navigate('/login')} className="px-6 py-2 bg-pink-600 text-white rounded-lg">
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 py-10 bg-gradient-to-b from-[#fbe4ec] via-[#f7d8e4] to-[#fef6f9] text-[#3b0a26]">
      <motion.h1 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="text-4xl font-extrabold mb-10 mt-10 text-center drop-shadow-sm">
        Your Shopping Cart
      </motion.h1>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {cart && cart.items.length > 0 ? (
            cart.items.map((item, index) => (
              <motion.div
                key={item.product._id} // Use the unique product ID from the database
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-5 flex flex-col md:flex-row items-center justify-between gap-4 hover:shadow-xl transition duration-300"
              >
                {/* Use populated data from the backend */}
                <img src={item.product.img} alt={item.product.name} className="w-32 h-32 object-cover rounded-xl border border-gray-100" />
                <div className="flex-1 text-left">
                  <h3 className="text-lg font-semibold text-[#71171c]">{item.product.name}</h3>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
                <div className="text-lg font-bold text-[#3b0a26]">₹{(item.product.price * item.quantity).toFixed(2)}</div>
                <FaTrashAlt
                  className="text-red-400 cursor-pointer hover:text-red-600 transition"
                  onClick={() => handleRemoveFromCart(item.product._id)}
                />
              </motion.div>
            ))
          ) : (
            <div className="text-center py-10 bg-white rounded-2xl shadow-lg">
              <p className="text-gray-600 text-lg">Your cart is empty 😔</p>
              <button onClick={() => navigate('/earrings')} className="mt-4 px-6 py-2 bg-pink-100 text-pink-700 rounded-lg">
                Continue Shopping
              </button>
            </div>
          )}
        </div>

        {/* Summary */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }} 
          animate={{ opacity: 1, x: 0 }} 
          className="bg-white rounded-2xl p-6 shadow-xl sticky top-24 h-fit">
          <h2 className="text-2xl font-bold text-[#71171c] mb-4">Order Summary</h2>
          <div className="space-y-3 text-gray-700">
            <div className="flex justify-between">
              <span>Total Items:</span>
              <span className="font-semibold">{getTotalItems()}</span>
            </div>
            <div className="flex justify-between font-bold text-lg">
              <span>Total Price:</span>
              <span>₹{getTotalPrice()}</span>
            </div>
          </div>
          <button
            onClick={handleCheckout}
            disabled={isCheckingOut || !cart || cart.items.length === 0}
            className="mt-6 w-full py-3 bg-gradient-to-r from-[#71171c] to-[#b5284f] text-white font-semibold rounded-full hover:opacity-90 transition shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCheckingOut ? 'Processing...' : 'Proceed to Checkout'}
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default CartPage;