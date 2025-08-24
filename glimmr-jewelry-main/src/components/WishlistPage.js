// src/pages/WishlistPage.js

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { FaTrashAlt } from "react-icons/fa";
import { FiHeart, FiShoppingBag } from "react-icons/fi";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api";
import toast from 'react-hot-toast';

const WishlistPage = () => {
  // 1. STATE MANAGEMENT
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 2. GET AUTH & CART FUNCTIONS FROM CONTEXT
  const { isAuthenticated, isLoading: isAuthLoading, addToCart, cart } = useAuth();
  const navigate = useNavigate();

  // 3. DATA FETCHING LOGIC
  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // The backend should populate the product details for each ID
      const { data } = await api.get('/wishlist');
      setWishlistItems(data.products || []);
    } catch (error) {
      toast.error("Could not load your wishlist.");
      console.error("Fetch wishlist error:", error);
    }
    setLoading(false);
  }, [isAuthenticated]);

  useEffect(() => {
    // We only fetch data if the initial authentication check is complete
    if (!isAuthLoading) {
      fetchWishlist();
    }
  }, [isAuthLoading, fetchWishlist]);

  // 4. HANDLER FUNCTIONS
  const handleRemoveFromWishlist = async (productId) => {
    const loadingToast = toast.loading('Removing from wishlist...');
    try {
      await api.delete(`/wishlist/${productId}`);
      // Update the local state for an instant UI change
      setWishlistItems(prevItems => prevItems.filter(item => item._id !== productId));
      toast.success('Item removed from wishlist!', { id: loadingToast });
    } catch (error) {
      toast.error('Failed to remove item.', { id: loadingToast });
      console.error("Remove from wishlist error:", error);
    }
  };

  const isItemInCart = (productId) => cart?.items?.some(item => item.product._id === productId);

  const handleMoveToCart = async (productId) => {
    if (isItemInCart(productId)) {
      toast("This item is already in your cart.", { icon: '🛒' });
      return;
    }
    
    // Add to cart first
    await addToCart(productId, 1);
    toast.success("Item moved to cart!");

    // Then remove from wishlist
    await handleRemoveFromWishlist(productId);
  };

  // 5. UI STATES: LOADING, NOT AUTHENTICATED, EMPTY WISHLIST
  if (isAuthLoading) {
    return <div className="min-h-screen flex justify-center items-center"><p>Loading Your Wishlist...</p></div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center text-center px-6">
        <h2 className="text-2xl font-bold mb-4">Please Log In</h2>
        <p className="text-gray-600 mb-6">You need to be logged in to view your wishlist.</p>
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
        className="text-4xl font-extrabold mb-10 mt-10 text-center drop-shadow-sm flex items-center justify-center gap-3">
        <FiHeart className="text-pink-500" /> Your Wishlist
      </motion.h1>

      <div className="max-w-4xl mx-auto space-y-6">
        {loading ? (
          <p className="text-center text-lg animate-pulse">Loading items...</p>
        ) : wishlistItems.length > 0 ? (
          wishlistItems.map((item, index) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-5 flex flex-col sm:flex-row items-center justify-between gap-4 hover:shadow-xl transition duration-300"
            >
              <img src={item.img} alt={item.name} className="w-32 h-32 object-cover rounded-xl border border-gray-100" />
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-lg font-semibold text-[#71171c]">{item.name}</h3>
                <p className="text-lg font-bold text-[#3b0a26] mt-1">₹{item.price.toFixed(2)}</p>
              </div>
              
              <div className="flex items-center gap-4 mt-4 sm:mt-0">
                <button
                  onClick={() => handleMoveToCart(item._id)}
                  disabled={isItemInCart(item._id)}
                  className="px-4 py-2 bg-pink-500 text-white font-semibold rounded-lg shadow-md hover:bg-pink-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  title="Move to Cart"
                >
                  <FiShoppingBag /> {isItemInCart(item._id) ? "In Cart" : "Move to Cart"}
                </button>
                <FaTrashAlt
                  className="text-red-400 cursor-pointer hover:text-red-600 transition w-6 h-6"
                  onClick={() => handleRemoveFromWishlist(item._id)}
                  title="Remove from Wishlist"
                />
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-10 bg-white rounded-2xl shadow-lg">
            <p className="text-gray-600 text-lg">Your wishlist is empty 😔</p>
            <p className="text-gray-500 text-sm mt-1">Add your favorite items to see them here.</p>
            <button onClick={() => navigate('/earrings')} className="mt-4 px-6 py-2 bg-pink-100 text-pink-700 rounded-lg">
              Discover Products
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;