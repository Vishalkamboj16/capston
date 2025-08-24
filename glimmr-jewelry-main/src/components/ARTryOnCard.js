import { useState } from "react";
import { Camera, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ARScene } from "./ARScene";

const availableJewelry = [
  { name: "None", key: "none" },
  { name: "Royal Necklace", key: "necklace" },
  { name: "Stud Earrings", key: "earring" },
];

const ARTryOnCard = () => {
  const [showCamera, setShowCamera] = useState(false);
  const [selectedJewel, setSelectedJewel] = useState(availableJewelry[0]);

  const handleCloseCamera = () => {
    setShowCamera(false);
    setSelectedJewel(availableJewelry[0]); // Reset to "None"
  };

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-[#1f1f23] to-[#2d1f2f] backdrop-blur-md text-white rounded-2xl p-8 shadow-2xl border border-pink-500/30 overflow-hidden mt-6"
      >
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <span className="bg-gradient-to-r from-pink-500 to-purple-500 text-xs font-semibold text-white px-3 py-1 rounded-full shadow-lg">PREMIUM</span>
          <Sparkles className="text-yellow-400 w-4 h-4 animate-pulse" />
        </div>

        <motion.div className="text-center mb-8 mt-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <h2 className="text-4xl font-extrabold bg-gradient-to-r from-pink-400 via-purple-400 to-yellow-400 bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(255,192,203,0.5)]">
            ✨ Virtual Try-On Experience
          </h2>
          <p className="text-gray-300 mt-3 text-sm max-w-md mx-auto">
            Experience our collection in real-time with our new high-performance AR.
          </p>
        </motion.div>

        <div className="flex justify-center mt-6">
          <motion.button 
            whileHover={{ scale: 1.05 }} 
            whileTap={{ scale: 0.95 }} 
            onClick={() => setShowCamera(true)} 
            className="w-full max-w-xs bg-gradient-to-r from-pink-500 via-purple-500 to-yellow-400 text-white font-bold py-3 rounded-full hover:shadow-lg hover:shadow-pink-500/20 transition duration-300 flex items-center justify-center gap-2"
          >
            <Camera className="w-5 h-5" />Start AR Experience
          </motion.button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showCamera && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseCamera}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-gradient-to-br from-[#1f1f23] to-[#2d1f2f] rounded-2xl p-6 w-auto shadow-2xl border border-pink-500/30"
            >
              <button onClick={handleCloseCamera} className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 transition z-20">
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6">
                <h2 className="text-center text-2xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                  Live AR Preview
                </h2>
                
                <div className="w-[640px] h-[360px] rounded-xl overflow-hidden bg-black border border-pink-500/20">
                  {showCamera && <ARScene selectedJewel={selectedJewel.key} />}
                </div>

                <div className="flex justify-center gap-3">
                  {availableJewelry.map(jewel => (
                    <button
                      key={jewel.key}
                      onClick={() => setSelectedJewel(jewel)}
                      className={`px-3 py-1 rounded-full text-sm transition ${
                        selectedJewel.key === jewel.key 
                          ? 'bg-pink-500 text-white' 
                          : 'bg-white/10 hover:bg-white/20'
                      }`}
                    >
                      {jewel.name}
                    </button>
                  ))}
                </div>

                <p className="text-center text-sm text-gray-400">
                  Select an item to try it on. Center your face for the best experience ✨
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ARTryOnCard;