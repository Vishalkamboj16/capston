// import React, { useState, useEffect, useRef } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   Heart, Share2, Download, Info, Camera, BookOpen, Upload, Loader, AlertCircle, Image as ImageIcon
// } from "lucide-react";
// import toast from 'react-hot-toast';
// import axios from 'axios'; // Import axios
// // ✅ STEP 1: Import all seven of your local images
// import jhumkaImage1 from './images/fotor-ai-202508230486.jpg';
// import jhumkaImage2 from './images/fotor-ai-2025082304811.jpg';
// import jhumkaImage3 from './images/fotor-ai-2025082304826.jpg';
// import jhumkaImage4 from './images/fotor-ai-2025082304920.jpg';
// import jhumkaImage5 from './images/fotor-ai-2025082304936.jpg';
// import jhumkaImage6 from './images/fotor-ai-2025082305015.jpg';
// import jhumkaImage7 from './images/fotor-ai-2025082305032.jpg';

// // ✅ STEP 2: Update the outfitImages object to use the imported variables only in the 'jhumkas' array
// const outfitImages = {
//  // Kept empty as per request
//   jhumkas: [
//     jhumkaImage1,
//     jhumkaImage2,
//     jhumkaImage3,
//     jhumkaImage4,
//     jhumkaImage5,
//     jhumkaImage6,
//     jhumkaImage7,
//   ],  studs: [],
//   hoops: [], // Kept empty as per request
// };

// const styleDescriptions = {
//   studs: "Perfect for both traditional and modern outfits. Ideal for formal events and daily wear.",
//   jhumkas: "Traditional Indian earrings that complement ethnic wear beautifully. Best for festivals and weddings.",
//   hoops: "Versatile and chic, suitable for both casual and formal occasions. A must-have accessory.",
// };

// const pageVariants = {
//   initial: { opacity: 0, y: 30 },
//   in: { opacity: 1, y: 0 },
//   out: { opacity: 0, y: -30 },
// };

// const EthnicRecommendation = () => {
//   // --- STATE MANAGEMENT ---
//   const [mode, setMode] = useState('guide'); // 'guide', 'camera', or 'recommend'
//   const [selected, setSelected] = useState("studs");
//   const [favorites, setFavorites] = useState([]);

//   // Camera specific state (existing)
//   const videoRef = useRef(null);
//   const [stream, setStream] = useState(null);

//   // --- NEW: State for the Image Recommendation Feature ---
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [recommendations, setRecommendations] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState('');

//   // --- CAMERA LOGIC (existing, but slightly modified) ---
//   useEffect(() => {
//     const stopCamera = () => {
//       if (stream) {
//         stream.getTracks().forEach(track => track.stop());
//         setStream(null);
//       }
//     };
    
//     // Only start the camera if the mode is 'camera'
//     if (mode === 'camera') {
//       const startCamera = async () => {
//         if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
//           try {
//             const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
//             setStream(mediaStream);
//           } catch (err) {
//             console.error("Error accessing camera: ", err);
//             toast.error("Camera access denied.");
//             setMode('guide'); // Switch back to guide mode on error
//           }
//         }
//       };
//       startCamera();
//     } else {
//       // Stop camera if we switch away from camera mode
//       stopCamera();
//     }

//     // Cleanup on component unmount
//     return () => stopCamera();
//   }, [mode, stream]); // Depend on mode and stream

//   useEffect(() => {
//     if (stream && videoRef.current) {
//       videoRef.current.srcObject = stream;
//     }
//   }, [stream]);

//   // --- HANDLER FUNCTIONS ---
//   const handleFavorite = (imageUrl) => {
//     setFavorites(prev => 
//       prev.includes(imageUrl) 
//         ? prev.filter(url => url !== imageUrl)
//         : [...prev, imageUrl]
//     );
//   };

//   // --- NEW: Handlers for Image Recommendation ---
//   const handleFileChange = (event) => {
//     setSelectedFile(event.target.files[0]);
//     setRecommendations([]);
//     setError('');
//   };

