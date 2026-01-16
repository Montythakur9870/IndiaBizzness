import React, { useState } from 'react';
import { X, UploadCloud, ShieldCheck, Users, Zap, MapPin } from 'lucide-react';

const PostRequirementModal = ({ isOpen, onClose }) => {
  const [dragActive, setDragActive] = useState(false);

  if (!isOpen) return null;

  // Drag & Drop Handlers for File Upload
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Modal Container */}
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative mx-4 animate-in zoom-in-95 duration-300 max-h-[90vh]">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
        >
          <X size={20} />
        </button>

        {/* --- LEFT SIDE: Benefits (Visible on Desktop) --- */}
        <div 
            className="hidden md:flex w-1/3 p-8 flex-col justify-between text-white relative overflow-hidden bg-primary"
        >
            {/* Background Pattern */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white to-transparent"></div>

            <div className="relative z-10">
                <h2 className="text-3xl font-bold mb-2">Post Your Buy Requirement</h2>
                <p className="text-teal-100 text-sm">Get quotes from multiple verified suppliers instantly.</p>
            </div>

            {/* Benefit List */}
            <div className="relative z-10 space-y-6">
                <div className="flex items-start gap-4">
                    <div className="bg-white/10 p-2 rounded-lg"><Users size={20} className="text-white"/></div>
                    <div>
                        <h4 className="font-bold text-sm">Verified Suppliers</h4>
                        <p className="text-xs text-teal-100 opacity-80">Connect with genuine sellers only.</p>
                    </div>
                </div>
                <div className="flex items-start gap-4">
                    <div className="bg-white/10 p-2 rounded-lg"><Zap size={20} className="text-white"/></div>
                    <div>
                        <h4 className="font-bold text-sm">Quick Response</h4>
                        <p className="text-xs text-teal-100 opacity-80">Get responses within 30 minutes.</p>
                    </div>
                </div>
                <div className="flex items-start gap-4">
                    <div className="bg-white/10 p-2 rounded-lg"><ShieldCheck size={20} className="text-white"/></div>
                    <div>
                        <h4 className="font-bold text-sm">100% Free</h4>
                        <p className="text-xs text-teal-100 opacity-80">No hidden charges for buyers.</p>
                    </div>
                </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-white/20">
                <div className="flex -space-x-2 mb-2">
                    {[1,2,3,4].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-teal-700 bg-gray-200 overflow-hidden">
                            <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="user" />
                        </div>
                    ))}
                </div>
                <p className="text-xs text-teal-200">Join <span className="font-bold text-white">5,000+ buyers</span> who posted requirements today.</p>
            </div>
        </div>

        {/* --- RIGHT SIDE: Form --- */}
        <div className="w-full md:w-2/3 p-6 md:p-8 overflow-y-auto bg-gray-50">
            <h3 className="text-xl font-bold text-gray-800 mb-6 md:hidden">Post Buy Requirement</h3>

            <form className="space-y-5">
                
                {/* Product Name */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Product / Service Name <span className="text-red-500">*</span></label>
                    <input 
                        type="text" 
                        placeholder="e.g. Stainless Steel Pipes" 
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all bg-white"
                    />
                </div>

                {/* Quantity & Unit Row */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Estimated Quantity</label>
                        <input 
                            type="number" 
                            placeholder="e.g. 1000" 
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Unit</label>
                        <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none bg-white text-gray-600">
                            <option>Pieces</option>
                            <option>Kilograms (Kg)</option>
                            <option>Liters</option>
                            <option>Tons</option>
                            <option>Sets</option>
                        </select>
                    </div>
                </div>

                {/* Description */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Requirement Details</label>
                    <textarea 
                        rows="4"
                        placeholder="Describe your requirement in detail (Specifications, Color, Size, etc.)" 
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all bg-white resize-none"
                    ></textarea>
                </div>

                {/* File Upload (Drag & Drop) */}
                <div 
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-all ${dragActive ? 'border-teal-500 bg-teal-50' : 'border-gray-300 hover:border-teal-400 bg-white'}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrag}
                >
                    <div className="flex flex-col items-center justify-center gap-2 text-gray-500">
                        <UploadCloud size={32} className={dragActive ? "text-teal-600" : "text-gray-400"} />
                        <p className="text-sm"><span className="font-bold text-teal-700 cursor-pointer">Click to upload</span> or drag and drop</p>
                        <p className="text-xs text-gray-400">PDF, JPG, PNG (Max 5MB)</p>
                    </div>
                    <input type="file" className="hidden" />
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                    <button 
                        type="button" 
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 rounded-lg shadow-lg shadow-orange-600/20 transition-all flex items-center justify-center gap-2 text-lg"
                    >
                        Post Requirement Now
                    </button>
                    <p className="text-center text-xs text-gray-500 mt-3">
                        By posting, you agree to our <a href="#" className="underline text-teal-700">Terms of Use</a>
                    </p>
                </div>

            </form>
        </div>

      </div>
    </div>
  );
};

export default PostRequirementModal;