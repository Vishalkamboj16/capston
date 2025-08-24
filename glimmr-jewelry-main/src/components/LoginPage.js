import React, { useState } from "react"; // 1. Import useState
import { FaUser, FaLock } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext"; // 2. Import the useAuth hook

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth(); // 3. Get the login function from our context

  // 4. Set up state for form data, loading, and errors
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Destructure for easier access in the form
  const { email, password } = formData;

  // 5. A single handler to update our form state
  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 6. Update the handler to call the backend via context
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(''); // Clear previous errors
    try {
      // The login function from our context handles the API call and state updates
      await login(email, password);
      navigate("/"); // Navigate to homepage on successful login
    } catch (err) {
      // Set the error message from the server's response
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false); // Stop loading state whether it succeeded or failed
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-pink-100 to-pink-200 transition-all duration-500">
      <div className="backdrop-blur-lg bg-white/70 shadow-2xl rounded-3xl px-10 py-12 w-[90%] max-w-[400px] border border-pink-200">
        <h2 className="text-4xl font-extrabold text-center bg-gradient-to-r from-pink-500 to-orange-500 text-transparent bg-clip-text mb-8 tracking-wide">
          ✨ Welcome to GLIMMR
        </h2>

        <form onSubmit={handleLogin} className="space-y-6 animate-fadeIn">
          {/* Email Field - Changed from Username to match backend */}
          <div className="flex items-center bg-pink-100 rounded-full px-5 py-3 shadow-inner focus-within:ring-2 focus-within:ring-pink-400">
            <FaUser className="text-pink-500 mr-3" />
            <input
              type="email" // Changed to email
              placeholder="Email" // Changed placeholder
              name="email" // 7. Add name attribute
              value={email} // Bind to state
              onChange={onChange} // Handle changes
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
              name="password" // 7. Add name attribute
              value={password} // Bind to state
              onChange={onChange} // Handle changes
              className="bg-transparent outline-none w-full text-sm placeholder:text-gray-500 text-black"
              required
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-500 to-orange-500 text-white py-3 rounded-full font-semibold shadow-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading} // 8. Disable button while loading
          >
            {loading ? 'Logging In...' : 'Log In'} {/* Show loading text */}
          </button>
        </form>

        {/* 9. Display error message if it exists */}
        {error && (
          <p className="text-center text-sm text-red-600 mt-4 bg-red-100 p-2 rounded-md">
            {error}
          </p>
        )}

        <p className="text-center text-sm text-gray-600 mt-8">
          New here?{" "}
          <span
            onClick={() => navigate("/register")}
            className="text-pink-600 font-medium cursor-pointer hover:underline"
          >
            Create an account
          </span>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;