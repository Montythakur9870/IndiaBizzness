import React, { useState } from 'react';
import { Send, CheckCircle, Building2, User, Phone, Mail, MapPin, Briefcase } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { SERVER_URL } from '../../service/api'; // Assuming you have this constant

const ChannelPartnerForm = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '', mobile: '', email: '', company_name: '',
    address: '', contact_person: '', city_representation: '',
    present_activity: '', experience: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Adjust URL to your actual endpoint
      const res = await axios.post(`${SERVER_URL}/api/channel-partners`, formData);
      if (res.data.success) {
        toast.success("Application Submitted Successfully!");
        setFormData({
            name: '', mobile: '', email: '', company_name: '',
            address: '', contact_person: '', city_representation: '',
            present_activity: '', experience: ''
        });
      }
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Reusable Input Component
  const InputField = ({ label, name, type = "text", icon: Icon, placeholder }) => (
    <div className="space-y-2">
      <label className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
        {Icon && <Icon size={14} className="text-[#2F3293]" />} {label}
      </label>
      <input
        type={type}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        placeholder={placeholder}
        required
        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2F3293]/20 focus:border-[#2F3293] outline-none transition-all font-medium text-gray-700"
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-20 px-4">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl md:text-5xl font-black text-[#2F3293] tracking-tight">
            Become a <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500">Channel Partner</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed">
            If you have sales aptitude with strong will power and determination to succeed, 
            we invite you to join us for handsome gains. <span className="font-bold text-gray-900">No investment required.</span>
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#2F3293] via-purple-500 to-orange-500"></div>
          
          <form onSubmit={handleSubmit} className="p-8 md:p-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
              
              <InputField label="Full Name" name="name" icon={User} placeholder="Enter your full name" />
              <InputField label="Mobile Number" name="mobile" type="tel" icon={Phone} placeholder="10-digit mobile number" />
              
              <InputField label="Email Address" name="email" type="email" icon={Mail} placeholder="name@example.com" />
              <InputField label="Company / Firm Name" name="company_name" icon={Building2} placeholder="Your business name" />
              
              <div className="md:col-span-2">
                <InputField label="Full Address" name="address" icon={MapPin} placeholder="Complete mailing address" />
              </div>

              <InputField label="Contact Person Name" name="contact_person" icon={User} placeholder="Key contact person" />
              <InputField label="City of Representation" name="city_representation" icon={MapPin} placeholder="Which city will you represent?" />

              <div className="md:col-span-2">
                 <label className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2 mb-2">
                    <Briefcase size={14} className="text-[#2F3293]" /> Your Present Activity
                 </label>
                 <textarea name="present_activity" value={formData.present_activity} onChange={handleChange} rows="3" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2F3293]/20 focus:border-[#2F3293] outline-none transition-all font-medium text-gray-700" placeholder="Describe what you currently do..."></textarea>
              </div>

              <div className="md:col-span-2">
                 <label className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2 mb-2">
                    <TrendingUp size={14} className="text-[#2F3293]" /> Experience in Marketing / Sales
                 </label>
                 <textarea name="experience" value={formData.experience} onChange={handleChange} rows="3" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2F3293]/20 focus:border-[#2F3293] outline-none transition-all font-medium text-gray-700" placeholder="Details about your sales experience..."></textarea>
              </div>

            </div>

            <div className="mt-12 flex justify-center">
              <button 
                type="submit" 
                disabled={loading}
                className="group relative px-10 py-4 bg-[#2F3293] text-white font-bold rounded-2xl shadow-xl shadow-blue-900/20 hover:shadow-2xl hover:bg-[#242675] hover:-translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-3 text-lg tracking-wider uppercase">
                  {loading ? 'Submitting...' : 'Submit Application'} {!loading && <Send size={20} />}
                </span>
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

// Add icon import for TrendingUp manually since it wasn't in top imports
import { TrendingUp } from 'lucide-react';

export default ChannelPartnerForm;