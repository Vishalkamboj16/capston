import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { FiHeart, FiShoppingBag, FiStar, FiCheck, FiSearch } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from '../api';
import toast from 'react-hot-toast';

const NecklaceGallery = () => {
  // --- UI STATE ---
  const [darkMode, setDarkMode] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceRange, setPriceRange] = useState(10000);
  const [sortBy, setSortBy] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [hoveredItem, setHoveredItem] = useState(null);

  // --- DATA STATE ---
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const observer = useRef(); // For observing the last element

  // --- CONTEXT & NAVIGATION ---
  const { isAuthenticated, cart, addToCart } = useAuth();
  const navigate = useNavigate();
  
  // --- CATEGORIES ---
  const categories = ["All", "Chokers", "Pendants", "Chains", "Layered", "Beaded", "Statement", "Kundan", "Pearls", "Minimalist"];

  // --- DATA FETCHING LOGIC ---
  const fetchData = useCallback(async (page) => {
    setLoading(true);
    try {
      const params = {
        category: selectedCategory === "All" ? undefined : selectedCategory,
        maxPrice: priceRange,
        sortBy: sortBy || undefined,
        search: searchTerm || undefined,
        page,
        limit: 10,
      };

      const res = await api.get('/products/necklaces', { params });

      // If it's page 1, replace products. Otherwise, append.
      setProducts(prev => (page === 1 ? res.data.products : [...prev, ...res.data.products]));
      
      setPagination({
          page: res.data.page,
          pages: res.data.pages,
          total: res.data.total
      });

      if (isAuthenticated && page === 1) { // Only fetch full wishlist on initial load
        const wishlistRes = await api.get('/wishlist');
        setWishlist(wishlistRes.data.products || []);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
      toast.error("Could not load products.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, selectedCategory, priceRange, sortBy, searchTerm]);

  // --- EFFECT TO TRIGGER DATA FETCHING ON FILTER CHANGE ---
  useEffect(() => {
    // Reset products and fetch page 1 when filters change
    setProducts([]);
    fetchData(1);
  }, [selectedCategory, priceRange, sortBy, searchTerm]); // Dependency on filters, not on fetchData

  // --- INFINITE SCROLL LOGIC ---
  const lastProductElementRef = useCallback(node => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      // If the last element is visible and there are more pages to load
      if (entries[0].isIntersecting && pagination.page < pagination.pages) {
        fetchData(pagination.page + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, pagination, fetchData]);


  // --- HANDLER FUNCTIONS ---
  const isItemInCart = (productId) => cart?.items?.some(item => item.product._id === productId);
  const isItemInWishlist = (productId) => wishlist.includes(productId);

  const handleAddToCartClick = async (productId) => {
    if (!isAuthenticated) {
      toast.error("Please log in to add items to your cart.");
      navigate("/login");
      return;
    }
    if (isItemInCart(productId)) {
      toast("This item is already in your cart.", { icon: '🛒' });
      return;
    }
    const loadingToast = toast.loading('Adding to cart...');
    try {
      await addToCart(productId, 1);
      toast.success("Item added to cart!", { id: loadingToast });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add item.", { id: loadingToast });
    }
  };

  const handleWishlistToggle = async (productId) => {
    if (!isAuthenticated) {
      toast.error("Please log in to manage your wishlist.");
      navigate("/login");
      return;
    }
    const inWishlist = isItemInWishlist(productId);
    const loadingToast = toast.loading(inWishlist ? 'Removing...' : 'Adding...');
    try {
      if (inWishlist) {
        await api.delete(`/wishlist/${productId}`);
        setWishlist(prev => prev.filter(id => id !== productId));
        toast.success("Removed from wishlist!", { id: loadingToast });
      } else {
        await api.post('/wishlist', { productId });
        setWishlist(prev => [...prev, productId]);
        toast.success("Added to wishlist!", { id: loadingToast });
      }
    } catch (error) {
      toast.error("Failed to update wishlist.", { id: loadingToast });
      console.error("Wishlist toggle error:", error);
    }
  };

  return (
    <div
      className={`${
        darkMode
          ? "bg-gradient-to-br from-gray-900 via-purple-900 to-black text-white"
          : "bg-gradient-to-br from-pink-50 via-rose-50 to-purple-100 text-gray-900"
      } min-h-screen py-16 px-6 sm:px-12 transition-all duration-500`}
    >
      {/* Header Section */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
        <h2 className="text-5xl sm:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-yellow-500 mb-4">
          ✨ Luxury Necklaces Collection
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Discover our exquisite collection of handcrafted necklaces
        </p>
      </motion.div>

      {/* Enhanced Filters Section */}
      <div className="rounded-2xl p-6 mb-12 backdrop-blur-md shadow-xl bg-gradient-to-br from-white/70 to-white/30 dark:from-[#1e1e2e]/60 dark:to-[#2a2a40]/30 border border-white/30 dark:border-gray-700">
        <div className="relative mb-6">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 rounded-full bg-gray-200 dark:bg-gray-700 border-none focus:ring-2 focus:ring-pink-500" />
        </div>
        <div className="flex flex-wrap gap-6 justify-between items-center">
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <motion.button key={category} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setSelectedCategory(category)} className={`px-4 py-2 rounded-full transition-all ${ selectedCategory === category ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg" : "bg-gray-200 dark:bg-gray-700 hover:bg-pink-200" }`}>
                {category}
              </motion.button>
            ))}
          </div>
          <div className="flex flex-col md:flex-row gap-6 items-center">
            <div className="w-full md:w-64">
              <label className="block font-semibold text-sm mb-2">Max Price: <span className="text-pink-600 dark:text-pink-300">₹{priceRange}</span></label>
              <input type="range" min="1000" max="10000" value={priceRange} onChange={(e) => setPriceRange(e.target.value)} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-pink-500" />
            </div>
            <div className="w-full md:w-48">
              <label className="block font-semibold text-sm mb-2">Sort By:</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full p-2 rounded-lg bg-gray-200 dark:bg-gray-700 border-none focus:ring-2 focus:ring-pink-500">
                  <option value="">Newest</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
              </select>
            </div>
          </div>
          <motion.label className="flex items-center space-x-3 cursor-pointer" whileHover={{ scale: 1.05 }}>
            <span className="text-sm font-medium">{darkMode ? "Dark" : "Light"} Mode</span>
            <div className="relative">
              <input type="checkbox" checked={darkMode} onChange={() => setDarkMode(!darkMode)} className="sr-only"/>
              <div className={`w-14 h-7 rounded-full px-1 flex items-center ${ darkMode ? "bg-pink-500" : "bg-gray-300"}`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${ darkMode ? "translate-x-7" : "" }`}/>
              </div>
            </div>
          </motion.label>
        </div>
      </div>

      {/* Products Grid */}
      <motion.div layout className="grid gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((product, idx) => {
            const isInCart = isItemInCart(product._id);
            const inWishlist = isItemInWishlist(product._id);
            
            // Connect the ref to the last element in the grid
            const isLastElement = products.length === idx + 1;

            return (
              <motion.div ref={isLastElement ? lastProductElementRef : null} key={product._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} whileHover={{ y: -10 }} onHoverStart={() => setHoveredItem(idx)} onHoverEnd={() => setHoveredItem(null)} className="rounded-2xl border shadow-xl overflow-hidden backdrop-blur-md bg-gradient-to-br from-white/70 to-white/30 dark:from-[#1e1e2e]/60 dark:to-[#2a2a40]/30 border-white/30 dark:border-gray-700">
                <div className="relative">
                  <img src={product.img} alt={product.name} className="w-full h-56 object-cover" />
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: hoveredItem === idx ? 1 : 0 }} className="absolute inset-0 bg-black/40 flex items-center justify-center gap-4">
                    <motion.button whileHover={{ scale: 1.2 }} onClick={() => handleWishlistToggle(product._id)} className="p-2 bg-white rounded-full text-pink-500 hover:bg-pink-500 hover:text-white transition-all" title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}>
                      <FiHeart size={20} fill={inWishlist ? 'currentColor' : 'none'} />
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.2 }} onClick={() => handleAddToCartClick(product._id)} className={`p-2 bg-white rounded-full transition-all ${ isInCart ? 'text-green-500 hover:bg-green-500 hover:text-white cursor-not-allowed' : 'text-pink-500 hover:bg-pink-500 hover:text-white' }`} title={isInCart ? "In Cart" : "Add to Cart"} disabled={isInCart}>
                      {isInCart ? <FiCheck size={20} /> : <FiShoppingBag size={20} />}
                    </motion.button>
                  </motion.div>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold">{product.name}</h3>
                    <div className="flex items-center text-yellow-500"><FiStar className="inline mr-1" /><span>{product.rating}</span></div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{product.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-pink-600 dark:text-pink-400">₹{product.price}</span>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full flex items-center gap-2 shadow-lg hover:shadow-xl transition-shadow">
                      <FiShoppingBag />
                      Try in AR
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )
          })}
      </motion.div>
      
      {/* --- Loading and End of List Indicators --- */}
      <div className="text-center py-8">
        {loading && <p className="col-span-full text-lg animate-pulse">Loading more necklaces...</p>}
        {!loading && products.length === 0 && <p className="col-span-full text-lg">No products found matching your criteria.</p>}
        {!loading && pagination.page >= pagination.pages && products.length > 0 && <p className="col-span-full text-lg text-gray-500">You've seen all the necklaces!</p>}
      </div>

    </div>
  );
};

export default NecklaceGallery;