//   const handleRecommendationRequest = async () => {
//     if (!selectedFile) {
//       setError("Please select an image file first.");
//       return;
//     }
//     setIsLoading(true);
//     setError('');
//     setRecommendations([]);
//     const formData = new FormData();
//     formData.append('image', selectedFile);

//     try {
//       const response = await axios.post('http://127.0.0.1:5001/recommend', formData);
//       setRecommendations(response.data.recommendations || []);
//     } catch (err) {
//       console.error("Recommendation API error:", err);
//       setError("Failed to get recommendations. Please ensure the recommendation service is running.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

  
//   return (
//     <motion.div
//       className="p-4 sm:p-8 bg-gradient-to-br from-[#1a0033] via-[#3c0066] to-[#33001a] text-white rounded-t-3xl shadow-2xl mt-20 max-w-7xl mx-auto border-x border-t border-white/10 min-h-screen"
//       initial={{ opacity: 0, y: 60 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.8 }}
//     >
//       {/* --- HEADER & MODE TOGGLE (UPDATED) --- */}
//       <div className="text-center mb-12">
//         <h2 className="text-4xl sm:text-6xl font-extrabold mb-6 bg-gradient-to-r from-pink-300 via-purple-300 to-yellow-200 text-transparent bg-clip-text drop-shadow-[0_2px_12px_rgba(236,72,153,0.6)]">
//           Style & Discovery Hub
//         </h2>
//         {/* UPDATED: Added a third button for the new recommendation mode */}
//         <div className="flex justify-center bg-black/20 p-2 rounded-full max-w-lg mx-auto">
//             <button onClick={() => setMode('guide')} className={`w-1/3 flex items-center justify-center gap-2 px-4 py-2 rounded-full transition-colors ${mode === 'guide' ? 'bg-pink-600' : 'hover:bg-white/10'}`}>
//                 <BookOpen size={18} /> Style Guide
//             </button>
//             <button onClick={() => setMode('recommend')} className={`w-1/3 flex items-center justify-center gap-2 px-4 py-2 rounded-full transition-colors ${mode === 'recommend' ? 'bg-pink-600' : 'hover:bg-white/10'}`}>
//                 <ImageIcon size={18} /> Find by Image
//             </button>
//             <button onClick={() => setMode('camera')} className={`w-1/3 flex items-center justify-center gap-2 px-4 py-2 rounded-full transition-colors ${mode === 'camera' ? 'bg-pink-600' : 'hover:bg-white/10'}`}>
//                 <Camera size={18} /> Live Try-On
//             </button>
//         </div>
//       </div>

