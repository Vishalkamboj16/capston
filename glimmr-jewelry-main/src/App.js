// src/App.js

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// --- CONTEXT PROVIDER ---
import { AuthProvider } from './contexts/AuthContext'; 

// --- PAGE & LAYOUT COMPONENTS ---
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './components/Home';
// Assuming EarringGallery is a major page-like component
import EarringGallery from './components/EarringsCollection'; 
import EthnicRecommendation from './components/EthnicRecommendation';
// Assuming these are all in a 'pages' directory for better structure
import CartPage from './components/CartPage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import WishlistPage from './components/WishlistPage';
import  NecklaceGallery from './components/NecklaceCollection';

function App() {
  return (
    // AuthProvider MUST be the outermost component to provide context to all other components.
    <AuthProvider>
      <BrowserRouter>
        {/* The main container with background colors */}
        <div className="min-h-screen bg-[#fdf8f6] text-gray-800 dark:bg-[#1a1a1a] dark:text-white transition-colors duration-300">
          
          {/* Navbar will be displayed on every page */}
          <Navbar />

          <main className="pt-16"> {/* Add padding-top to prevent content from hiding behind the fixed Navbar */}
            <Routes>
              {/* All routes are now correctly nested inside the AuthProvider and BrowserRouter */}
              <Route path="/" element={<Home />} />
              <Route path="/earrings" element={<EarringGallery />} />
              <Route path="/recommendation" element={<EthnicRecommendation />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/necklaces" element={<NecklaceGallery />} />
              {/* You can add a 404 Not Found page here as well */}
              {/* <Route path="*" element={<NotFoundPage />} /> */}
            </Routes>
          </main>

          {/* Footer will be displayed on every page */}
          <Footer />

        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;