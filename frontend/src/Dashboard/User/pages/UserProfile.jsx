import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { 
    User, Building, MapPin, Save, Upload, Mail, Phone, Globe, 
    FileText, Briefcase, CheckCircle 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { updateUserProfileApi, SERVER_URL } from '../../../service/api'; 

const UserProfile = () => {
  const { user, setUser } = useAuth(); // Context se user data le rahe hain
  const [loading, setLoading] = useState(false);
  const [imgPreview, setImgPreview] = useState(null);

  // --- 1. INITIAL STATE (Default Empty Strings) ---
  const [formData, setFormData] = useState({
    // Personal Info
    userImage: null, 
    fullName: '',
    mobileNumber: '',
    alternativeNumber: '',
    emailId: '',
    alternateEmailId: '',
    
    // Company Info
    companyName: '',
    gstNumber: '',
    businessCategory: '',
    otherBusinessType: '',
    website: '',
    
    // Personal Address
    country: 'India',
    state: '',
    city: '',
    pinCode: '',
    address: '', // Maps to DB 'street'

    // Office Address
    officeState: '',
    officeCity: '',
    officePinCode: '',
    officeAddress: '',
    
    // Descriptions
    mainProducts: '',
    companyDetails: '', 
    description: '' 
  });

  // --- 2. LOAD DATA ON MOUNT (Mapping Backend -> Frontend) ---
  useEffect(() => {
    console.log("User Data Received in Profile:", user); // DEBUGGING: Check Console

    if (user) {
      setFormData(prev => ({
        ...prev,
        
        // --- PERSONAL INFO ---
        // Backend key: user.name -> Frontend key: fullName
        fullName: user.name || '',
        mobileNumber: user.phone || '',
        alternativeNumber: user.alt_phone || '', 
        emailId: user.email || '',
        alternateEmailId: user.alt_email || '',
        
        // --- BUSINESS INFO ---
        companyName: user.company_name || '',
        gstNumber: user.gst_number || '',
        businessCategory: user.business_category || '',
        otherBusinessType: user.other_business_type || '',
        website: user.website || '',

        // --- PERSONAL ADDRESS ---
        country: user.country || 'India',
        state: user.state || '',
        city: user.city || '',
        pinCode: user.pincode || '', // DB me 'pincode' h
        address: user.street || '',  // DB me 'street' h

        // --- OFFICE ADDRESS ---
        officeState: user.office_state || '',
        officeCity: user.office_city || '',
        officePinCode: user.office_pincode || '',
        officeAddress: user.office_address || '',
        
        // --- DETAILS ---
        mainProducts: user.main_products || '',
        companyDetails: user.company_details || '',
        description: user.description || ''
      }));

      // Image Preview Logic
      if (user.user_image) {
        // Replace backslashes with forward slashes for URL
        const cleanPath = user.user_image.replace(/\\/g, '/');
        setImgPreview(`${SERVER_URL}/${cleanPath}`);
      }
    }
  }, [user]);

  // --- 3. HANDLERS ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB Limit
          return toast.error("Image size must be less than 2MB");
      }
      setFormData({ ...formData, userImage: file });
      setImgPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    
    // Sirf wahi fields append karein jo empty/null nahi hain (User Image ko chhod kar)
    Object.keys(formData).forEach(key => {
      if (key !== 'userImage' && formData[key] !== null && formData[key] !== undefined) {
          data.append(key, formData[key]);
      }
    });

    // Image alag se append karein
    if (formData.userImage) {
      data.append('userImage', formData.userImage);
    }

    try {
      const res = await updateUserProfileApi(data); 
      
      if (res.data.success) {
        toast.success("Profile Updated Successfully!");
        // Context update karein taki header me photo/name turant change ho jaye
        if(setUser) setUser(res.data.user); 
      } else {
        toast.error(res.data.message || "Failed to update");
      }
    } catch (error) {
      console.error(error);
      toast.error("Server Error: Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-12 animate-in fade-in zoom-in-95 duration-500">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>
            <p className="text-sm text-gray-500">Manage your personal & business identity.</p>
        </div>
        <button 
            onClick={handleSubmit} 
            disabled={loading} 
            className="bg-[#2F3293] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#23256e] shadow-lg shadow-blue-900/20 flex items-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
            <Save size={18} /> {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>

        {/* =========================================
            SECTION 1: PERSONAL INFORMATION
           ========================================= */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 border-b pb-3">
                <User className="text-[#2F3293]" size={20}/> Personal Information
            </h3>
            
            <div className="flex flex-col md:flex-row gap-8">
                {/* Profile Image Upload */}
                <div className="flex flex-col items-center gap-3">
                    <div className="w-32 h-32 rounded-full border-4 border-gray-100 bg-gray-50 overflow-hidden relative shadow-inner group">
                        {imgPreview ? (
                            <img src={imgPreview} alt="User" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-300">
                                <User size={48} />
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center transition-all cursor-pointer" onClick={() => document.getElementById('fileInput').click()}>
                            <Upload className="text-white opacity-90" size={24}/>
                        </div>
                    </div>
                    <label className="text-xs font-bold text-blue-600 cursor-pointer bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 transition">
                        Change Photo
                        <input id="fileInput" type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                    </label>
                </div>

                {/* Personal Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1">
                    <InputGroup label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} icon={User} />
                    <InputGroup label="Mobile Number" name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} icon={Phone} />
                    <InputGroup label="Alt. Number" name="alternativeNumber" value={formData.alternativeNumber} onChange={handleChange} icon={Phone} placeholder="Optional" />
                    
                    {/* Read Only Email */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Email ID (Read Only)</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 text-gray-400" size={16}/>
                            <input value={formData.emailId} readOnly className="w-full pl-10 p-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed text-sm font-medium focus:outline-none" />
                        </div>
                    </div>
                    
                    <InputGroup label="Alt. Email ID" name="alternateEmailId" value={formData.alternateEmailId} onChange={handleChange} icon={Mail} placeholder="Optional" />
                </div>
            </div>
            
            {/* Personal Address */}
            <div className="mt-8 pt-6 border-t border-gray-100">
                <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2"><MapPin size={16} className="text-gray-400"/> Residential Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative">
                        <Globe className="absolute left-3 top-3 text-gray-400" size={16}/>
                        <select name="country" value={formData.country} onChange={handleChange} className="w-full pl-10 p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 text-sm transition-all appearance-none">
                            <option>India</option>
                            <option>Other</option>
                        </select>
                    </div>
                    <InputGroup placeholder="State" name="state" value={formData.state} onChange={handleChange} />
                    <InputGroup placeholder="City" name="city" value={formData.city} onChange={handleChange} />
                    <InputGroup placeholder="Pin Code" name="pinCode" value={formData.pinCode} onChange={handleChange} />
                    <div className="md:col-span-2">
                        <InputGroup placeholder="Full Address / Street" name="address" value={formData.address} onChange={handleChange} />
                    </div>
                </div>
            </div>
        </div>

        {/* =========================================
            SECTION 2: BUSINESS INFORMATION
           ========================================= */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between border-b pb-3 mb-6">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <Building className="text-orange-600" size={20}/> Business Information
                </h3>
                <span className="text-[10px] bg-orange-50 text-orange-600 px-2 py-1 rounded border border-orange-100 font-bold">Optional for Buyers</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                <InputGroup label="Company Name" name="companyName" value={formData.companyName} onChange={handleChange} icon={Building} />
                <InputGroup label="GST Number" name="gstNumber" value={formData.gstNumber} onChange={handleChange} icon={FileText} />
                
                {/* Business Category */}
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Business Category</label>
                    <div className="relative">
                        <Briefcase className="absolute left-3 top-3 text-gray-400" size={16}/>
                        <select name="businessCategory" value={formData.businessCategory} onChange={handleChange} className="w-full pl-10 p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 text-sm transition-all appearance-none">
                            <option value="">Select Category</option>
                            <option value="Manufacturer">Manufacturer</option>
                            <option value="Wholesaler">Wholesaler</option>
                            <option value="Retailer">Retailer</option>
                            <option value="Service Provider">Service Provider</option>
                            <option value="Trader">Trader</option>
                            <option value="Exporter">Exporter</option>
                        </select>
                    </div>
                </div>

                <InputGroup label="Other Business Type" name="otherBusinessType" value={formData.otherBusinessType} onChange={handleChange} />
                
                <div className="md:col-span-2">
                    <InputGroup label="Website URL" name="website" value={formData.website} onChange={handleChange} placeholder="https://www.yourcompany.com" icon={Globe} />
                </div>
            </div>

            {/* Office Address */}
            <div className="mb-6 pt-6 border-t border-gray-100">
                <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2"><MapPin size={16} className="text-gray-400"/> Office Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <InputGroup placeholder="Office State" name="officeState" value={formData.officeState} onChange={handleChange} />
                    <InputGroup placeholder="Office City" name="officeCity" value={formData.officeCity} onChange={handleChange} />
                    <InputGroup placeholder="Pin Code" name="officePinCode" value={formData.officePinCode} onChange={handleChange} />
                    <div className="md:col-span-3">
                        <InputGroup placeholder="Full Office Address" name="officeAddress" value={formData.officeAddress} onChange={handleChange} />
                    </div>
                </div>
            </div>

            {/* Descriptions */}
            <div className="space-y-4 pt-6 border-t border-gray-100">
                <InputGroup label="Main Products You Sell" name="mainProducts" value={formData.mainProducts} onChange={handleChange} placeholder="e.g. Steel Pipes, Cotton Fabric, Solar Panels..." />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Company Details</label>
                        <textarea name="companyDetails" value={formData.companyDetails} onChange={handleChange} placeholder="Describe your company history, vision, etc." className="w-full p-3 bg-white border border-gray-200 rounded-lg h-28 resize-none outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 text-sm transition-all"></textarea>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">General Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Any other info you want to display on profile..." className="w-full p-3 bg-white border border-gray-200 rounded-lg h-28 resize-none outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 text-sm transition-all"></textarea>
                    </div>
                </div>
            </div>
        </div>

      </form>
    </div>
  );
};

// --- Reusable Input Component ---
const InputGroup = ({ label, name, value, onChange, placeholder, type = "text", icon: Icon }) => (
    <div>
        {label && <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">{label}</label>}
        <div className="relative group">
            {Icon && <Icon className="absolute left-3 top-3 text-gray-400 group-focus-within:text-[#2F3293] transition-colors" size={16}/>}
            <input 
                type={type}
                name={name} 
                value={value} 
                onChange={onChange} 
                placeholder={placeholder}
                className={`w-full p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm transition-all ${Icon ? 'pl-10' : 'pl-3'}`} 
            />
        </div>
    </div>
);

export default UserProfile;