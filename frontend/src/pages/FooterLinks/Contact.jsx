import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Mail, Phone, Send, CheckCircle, Loader2 } from "lucide-react";
import { EnquiryService } from "../../service/api";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    company: "",
    inquiry: "",
    message: ""
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await EnquiryService.createContact(formData);

      if (response.data.success) {
        setIsSuccess(true); // Show Success Message
        setFormData({
          name: "",
          email: "",
          phone: "",
          city: "",
          company: "",
          inquiry: "",
          message: ""
        });
        // Auto hide success message after 5 seconds
        setTimeout(() => setIsSuccess(false), 5000);
      } else {
        alert(response.data.message || "Submission failed.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      const errorMsg = error.response?.data?.message || "Failed to connect to the server.";
      alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-slate-50 min-h-screen py-16 md:py-24 font-sans relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-96 bg-[#2F3293] skew-y-3 -translate-y-20 z-0"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Header Section */}
        <div className="text-center mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-6xl font-black text-white mb-4 drop-shadow-md"
          >
            Get in Touch
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-lg text-blue-100 max-w-2xl mx-auto font-medium"
          >
            Have a query or want to partner with us? Fill out the form below and our team will get back to you shortly.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
          
          {/* --- LEFT: Contact Info Card --- */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-[#2F3293] text-white rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden lg:col-span-1 min-h-[500px] flex flex-col justify-between"
          >
            {/* Decorative Circle */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-10 -left-10 w-32 h-32 bg-indigo-500/30 rounded-full blur-xl"></div>

            <div>
              <h3 className="text-2xl font-bold mb-2">Contact Information</h3>
              <p className="text-indigo-200 text-sm mb-10">Say something to start a live chat!</p>

              <div className="space-y-8 relative z-10">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                    <MapPin size={24} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Our Office</h4>
                    <p className="text-indigo-100 text-sm leading-relaxed mt-1">
                      Vikshit ECom Pvt Ltd,<br/>
                      D-252, Sushant Lok-II, Sector 56,<br/>
                      Gurugram: 122011 (Haryana), India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                    <Mail size={24} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Email Us</h4>
                    <div className="flex flex-col text-indigo-100 text-sm mt-1 space-y-1">
                      <a href="mailto:info@indiabizzness.com" className="hover:text-white transition">info@indiabizzness.com</a>
                      <a href="mailto:indiabizzness@gmail.com" className="hover:text-white transition">indiabizzness@gmail.com</a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                    <Phone size={24} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Call Us</h4>
                    <p className="text-indigo-100 text-sm mt-1">
                      <a href="tel:+918750052475" className="hover:text-white transition">+91 - 8750-052-475</a>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mini Map Preview */}
            <div className="mt-10 rounded-2xl overflow-hidden border border-white/20 h-40 relative z-10 shadow-lg">
                <iframe
                  title="Mini Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3508.069493977342!2d77.09908631507842!3d28.427329982499245!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d220169f59247%3A0x6516a736a4392652!2sSector%2056%2C%20Gurugram%2C%20Haryana%20122011!5e0!3m2!1sen!2sin!4v1677654321098!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  className="opacity-80 hover:opacity-100 transition-opacity"
                ></iframe>
            </div>
          </motion.div>

          {/* --- RIGHT: Form Section --- */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2 bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-12 relative"
          >
            <AnimatePresence mode="wait">
              {isSuccess ? (
                // SUCCESS MESSAGE UI
                <motion.div 
                  key="success"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center justify-center text-center py-16"
                >
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle size={48} className="text-green-600" />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-800 mb-2">Message Sent!</h3>
                  <p className="text-gray-500 max-w-md">
                    Thank you for reaching out to IndiaBizzness. Our team has received your message and will contact you shortly.
                  </p>
                  <button 
                    onClick={() => setIsSuccess(false)}
                    className="mt-8 px-8 py-3 bg-[#2F3293] text-white rounded-xl font-bold hover:bg-indigo-900 transition-colors shadow-lg"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                // FORM UI
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h2 className="text-2xl font-bold text-gray-800 mb-8">Send us a message</h2>
                  
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="group">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 group-focus-within:text-[#2F3293] transition-colors">Name *</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#2F3293] focus:border-transparent outline-none transition-all font-medium text-gray-700"
                          placeholder="Your Name"
                          required
                        />
                      </div>
                      <div className="group">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 group-focus-within:text-[#2F3293] transition-colors">Phone *</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#2F3293] focus:border-transparent outline-none transition-all font-medium text-gray-700"
                          placeholder="Your Phone Number"
                          required
                        />
                      </div>
                    </div>

                    <div className="group">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 group-focus-within:text-[#2F3293] transition-colors">Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#2F3293] focus:border-transparent outline-none transition-all font-medium text-gray-700"
                        placeholder="your@email.com"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="group">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 group-focus-within:text-[#2F3293] transition-colors">City</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#2F3293] focus:border-transparent outline-none transition-all font-medium text-gray-700"
                          placeholder="Your City"
                        />
                      </div>
                      <div className="group">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 group-focus-within:text-[#2F3293] transition-colors">Company</label>
                        <input
                          type="text"
                          name="company"
                          value={formData.company}
                          onChange={handleChange}
                          className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#2F3293] focus:border-transparent outline-none transition-all font-medium text-gray-700"
                          placeholder="Company Name (Optional)"
                        />
                      </div>
                    </div>

                    <div className="group">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 group-focus-within:text-[#2F3293] transition-colors">Enquiry Type</label>
                      <div className="relative">
                        <select
                          name="inquiry"
                          value={formData.inquiry}
                          onChange={handleChange}
                          className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#2F3293] focus:border-transparent outline-none transition-all font-medium text-gray-700 appearance-none cursor-pointer"
                        >
                          <option value="">Select a Subject</option>
                          <option value="Product Information">Product Information</option>
                          <option value="Listing Support">Listing Support</option>
                          <option value="Advertising">Advertising / Promotion</option>
                          <option value="Partnership">Business Partnership</option>
                          <option value="Other">Other Query</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-500">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                      </div>
                    </div>

                    <div className="group">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 group-focus-within:text-[#2F3293] transition-colors">Message *</label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        rows="4"
                        className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#2F3293] focus:border-transparent outline-none transition-all font-medium text-gray-700 resize-none"
                        placeholder="Write your message here..."
                        required
                      ></textarea>
                    </div>

                    <div className="pt-2">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={isSubmitting}
                            className={`w-full flex items-center justify-center gap-2 bg-[#2F3293] text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-[#2F3293]/40 transition-all duration-300 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isSubmitting ? (
                                <><Loader2 className="animate-spin" size={20} /> Sending...</>
                            ) : (
                                <><Send size={20} /> Send Message</>
                            )}
                        </motion.button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default Contact;