// src/contexts/AuthContext.js

import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import api from '../api';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  // --- AUTH STATE ---
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token')); // Use function to read only once
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  // --- CART STATE ---
  const [cart, setCart] = useState(null);

  // --- DERIVED STATE (No separate state needed for cartItemCount) ---
  // This value is now calculated directly from the 'cart' state, ensuring it's always in sync.
  const cartItemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  // --- CART MANAGEMENT FUNCTIONS ---
  const fetchCart = useCallback(async () => {
    if (token) {
      try {
        const { data } = await api.get('/cart');
        setCart(data);
      } catch (error) {
        // A 404 error from the backend means the user has an account but no cart yet. This is normal.
        if (error.response && error.response.status === 404) {
          setCart({ items: [] }); // Set an empty cart
        } else {
          console.error("Could not fetch cart:", error);
          // For other errors, we might want to clear the cart to prevent showing stale data.
          setCart(null); 
        }
      }
    } else {
      // If there's no token, ensure the cart is cleared.
      setCart(null);
    }
  }, [token]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) throw new Error("User not authenticated");
    try {
      const { data } = await api.post('/cart', { productId, quantity });
      // Update the global cart state with the fresh data from the server.
      setCart(data);
    } catch (error) {
      // Re-throw the error so the component can handle it (e.g., show a toast notification).
      throw error;
    }
  };

  const removeFromCart = async (productId) => {
    if (!isAuthenticated) throw new Error("User not authenticated");
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCart(data);
    } catch (error) {
      throw error;
    }
  };
  
  // --- PAYMENT FUNCTION ---
  const createCheckoutSession = async () => {
    if (!isAuthenticated) throw new Error("User not authenticated");
    try {
        const { data } = await api.post('/payment/create-checkout-session');
        return data.url; 
    } catch (error) {
        throw error;
    }
  };

  // --- AUTH MANAGEMENT ---
  useEffect(() => {
    const loadUserFromToken = async () => {
      if (token) {
        try {
          // Set the Authorization header for this initial load
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const res = await api.get('/auth/profile');
          setUser(res.data);
          setIsAuthenticated(true);
          await fetchCart(); // Fetch the cart after user is successfully loaded
        } catch (error) {
          console.error('Session expired or invalid. Logging out.', error);
          // Explicitly call logout to clear everything
          logout();
        }
      }
      setIsLoading(false);
    };
    loadUserFromToken();
  }, [token, fetchCart]); // We still need fetchCart here

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setToken(res.data.token); // This will trigger the useEffect to load user and cart
    setIsAuthenticated(true);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization']; // Clean up axios headers
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setCart(null); // Clear cart on logout
  };

  // Register doesn't need to be in the context, but it's fine here.
  const register = async (name, email, password) => {
    return await api.post('/auth/register', { name, email, password });
  };

  // The value object provided to all children components
  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    register,
    login,
    logout,
    cart,
    cartItemCount, // Provide the derived state
    addToCart,
    removeFromCart,
    fetchCart,
    createCheckoutSession
  };

  return (
    <AuthContext.Provider value={value}>
      {/* Prevents rendering children until the initial auth check is complete */}
      {!isLoading && children}
    </AuthContext.Provider>
  );
};