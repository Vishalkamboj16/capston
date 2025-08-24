// src/components/Navbar.js

// 1. ADD `useEffect`, `useNavigate`, `useAuth`, and `FaSignOutAlt`
import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  FaRegHeart,
  FaUser,
  FaShoppingBag,
  FaSun,
  FaMoon,
  FaBars,
  FaTimes,
  FaSignOutAlt, // <-- Added for logout
} from "react-icons/fa";
import { PiDiamondsFour, PiStorefront } from "react-icons/pi";
// BiMicrophone is not used, so it can be removed if you wish.
import { BiMicrophone } from "react-icons/bi";

const Navbar = () => {
  // 2. GET DYNAMIC DATA FROM THE AUTH CONTEXT
  const { isAuthenticated, user, logout, cartItemCount } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  
  // 3. ENHANCE DARK MODE TO BE APP-WIDE AND PERSISTENT
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("darkMode") === "true"
  );

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("darkMode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("darkMode", "false");
    }
  }, [darkMode]);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const toggleDarkMode = () => setDarkMode(!darkMode);

  // 4. CREATE A LOGOUT HANDLER
  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  // This structure remains the same as your original code
  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Earrings", path: "/earrings" },
    { name: "Recommendations", path: "/recommendation" },
    { name: "Cart", path: "/cart" },
  ];

  return (
    <nav
      // Enhanced with dark mode classes and a blurred background effect
      className={`transition-all duration-300 z-50 w-full fixed top-0 left-0 shadow-md px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-md text-[#71171c] dark:text-white`}
    >
      <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
        {/* Logo (wrapped in a Link for better practice) */}
        <Link to="/" className="text-3xl font-extrabold tracking-wide italic bg-gradient-to-r from-[#ff7096] to-[#ffc069] text-transparent bg-clip-text drop-shadow-md hover:tracking-widest transition-all duration-300">
          GLIMMR
        </Link>

        {/* Hamburger Icon */}
        <div className="lg:hidden text-2xl cursor-pointer" onClick={toggleMenu}>
          {menuOpen ? <FaTimes /> : <FaBars />}
        </div>

        {/* Links (Desktop) */}
        <div className="hidden lg:flex items-center gap-8 text-lg">
          {navLinks.map((link) => (
            <NavLink key={link.name} to={link.path} className={({ isActive }) => `hover:text-pink-500 transition ${ isActive ? "font-bold text-pink-600 dark:text-pink-400" : "" }`}>
              {link.name}
            </NavLink>
          ))}
          {/* 5. DYNAMICALLY SHOW LOGIN OR USER PROFILE/LOGOUT */}
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <Link to="/profile" title="Profile" className="flex items-center gap-2 hover:text-pink-500">
                <FaUser className="text-xl" />
              </Link>
              <button onClick={handleLogout} title="Logout">
                <FaSignOutAlt className="hover:text-red-500 transition" />
              </button>
            </div>
          ) : (
            <NavLink to="/login">
              <FaUser className="text-xl hover:text-pink-500 transition" title="Login" />
            </NavLink>
          )}
        </div>

        {/* Right Icons (This section had no links in your original code, now it does) */}
        <div className="hidden lg:flex items-center gap-6 text-xl">
          <div className="relative group cursor-pointer">
            <PiDiamondsFour className="hover:text-pink-600 transition" title="Jewellery" />
            <div className="absolute top-8 left-[-20px] bg-white text-[#71171c] shadow-xl rounded-lg py-2 px-4 hidden group-hover:block z-10 text-sm">
              <div className="hover:text-pink-500 transition">Rings</div>
              <div className="hover:text-pink-500 transition">Necklaces</div>
              <div className="hover:text-pink-500 transition">Earrings</div>
            </div>
          </div>
          <PiStorefront className="cursor-pointer hover:text-pink-500 transition" title="Store" />
          {/* 6. MAKE WISHLIST ICON A LINK */}
          <Link to="/wishlist" title="Wishlist">
            <FaRegHeart className="cursor-pointer hover:text-pink-500 transition" />
          </Link>
          {/* 7. MAKE CART BADGE DYNAMIC */}
          <Link to="/cart" className="relative">
            <FaShoppingBag className="cursor-pointer hover:text-pink-500 transition" title="Cart" />
            {isAuthenticated && cartItemCount > 0 && (
              <span className="absolute top-[-8px] right-[-10px] text-white bg-[#ff7096] rounded-full text-xs w-5 h-5 flex items-center justify-center animate-pulse">
                {cartItemCount}
              </span>
            )}
          </Link>
          <button onClick={toggleDarkMode} className="focus:outline-none hover:scale-110 transition">
            {darkMode ? <FaSun title="Light Mode" /> : <FaMoon title="Dark Mode" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className={`lg:hidden mt-4 p-4 rounded-lg shadow-md bg-white dark:bg-[#2a2a2a] flex flex-col gap-4 text-lg`}>
          {navLinks.map((link) => (
            <NavLink key={link.name} to={link.path} onClick={() => setMenuOpen(false)} className={({ isActive }) => `hover:text-pink-500 transition ${ isActive ? "font-semibold underline underline-offset-4" : "" }`}>
              {link.name}
            </NavLink>
          ))}
          {/* 8. MAKE MOBILE MENU DYNAMIC */}
          {isAuthenticated ? (
            <>
              <hr className="border-gray-300 dark:border-gray-600"/>
              <NavLink to="/profile" onClick={toggleMenu} className="flex items-center gap-2"><FaUser/>Profile</NavLink>
              <NavLink to="/wishlist" onClick={toggleMenu} className="flex items-center gap-2"><FaRegHeart/>Wishlist</NavLink>
              <button onClick={handleLogout} className="text-left flex items-center gap-2 hover:text-red-500 transition">
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" onClick={() => setMenuOpen(false)} className="hover:text-pink-500 transition">
              <FaUser className="inline mr-2" /> Login
            </NavLink>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;