//       <AnimatePresence mode="wait">
//         {mode === 'guide' && (
//           // --- STYLE GUIDE VIEW (existing, no changes needed) ---
//           <motion.div key="guide" variants={pageVariants} initial="initial" animate="in" exit="out">
//             <p className="text-lg text-gray-300 max-w-2xl mx-auto text-center mb-12">
//               Discover the perfect outfit combinations for your favorite earrings, curated by our AI stylist.
//             </p>
//             <div className="flex justify-center gap-4 sm:gap-6 flex-wrap mb-12">
//               {Object.keys(outfitImages).map((type) => (
//                 <motion.button key={type} onClick={() => setSelected(type)} className={`relative px-6 py-3 rounded-full font-medium transition-all duration-500 ${selected === type ? "text-white" : "bg-white/10 hover:bg-white/20 text-white"}`} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
//                   <span className="relative z-10 capitalize">{type}</span>
//                   {selected === type && <motion.div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-yellow-400 rounded-full" layoutId="activeCategory" />}
//                 </motion.button>
//               ))}
//             </div>
//             {/* ... rest of the existing Style Guide JSX ... */}
//             <motion.div className="bg-white/10 rounded-2xl p-6 mb-12 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
//               <div className="flex items-center gap-3 mb-2"><Info className="w-5 h-5 text-pink-400" /><h3 className="text-xl font-semibold text-pink-300">Styling Tips</h3></div>
//               <p className="text-gray-300">{styleDescriptions[selected]}</p>
//             </motion.div>
//             <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
//                 {outfitImages[selected].map((img, index) => (
//                   <motion.div key={img} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.3, delay: index * 0.05 }} className="group relative rounded-2xl overflow-hidden shadow-xl bg-zinc-900/50 hover:shadow-pink-500/40 transition-all duration-500">
//                     <img src={img} alt={`Outfit ${index + 1}`} className="w-full h-96 object-cover transition-all duration-500 group-hover:scale-110" />
//                     <motion.div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
//                       <div className="flex w-full justify-center gap-4">
//                         <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-3 bg-white/20 rounded-full backdrop-blur-sm hover:bg-pink-500 transition-colors" onClick={() => handleFavorite(img)}>
//                           <Heart className={`w-5 h-5 ${favorites.includes(img) ? 'text-red-500 fill-red-500' : 'text-white'}`} />
//                         </motion.button>
//                         <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-3 bg-white/20 rounded-full backdrop-blur-sm hover:bg-pink-500 transition-colors"><Share2 className="w-5 h-5" /></motion.button>
//                         <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-3 bg-white/20 rounded-full backdrop-blur-sm hover:bg-pink-500 transition-colors"><Download className="w-5 h-5" /></motion.button>
//                       </div>
//                     </motion.div>
//                   </motion.div>
//                 ))}
//             </motion.div>
//           </motion.div>
//         )}

//         {mode === 'camera' && (
//           // --- LIVE TRY-ON VIEW (existing, no changes needed) ---
//           <motion.div key="camera" variants={pageVariants} initial="initial" animate="in" exit="out" className="flex flex-col items-center">
//             <p className="text-lg text-gray-300 max-w-2xl mx-auto text-center mb-8">
//               Position your face in the center of the frame to try on jewelry in real-time.
//             </p>
//             <div className="relative w-full aspect-video max-w-3xl mx-auto bg-black rounded-2xl shadow-2xl shadow-purple-500/20 overflow-hidden border-2 border-purple-700">
//               <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity duration-500 ${stream ? 'opacity-100' : 'opacity-0'}`} style={{ transform: "scaleX(-1)" }} />
//               {stream && (
//                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
//                   <p className="text-white text-2xl font-bold bg-black/40 p-4 rounded-lg backdrop-blur-sm border border-white/20">AR Jewelry will appear here</p>
//                 </div>
//               )}
//             </div>
//           </motion.div>
//         )}

//         {/* --- NEW: FIND BY IMAGE VIEW --- */}
//         {mode === 'recommend' && (
//            <motion.div key="recommend" variants={pageVariants} initial="initial" animate="in" exit="out">
//              <p className="text-lg text-gray-300 max-w-2xl mx-auto text-center mb-12">
//                Upload an image of an outfit or jewelry you like, and we'll find similar styles from our collection.
//              </p>
//              <div className="bg-black/20 p-6 rounded-xl border border-pink-500/20 max-w-3xl mx-auto">
//                <div className="flex flex-col md:flex-row items-center gap-6">
//                  <div className="w-full md:w-1/2 flex flex-col items-center">
//                    <label htmlFor="file-upload" className="w-full cursor-pointer bg-white/10 p-4 rounded-lg border-2 border-dashed border-gray-500 hover:border-pink-500 hover:bg-white/20 transition text-center">
//                      <Upload className="mx-auto mb-2 text-gray-400" />
//                      {selectedFile ? `Selected: ${selectedFile.name}` : "Click to Upload an Image"}
//                    </label>
//                    <input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/*"/>
//                  </div>
//                  <motion.button
//                    whileHover={{ scale: 1.02 }}
//                    whileTap={{ scale: 0.98 }}
//                    onClick={handleRecommendationRequest}
//                    disabled={isLoading}
//                    className="w-full md:w-1/2 bg-gradient-to-r from-pink-500 via-purple-500 to-yellow-400 text-white font-bold py-4 rounded-full hover:shadow-lg hover:shadow-pink-500/20 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//                  >
//                    {isLoading ? (
//                      <> <Loader className="animate-spin" /> Analyzing... </>
//                    ) : "Find Recommendations"}
//                  </motion.button>
//                </div>
//                {error && (
//                  <div className="mt-4 p-3 bg-red-500/20 text-red-300 border border-red-500/30 rounded-lg flex items-center gap-2">
//                    <AlertCircle size={20} /> {error}
//                  </div>
//                )}
//              </div>

