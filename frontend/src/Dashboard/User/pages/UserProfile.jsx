import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { User, Briefcase, CreditCard, Save, CheckCircle, Upload, TrendingUp } from 'lucide-react';
import { toast } from 'react-hot-toast';

const UserProfile = () => {
  const { user, login } = useAuth(); // Login function chahiye state refresh karne ke liye
  
  // Logic: Agar user seller nahi hai, to 'business' tab hidden rahega initially
  const [activeTab, setActiveTab] = useState('personal'); 
  
  // State to handle "Become Seller" mode
  const [isUpgrading, setIsUpgrading] = useState(false);

  const [formData, setFormData] = useState({
    // ... (Purani fields same rahengi)
    fullName: user?.name || '',
    email: user?.email || '',
    mobile: user?.phone || '',
    companyName: '',
    gstNumber: '',
    address: '',
    // ... add other fields
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- UPGRADE HANDLER ---
  const handleBecomeSeller = () => {
    setIsUpgrading(true); // Form dikhao
    setActiveTab('business'); // Business tab par le jao
  };

  const handleSaveProfile = async (section) => {
    // API Call simulation
    toast.success("Details Saved!");

    // Agar banda upgrade kar raha tha aur business details bhar di
    if (isUpgrading && section === 'business') {
        toast.success("Congratulations! You are now a Seller.");
        // Yahan real app mein API call hogi jo backend me 'is_seller = 1' karegi
        // Uske baad user context reload hoga
        setIsUpgrading(false);
    }
  };

  // Helper Component for Tabs
  const TabItem = ({ id, label, icon: Icon, isCompleted, disabled }) => (
    <button 
      onClick={() => !disabled && setActiveTab(id)}
      disabled={disabled}
      className={`w-full flex items-center justify-between p-4 border-l-4 transition-all ${
        activeTab === id 
        ? 'bg-blue-50 border-blue-600 text-blue-800' 
        : disabled 
          ? 'bg-gray-50 text-gray-400 cursor-not-allowed'
          : 'bg-white border-transparent hover:bg-gray-50 text-gray-600'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon size={20} className={activeTab === id ? 'text-blue-600' : 'text-gray-400'} />
        <span className="font-medium text-sm">{label}</span>
      </div>
      {isCompleted && <CheckCircle size={16} className="text-green-500" />}
    </button>
  );

  return (
    <div className="max-w-6xl mx-auto">
      
      {/* HEADER WITH UPGRADE BUTTON */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-6 gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>
            <p className="text-sm text-gray-500">Manage your personal and account details</p>
        </div>
        
        {/* AGAR BUYER HAI TO YE DIKHAO */}
        {!user?.is_seller && !isUpgrading && (
            <div className="bg-orange-50 border border-orange-200 p-4 rounded-xl flex items-center gap-4 w-full md:w-auto">
                <div className="bg-orange-100 p-2 rounded-full text-orange-600">
                    <TrendingUp size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-orange-800">Want to Sell on IndiaBizz?</h4>
                    <p className="text-xs text-orange-600">List products & get leads.</p>
                </div>
                <button onClick={handleBecomeSeller} className="ml-auto bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-orange-700 transition">
                    Become a Seller
                </button>
            </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        
        {/* LEFT SIDE: Navigation Tabs */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden sticky top-24">
            <TabItem id="personal" label="Personal Profile" icon={User} isCompleted={true} />
            
            <div className="h-px bg-gray-100"></div>
            
            {/* Business Tab: Disabled if not seller AND not upgrading */}
            <TabItem 
                id="business" 
                label="Business Profile" 
                icon={Briefcase} 
                isCompleted={user?.is_seller} 
                disabled={!user?.is_seller && !isUpgrading}
            />
            
            <div className="h-px bg-gray-100"></div>
            
            <TabItem 
                id="bank" 
                label="Bank Details" 
                icon={CreditCard} 
                isCompleted={false}
                disabled={!user?.is_seller && !isUpgrading}
            />
          </div>
        </div>

        {/* RIGHT SIDE: Forms */}
        <div className="flex-1">
          
          {/* 1. PERSONAL PROFILE (Always Visible) */}
          {activeTab === 'personal' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-6 pb-2 border-b">Personal Information</h3>
              {/* ... (Existing Inputs: Name, Email, Phone) ... */}
              <div className="flex justify-end">
                <button className="bg-blue-600 text-white px-6 py-2.5 rounded-lg">Save Details</button>
              </div>
            </div>
          )}

          {/* 2. BUSINESS PROFILE (Visible if Seller OR Upgrading) */}
          {activeTab === 'business' && (
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-in slide-in-from-right-4">
               <h3 className="text-lg font-bold text-gray-800 mb-6 pb-2 border-b">
                   {isUpgrading ? 'Setup Your Business Profile' : 'Business Information'}
               </h3>
               
               {isUpgrading && (
                   <div className="mb-6 p-3 bg-blue-50 text-blue-700 text-sm rounded border border-blue-100">
                       ℹ️ Fill these details to activate your Seller Account.
                   </div>
               )}

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                      <label className="text-xs font-bold text-gray-500 uppercase mb-1">Company Name *</label>
                      <input name="companyName" onChange={handleChange} className="w-full p-2.5 border rounded-lg" />
                  </div>
                  <div>
                      <label className="text-xs font-bold text-gray-500 uppercase mb-1">GST Number *</label>
                      <input name="gstNumber" onChange={handleChange} className="w-full p-2.5 border rounded-lg" />
                  </div>
                  <div className="col-span-2">
                      <label className="text-xs font-bold text-gray-500 uppercase mb-1">Office Address *</label>
                      <textarea name="address" onChange={handleChange} className="w-full p-2.5 border rounded-lg"></textarea>
                  </div>
               </div>

               <div className="flex justify-end">
                 <button onClick={() => handleSaveProfile('business')} className="bg-green-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-green-700">
                    {isUpgrading ? 'Activate Seller Account' : 'Save Changes'}
                 </button>
               </div>
             </div>
          )}

          {/* Bank Details (Same logic) */}
        </div>
      </div>
    </div>
  );
};
export default UserProfile;