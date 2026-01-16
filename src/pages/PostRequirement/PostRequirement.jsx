import React, { useState } from 'react';
import { CheckCircle2, Package, User, Phone, MessageSquare, ArrowRight } from 'lucide-react';

const PostRequirement = () => {
  
  // Form State
  const [formData, setFormData] = useState({
    productName: '',
    name: '',
    mobile: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Requirement Submitted:", formData);
    alert("Requirement Submitted Successfully!");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 font-sans">
      <div className="max-w-[1200px] mx-auto">
        
        {/* Page Title */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-3">
            One Request, <span className="text-[#ff6a00]">Multiple Quotes</span>
          </h1>
          <p className="text-slate-500">Tell us what you need, and we'll help you get the best deal.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-12 items-start">
          
          {/* --- LEFT SIDE: How it Works (TradeIndia Style) --- */}
          <div className="w-full lg:w-1/2 pt-4">
            <h3 className="text-xl font-bold text-slate-800 mb-8">How it works?</h3>
            
            <div className="relative border-l-2 border-dashed border-gray-300 ml-4 space-y-10 pb-2">
              {/* Step 1 */}
              <div className="relative pl-10">
                <div className="absolute -left-[17px] top-0 w-9 h-9 bg-[#0076d7] text-white rounded-full flex items-center justify-center font-bold shadow-md">1</div>
                <h4 className="font-bold text-lg text-slate-800">Post Your Requirement</h4>
                <p className="text-sm text-slate-500 mt-1">Fill out the form with product details and your contact info.</p>
              </div>

              {/* Step 2 */}
              <div className="relative pl-10">
                <div className="absolute -left-[17px] top-0 w-9 h-9 bg-white border-2 border-[#0076d7] text-[#0076d7] rounded-full flex items-center justify-center font-bold shadow-sm">2</div>
                <h4 className="font-bold text-lg text-slate-800">Verification</h4>
                <p className="text-sm text-slate-500 mt-1">We will verify your requirement to ensure genuine sellers contact you.</p>
              </div>

              {/* Step 3 */}
              <div className="relative pl-10">
                <div className="absolute -left-[17px] top-0 w-9 h-9 bg-white border-2 border-[#0076d7] text-[#0076d7] rounded-full flex items-center justify-center font-bold shadow-sm">3</div>
                <h4 className="font-bold text-lg text-slate-800">Get Quotes</h4>
                <p className="text-sm text-slate-500 mt-1">Receive quotes from top verified manufacturers & suppliers.</p>
              </div>

              {/* Step 4 */}
              <div className="relative pl-10">
                <div className="absolute -left-[17px] top-0 w-9 h-9 bg-green-500 text-white rounded-full flex items-center justify-center shadow-md">
                    <CheckCircle2 size={20} />
                </div>
                <h4 className="font-bold text-lg text-slate-800">Deal Done</h4>
                <p className="text-sm text-slate-500 mt-1">Compare prices and choose the best seller.</p>
              </div>
            </div>
          </div>

          {/* --- RIGHT SIDE: The Form (Card Style) --- */}
          <div className="w-full lg:w-1/2">
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-white p-6 md:p-8">
              
              <div className="mb-6 pb-4 border-b border-gray-100">
                <h2 className="text-xl font-bold text-[#0076d7]">Post Buy Requirement</h2>
                <p className="text-xs text-slate-400 mt-1">Get quick quotes from sellers instantly.</p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                
                {/* 1. Product Name */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Product / Service you are looking for <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Package className="absolute left-3 top-3.5 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      name="productName"
                      value={formData.productName}
                      onChange={handleChange}
                      placeholder="e.g. Hydraulic Machine, Cotton Fabric..." 
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] focus:ring-1 focus:ring-orange-200 transition-all text-sm font-medium"
                      required
                    />
                  </div>
                </div>

                {/* 2. Basic Details (Name & Mobile) Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Your Name <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <User className="absolute left-3 top-3.5 text-slate-400" size={18} />
                            <input 
                            type="text" 
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your name" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] transition-all text-sm"
                            required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Mobile Number <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-3.5 text-slate-400" size={18} />
                            <input 
                            type="tel" 
                            name="mobile"
                            value={formData.mobile}
                            onChange={handleChange}
                            placeholder="+91 XXXXX XXXXX" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] transition-all text-sm"
                            required
                            />
                        </div>
                    </div>
                </div>

                {/* 3. Message Area */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Describe your requirement</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-3.5 text-slate-400" size={18} />
                    <textarea 
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Mention details like quantity, size, material, or any specific brand..." 
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] transition-all text-sm min-h-[100px]"
                    ></textarea>
                  </div>
                </div>

                {/* Submit Button */}
                <button 
                  type="submit" 
                  className="mt-2 w-full bg-[#ff6a00] hover:bg-[#e65100] text-white font-bold py-3.5 rounded-lg shadow-lg shadow-orange-200 transition-all flex items-center justify-center gap-2"
                >
                  Submit Requirement <ArrowRight size={18} />
                </button>

                <p className="text-[11px] text-slate-400 text-center mt-2">
                    By clicking submit, you agree to our Terms & Conditions.
                </p>

              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PostRequirement;