//              {recommendations.length > 0 && (
//                <div className="mt-12">
//                  <h3 className="text-2xl font-bold text-center mb-6">Our Recommendations For You</h3>
//                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
//                    {recommendations.map((src, index) => (
//                      <motion.div
//                        key={index}
//                        initial={{ opacity: 0, scale: 0.8 }}
//                        animate={{ opacity: 1, scale: 1 }}
//                        transition={{ delay: index * 0.1 }}
//                        className="overflow-hidden rounded-lg shadow-lg"
//                      >
//                        <img src={src} alt={`Recommendation ${index + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
//                      </motion.div>
//                    ))}
//                  </div>
//                </div>
//              )}
//            </motion.div>
//         )}
//       </AnimatePresence>
//     </motion.div>
//   );
// };

// export default EthnicRecommendation;

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Share2, Download, Info, Camera, BookOpen, Upload, Loader, AlertCircle, Image as ImageIcon
} from "lucide-react";
import toast from 'react-hot-toast';
import axios from 'axios';

// --- IMAGE IMPORTS for Style Guide ---
import jhumkaImage1 from './images/fotor-ai-202508230486.jpg';
import jhumkaImage2 from './images/fotor-ai-2025082304811.jpg';
import jhumkaImage3 from './images/fotor-ai-2025082304826.jpg';
import jhumkaImage4 from './images/fotor-ai-2025082304920.jpg';
import jhumkaImage5 from './images/fotor-ai-2025082304936.jpg';
import jhumkaImage6 from './images/fotor-ai-2025082305015.jpg';
import jhumkaImage7 from './images/fotor-ai-2025082305032.jpg';

const outfitImages = {
  studs: [],
  jhumkas: [ jhumkaImage1, jhumkaImage2, jhumkaImage3, jhumkaImage4, jhumkaImage5, jhumkaImage6, jhumkaImage7 ],
  hoops: [],
};

const styleDescriptions = {
  studs: "Perfect for both traditional and modern outfits. Ideal for formal events and daily wear.",
  jhumkas: "Traditional Indian earrings that complement ethnic wear beautifully. Best for festivals and weddings.",
  hoops: "Versatile and chic, suitable for both casual and formal occasions. A must-have accessory.",
};

const pageVariants = {
  initial: { opacity: 0, y: 30 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -30 },
};

