import React, { useState, useEffect } from 'react';
import { 
  Package, User, Phone, MessageSquare, Send, CheckCircle, ShieldCheck 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext'; // Apne path ke hisaab se adjust karein

const DashboardPostRequirement = () => {
  const { user } = useAuth(); // User data lene ke liye
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    productName: '',
    name: '',
    mobile: '',
    message: ''
  });

  // Auto-fill User Data (Jab component load ho)
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        mobile: user.phone || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    // API Call Simulation
    setTimeout(() => {
      setLoading(false);
      toast.success("Requirement Posted Successfully!");
      // Reset form but keep contact info
      setFormData(prev => ({ ...prev, productName: '', message: '' }));
    }, 1500);
  };

  return (
    <div className="w-full max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* --- Header Section --- */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Post New Requirement</h1>
          <p className="text-sm text-gray-500 mt-1">Submit your buy lead and get quotes from verified sellers.</p>
        </div>
        
        {/* Quick Tips (Desktop only) */}
        <div className="hidden md:flex items-center gap-4 bg-blue-50 px-4 py-2 rounded-lg border border-blue-100 text-blue-800 text-sm">
           <span className="flex items-center gap-1 font-semibold"><ShieldCheck size={16}/> Verified Sellers</span>
           <span className="w-px h-4 bg-blue-200"></span>
           <span className="flex items-center gap-1 font-semibold"><CheckCircle size={16}/> Best Prices</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* --- LEFT SIDE: THE FORM (Takes 2 columns) --- */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
            <h3 className="font-bold text-lg text-[#2F3293] mb-6 pb-2 border-b border-gray-100">
               Requirement Details
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Product Name */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Product / Service Name <span className="text-red-500">*</span></label>
                <div className="relative group">
                  <Package className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-[#2F3293] transition-colors" size={18} />
                  <input 
                    type="text" 
                    name="productName"
                    value={formData.productName}
                    onChange={handleChange}
                    placeholder="e.g. Industrial Pump, Office Furniture..." 
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#2F3293] focus:ring-2 focus:ring-blue-100 transition-all font-medium"
                    required
                  />
                </div>
              </div>

              {/* Contact Info (Two Columns on Desktop) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Your Name</label>
                    <div className="relative group">
                      <User className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-[#2F3293] transition-colors" size={18} />
                      <input 
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#2F3293] transition-all"
                        required
                      />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Mobile Number</label>
                    <div className="relative group">
                      <Phone className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-[#2F3293] transition-colors" size={18} />
                      <input 
                        type="tel" 
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#2F3293] transition-all"
                        required
                      />
                    </div>
                </div>
              </div>

              {/* Requirement Description */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Detailed Requirement</label>
                <div className="relative group">
                  <MessageSquare className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-[#2F3293] transition-colors" size={18} />
                  <textarea 
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Describe quantity, specifications, brand preference, etc..." 
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#2F3293] focus:ring-2 focus:ring-blue-100 transition-all min-h-[120px]"
                  ></textarea>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full md:w-auto md:px-10 bg-[#ff6a00] hover:bg-[#e65100] text-white font-bold py-3.5 rounded-lg shadow-lg shadow-orange-200 hover:shadow-orange-300 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  {loading ? 'Submitting...' : <>Post Requirement <Send size={18} /></>}
                </button>
              </div>

            </form>
          </div>
        </div>

        {/* --- RIGHT SIDE: INFO WIDGET (1 Column) --- */}
        <div className="lg:col-span-1">
           {/* Card 1: Benefits */}
           <div className="bg-[#2F3293] text-white rounded-xl p-6 shadow-md mb-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white opacity-5 rounded-full -mr-10 -mt-10"></div>
              <h4 className="font-bold text-lg mb-4">Why Post Here?</h4>
              <ul className="space-y-4 text-sm text-blue-100">
                 <li className="flex gap-3"><div className="bg-white/20 p-1 rounded-full h-fit"><CheckCircle size={14}/></div> Get Genuine Quotes</li>
                 <li className="flex gap-3"><div className="bg-white/20 p-1 rounded-full h-fit"><CheckCircle size={14}/></div> Compare & Save Cost</li>
                 <li className="flex gap-3"><div className="bg-white/20 p-1 rounded-full h-fit"><CheckCircle size={14}/></div> Verified Suppliers Only</li>
              </ul>
           </div>

           {/* Card 2: Support */}
           <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-3">
                 <Phone size={24} />
              </div>
              <h4 className="font-bold text-gray-800">Need Help?</h4>
              <p className="text-xs text-gray-500 mt-1 mb-3">Our support team is here to assist you.</p>
              <a href="tel:+919876543210" className="text-lg font-bold text-[#2F3293] hover:underline">
                 +91-8750 052 475
              </a>
           </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPostRequirement;