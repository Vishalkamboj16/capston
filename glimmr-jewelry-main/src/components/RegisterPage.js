import React, { useState } from "react";
import { FaUser, FaLock, FaEnvelope } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import api from "../api"; // 1. Import our pre-configured axios instance

const RegisterPage = () => {
  const navigate = useNavigate();
  // 2. We remove the useAuth hook as we will make the API call directly
  // const { register } = useAuth(); 

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { name, email, password } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // 3. This is the new API call logic using axios (via our 'api' instance)
    try {
      // The payload must match what the backend expects
      const payload = { name, email, password };
      
      // Make the POST request to the /auth/register endpoint
      await api.post('/auth/register', payload);

      // If the request succeeds, show a success message and redirect
      alert("Registration successful! Please log in.");
      navigate("/login");

    } catch (err) {
      // If the request fails, set the error message from the server's response
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      // No matter what, stop the loading state
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-pink-100 to-pink-200 transition-all duration-500">
      <div className="backdrop-blur-lg bg-white/70 shadow-2xl rounded-3xl px-10 py-12 w-[90%] max-w-[400px] border border-pink-200">
        <h2 className="text-4xl font-extrabold text-center bg-gradient-to-r from-pink-500 to-orange-500 text-transparent bg-clip-text mb-8 tracking-wide">
          ✨ Join GLIMMR
        </h2>

        <form onSubmit={handleRegister} className="space-y-6 animate-fadeIn">
          {/* All the JSX below is correct and does not need to change. */}
          {/* It is already set up to work with the 'loading' and 'error' state. */}

          {/* Username Field */}
          <div className="flex items-center bg-pink-100 rounded-full px-5 py-3 shadow-inner focus-within:ring-2 focus-within:ring-pink-400">
            <FaUser className="text-pink-500 mr-3" />
            <input
              type="text"
              placeholder="Username"
              name="name"
              value={name}
              onChange={onChange}
              className="bg-transparent outline-none w-full text-sm placeholder:text-gray-500 text-black"
              required
            />
          </div>

          {/* Email Field */}
          <div className="flex items-center bg-pink-100 rounded-full px-5 py-3 shadow-inner focus-within:ring-2 focus-within:ring-pink-400">
            <FaEnvelope className="text-pink-500 mr-3" />
            <input
              type="email"
              placeholder="Email Address"
              name="email"
              value={email}
              onChange={onChange}
              className="bg-transparent outline-none w-full text-sm placeholder:text-gray-500 text-black"
              required
            />
          </div>

          {/* Password Field */}
          <div className="flex items-center bg-pink-100 rounded-full px-5 py-3 shadow-inner focus-within:ring-2 focus-within:ring-pink-400">
            <FaLock className="text-pink-500 mr-3" />
            <input
              type="password"
              placeholder="Password"
              name="password"
              value={password}
              onChange={onChange}
              className="bg-transparent outline-none w-full text-sm placeholder:text-gray-500 text-black"
              required
            />
          </div>

          {/* Register Button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-500 to-orange-500 text-white py-3 rounded-full font-semibold shadow-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {error && (
          <p className="text-center text-sm text-red-600 mt-4 bg-red-100 p-2 rounded-md">
            {error}
          </p>
        )}

        <p className="text-center text-sm text-gray-600 mt-8">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-pink-600 font-medium cursor-pointer hover:underline"
          >
            Log In
          </span>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;