// Constants for your API endpoints
const PYTHON_API_URL = 'http://localhost:5001';
const MERN_API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const EthnicRecommendation = () => {
  // State Management
  const [mode, setMode] = useState('guide');
  const [selected, setSelected] = useState("jhumkas");
  const [favorites, setFavorites] = useState([]);
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Camera Logic
  useEffect(() => {
    const stopCamera = () => {
      if (stream) { stream.getTracks().forEach(track => track.stop()); setStream(null); }
    };
    if (mode === 'camera') {
      const startCamera = async () => {
        try {
          const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
          if (videoRef.current) { videoRef.current.srcObject = mediaStream; }
          setStream(mediaStream);
        } catch (err) { toast.error("Camera access denied."); setMode('guide'); }
      };
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [mode, stream]);

  // Handlers
  const handleFavorite = (imageUrl) => {
    setFavorites(prev => prev.includes(imageUrl) ? prev.filter(url => url !== imageUrl) : [...prev, imageUrl]);
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) { setSelectedFile(file); setRecommendations([]); setError(''); }
  };

  const handleRecommendationRequest = async () => {
    if (!selectedFile) { toast.error("Please select an image file first."); return; }
    setIsLoading(true); setError(''); setRecommendations([]);
    const formData = new FormData();
    // ✅ FIX: Changed 'image' to 'file' to match the Flask backend
    formData.append('file', selectedFile); 
    try {
      const response = await axios.post(`${PYTHON_API_URL}/recommend`, formData);
      setRecommendations(response.data.recommendations || []);
      toast.success("Here are your recommendations!");
    } catch (err) {
      toast.error("Could not get recommendations.");
      setError("Failed to get recommendations. Please ensure the service is running.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="p-4 sm:p-8 bg-gradient-to-br from-[#1a0033] via-[#3c0066] to-[#33001a] text-white rounded-t-3xl shadow-2xl mt-20 max-w-7xl mx-auto border-x border-t border-white/10 min-h-screen"
      initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
    >
      {/* HEADER & MODE TOGGLE */}
      <div className="text-center mb-12">
        <h2 className="text-4xl sm:text-6xl font-extrabold mb-6 bg-gradient-to-r from-pink-300 via-purple-300 to-yellow-200 text-transparent bg-clip-text drop-shadow-[0_2px_12px_rgba(236,72,153,0.6)]">
          Style & Discovery Hub
        </h2>
        <div className="flex justify-center bg-black/20 p-2 rounded-full max-w-lg mx-auto">
            <button onClick={() => setMode('guide')} className={`w-1/3 flex items-center justify-center gap-2 px-4 py-2 rounded-full transition-colors ${mode === 'guide' ? 'bg-pink-600' : 'hover:bg-white/10'}`}><BookOpen size={18} /> Style Guide</button>
            <button onClick={() => setMode('recommend')} className={`w-1/3 flex items-center justify-center gap-2 px-4 py-2 rounded-full transition-colors ${mode === 'recommend' ? 'bg-pink-600' : 'hover:bg-white/10'}`}><ImageIcon size={18} /> Find by Image</button>
            <button onClick={() => setMode('camera')} className={`w-1/3 flex items-center justify-center gap-2 px-4 py-2 rounded-full transition-colors ${mode === 'camera' ? 'bg-pink-600' : 'hover:bg-white/10'}`}><Camera size={18} /> Live Try-On</button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'guide' && (
          <motion.div key="guide" variants={pageVariants} initial="initial" animate="in" exit="out">
            <p className="text-lg text-gray-300 max-w-2xl mx-auto text-center mb-12">Discover the perfect outfit combinations for your favorite earrings, curated by our AI stylist.</p>
            <div className="flex justify-center gap-4 sm:gap-6 flex-wrap mb-12">
              {Object.keys(outfitImages).map((type) => (
                <motion.button key={type} onClick={() => setSelected(type)} className={`relative px-6 py-3 rounded-full font-medium transition-all duration-500 ${selected === type ? "text-white" : "bg-white/10 hover:bg-white/20 text-white"}`} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <span className="relative z-10 capitalize">{type}</span>
                  {selected === type && <motion.div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-yellow-400 rounded-full" layoutId="activeCategory" />}
                </motion.button>
              ))}
            </div>
            <motion.div className="bg-white/10 rounded-2xl p-6 mb-12 backdrop-blur-sm"><div className="flex items-center gap-3 mb-2"><Info className="w-5 h-5 text-pink-400" /><h3 className="text-xl font-semibold text-pink-300">Styling Tips</h3></div><p className="text-gray-300">{styleDescriptions[selected]}</p></motion.div>
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {outfitImages[selected].length > 0 ? (outfitImages[selected].map((img, index) => (
                    <motion.div key={index} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.3, delay: index * 0.05 }} className="group relative rounded-2xl overflow-hidden shadow-xl bg-zinc-900/50 hover:shadow-pink-500/40 transition-all duration-500">
                      <img src={img} alt={`Outfit ${index + 1}`} className="w-full h-96 object-cover transition-all duration-500 group-hover:scale-110" />
                      <motion.div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"><div className="flex w-full justify-center gap-4"><motion.button onClick={() => handleFavorite(img)} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-3 bg-white/20 rounded-full backdrop-blur-sm hover:bg-pink-500 transition-colors"><Heart className={`w-5 h-5 ${favorites.includes(img) ? 'text-red-500 fill-red-500' : 'text-white'}`} /></motion.button><motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-3 bg-white/20 rounded-full backdrop-blur-sm hover:bg-pink-500 transition-colors"><Share2 className="w-5 h-5" /></motion.button><motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-3 bg-white/20 rounded-full backdrop-blur-sm hover:bg-pink-500 transition-colors"><Download className="w-5 h-5" /></motion.button></div></motion.div>
                    </motion.div>
                ))) : (<div className="col-span-full text-center text-gray-400 py-10"><p>No style recommendations for this category yet.</p></div>)}
            </motion.div>
          </motion.div>
        )}
        
        {/* ✅ FIX: Restored the missing JSX for the camera view */}
        {mode === 'camera' && (
          <motion.div key="camera" variants={pageVariants} initial="initial" animate="in" exit="out" className="flex flex-col items-center">
            <p className="text-lg text-gray-300 max-w-2xl mx-auto text-center mb-8">Position your face in the center of the frame to try on jewelry in real-time.</p>
            <div className="relative w-full aspect-video max-w-3xl mx-auto bg-black rounded-2xl shadow-2xl shadow-purple-500/20 overflow-hidden border-2 border-purple-700">
              <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity duration-500 ${stream ? 'opacity-100' : 'opacity-0'}`} style={{ transform: "scaleX(-1)" }} />
              {!stream && <div className="absolute inset-0 flex items-center justify-center"><Loader className="animate-spin text-white" /></div>}
            </div>
          </motion.div>
        )}
        
        {/* ✅ FIX: Restored the missing JSX for the recommendation view */}
        {mode === 'recommend' && (
           <motion.div key="recommend" variants={pageVariants} initial="initial" animate="in" exit="out">
             <p className="text-lg text-gray-300 max-w-2xl mx-auto text-center mb-12">Upload an image of an outfit or jewelry you like, and we'll find similar styles from our collection.</p>
             <div className="bg-black/20 p-6 rounded-xl border border-pink-500/20 max-w-3xl mx-auto">
               <div className="flex flex-col md:flex-row items-center gap-6">
                 <div className="w-full md:w-1/2 flex flex-col items-center">
                   <label htmlFor="file-upload" className="w-full cursor-pointer bg-white/10 p-4 rounded-lg border-2 border-dashed border-gray-500 hover:border-pink-500 hover:bg-white/20 transition text-center">
                     <Upload className="mx-auto mb-2 text-gray-400" />
                     {selectedFile ? `Selected: ${selectedFile.name}` : "Click to Upload an Image"}
                   </label>
                   <input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/*"/>
                 </div>
                 <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleRecommendationRequest} disabled={isLoading} className="w-full md:w-1/2 bg-gradient-to-r from-pink-500 via-purple-500 to-yellow-400 text-white font-bold py-4 rounded-full hover:shadow-lg hover:shadow-pink-500/20 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                   {isLoading ? (<><Loader className="animate-spin" /> Analyzing...</>) : "Find Recommendations"}
                 </motion.button>
               </div>
               {error && (<div className="mt-4 p-3 bg-red-500/20 text-red-300 border border-red-500/30 rounded-lg flex items-center gap-2"><AlertCircle size={20} /> {error}</div>)}
             </div>
             {recommendations.length > 0 && (
               <div className="mt-12">
                 <h3 className="text-2xl font-bold text-center mb-6">Our Recommendations For You</h3>
                 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                   {recommendations.map((filename, index) => (
                     <motion.div key={index} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }} className="overflow-hidden rounded-lg shadow-lg">
                       <img src={`${MERN_API_URL}/images/${filename}`} alt={`Recommendation ${index + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                     </motion.div>
                   ))}
                 </div>
               </div>
             )}
           </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default EthnicRecommendation;