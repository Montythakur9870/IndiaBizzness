import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaBuilding, FaPhone, FaEnvelope, FaMapMarkerAlt, FaCommentDots, FaPaperPlane } from 'react-icons/fa';
import { toast, Toaster } from 'react-hot-toast';
import { FeedbackService } from '../../service/api';

const BRAND_COLOR = "#2F3293";

const Feedback = () => {
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    mobile: '',
    email: '',
    place: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await FeedbackService.create(formData);
      if (res.data.success) {
        toast.success('Thank you for your feedback! Your message has been received.', {
          duration: 4000,
          position: 'top-center',
          style: { background: BRAND_COLOR, color: '#fff', fontWeight: 'bold' },
        });
        setFormData({ name: '', companyName: '', mobile: '', email: '', place: '', message: '' });
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Something went wrong. Please try again.', {
        style: { background: '#EF4444', color: '#fff', fontWeight: 'bold' },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center font-sans">
      <Toaster />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-6xl w-full bg-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-[2.5rem] overflow-hidden flex flex-col md:row border border-gray-100 flex-col md:flex-row"
      >
        
        {/* --- Left Side: Branding Section --- */}
        <div 
          className="md:w-5/12 p-10 lg:p-16 text-white flex flex-col justify-between relative overflow-hidden"
          style={{ backgroundColor: BRAND_COLOR }}
        >
          {/* Subtle Decorative Elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          
          <div className="relative z-10">
            <h2 className="text-4xl lg:text-5xl font-black mb-6 tracking-tight uppercase">
              Feedback
            </h2>
            
            <div className="space-y-6">
              <p className="text-xl font-bold">
                Welcome to <span className="text-blue-300">IndiaBizzness!</span>
              </p>
              <p className="text-lg opacity-90 leading-relaxed font-medium">
                We always look forward to receiving feedback from our customers and their experiences about our services.
              </p>
              <p className="text-lg opacity-90 leading-relaxed font-medium">
                Your suggestions help us improve our performance and serve the entrepreneurs community at the best.
              </p>
            </div>
          </div>

          <div className="mt-12 space-y-5 relative z-10 border-t border-white/20 pt-10">
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-all">
                <FaEnvelope className="text-xl text-blue-200" />
              </div>
              <div>
                <p className="text-[10px] text-blue-200 uppercase tracking-[0.2em] font-black">Email Us</p>
                <p className="font-bold text-lg">info@indiabizzness.in</p>
              </div>
            </div>
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-all">
                <FaPhone className="text-xl text-blue-200" />
              </div>
              <div>
                <p className="text-[10px] text-blue-200 uppercase tracking-[0.2em] font-black">Call Us</p>
                <p className="font-bold text-lg">+91 8750052475</p>
              </div>
            </div>
          </div>
        </div>

        {/* --- Right Side: Form Section --- */}
        <div className="md:w-7/12 p-8 lg:p-14 bg-white relative">
          <div className="mb-10">
            <h3 className="text-3xl font-black text-slate-800 mb-2 tracking-tighter uppercase">Feedback Form</h3>
            <p className="text-slate-400 font-bold">Please submit your feedback along with your contact details.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name *</label>
                <div className="relative group">
                  <FaUser className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#2F3293] transition-colors" />
                  <input 
                    type="text" 
                    name="name" 
                    value={formData.name} 
                    onChange={handleChange}
                    placeholder="Enter Name" 
                    required
                    className="w-full pl-12 pr-5 py-4 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 text-sm shadow-inner"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Company Name *</label>
                <div className="relative group">
                  <FaBuilding className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#2F3293] transition-colors" />
                  <input 
                    type="text" 
                    name="companyName" 
                    value={formData.companyName} 
                    onChange={handleChange}
                    placeholder="Business Name" 
                    required
                    className="w-full pl-12 pr-5 py-4 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 text-sm shadow-inner"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile No. *</label>
                <div className="relative group">
                  <FaPhone className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#2F3293] transition-colors" />
                  <input 
                    type="tel" 
                    name="mobile" 
                    value={formData.mobile} 
                    onChange={handleChange}
                    placeholder="+91 00000 00000" 
                    required
                    className="w-full pl-12 pr-5 py-4 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 text-sm shadow-inner"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email ID *</label>
                <div className="relative group">
                  <FaEnvelope className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#2F3293] transition-colors" />
                  <input 
                    type="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange}
                    placeholder="mail@example.com" 
                    required
                    className="w-full pl-12 pr-5 py-4 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 text-sm shadow-inner"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Location</label>
              <div className="relative group">
                <FaMapMarkerAlt className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#2F3293] transition-colors" />
                <input 
                  type="text" 
                  name="place" 
                  value={formData.place} 
                  onChange={handleChange}
                  placeholder="City / State" 
                  className="w-full pl-12 pr-5 py-4 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 text-sm shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Message / Suggestion</label>
              <div className="relative group">
                <FaCommentDots className="absolute top-5 left-5 text-slate-300 group-focus-within:text-[#2F3293] transition-colors" />
                <textarea 
                  name="message" 
                  value={formData.message} 
                  onChange={handleChange}
                  placeholder="Your suggestions to help us improve..." 
                  rows="4"
                  className="w-full pl-12 pr-5 py-5 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 text-sm resize-none shadow-inner"
                ></textarea>
              </div>
            </div>

            <motion.button 
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit" 
              disabled={loading}
              style={{ backgroundColor: BRAND_COLOR }}
              className="w-full py-5 px-6 rounded-2xl font-black text-white shadow-2xl transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs border-b-4 border-black/20"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </div>
              ) : (
                <><FaPaperPlane size={14} /> Submit Feedback</>
              )}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default Feedback;