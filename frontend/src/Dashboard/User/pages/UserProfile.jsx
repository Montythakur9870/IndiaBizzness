import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { 
    User, Building, MapPin, Save, Upload, Mail, Phone, Globe, 
    FileText, Briefcase, LayoutDashboard, Loader2, Calendar 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
    updateUserProfileApi, 
    getMyProfileApi, // ✅ सही API फंक्शन (URL की गलती से बचने के लिए)
    SERVER_URL,
    getCountries,
    getStates,
    getCities 
} from '../../../service/api'; 

const UserProfile = () => {
  const { user, setUser } = useAuth(); 
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [imgPreview, setImgPreview] = useState(null);

  // --- Location Data States ---
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [officeStates, setOfficeStates] = useState([]);
  const [officeCities, setOfficeCities] = useState([]);

  // --- Form State ---
  const [formData, setFormData] = useState({
    userImage: null, 
    fullName: '', mobileNumber: '', alternativeNumber: '', emailId: '', alternateEmailId: '',
    companyName: '', gstNumber: '', businessCategory: '', website: '', mainProducts: '', 
    description: '', date: '',
    country: 'India', state: '', city: '', pinCode: '', address: '',
    officeState: '', officeCity: '', officePinCode: '', officeAddress: ''
  });

  // --- 1. Load Initial Data ---
  useEffect(() => {
    loadCountries();
    fetchLatestProfile();
  }, []);

  // 🔥 CORE FUNCTION: Fetch Fresh Data from Database
  const fetchLatestProfile = async () => {
      setFetchLoading(true);
      try {
          // ✅ सही API कॉल (यह /api/users/profile पर जाएगी)
          const res = await getMyProfileApi(); 
          
          if(res.data.success) {
              const dbUser = res.data.user;
              console.log("Fetched User Data:", dbUser); // Debugging के लिए

              setFormData({
                fullName: dbUser.name || '',
                
                // 🔥 FIX: Database के 'phno' को यहाँ मैप किया गया है
                mobileNumber: dbUser.phno || dbUser.phone || '', 
                
                alternativeNumber: dbUser.alt_phone || '',
                emailId: dbUser.email || '',
                alternateEmailId: dbUser.alt_email || '',
                
                companyName: dbUser.company_name || '',
                gstNumber: dbUser.gst_number || '',
                businessCategory: dbUser.business_category || '',
                website: dbUser.website || '',
                mainProducts: dbUser.main_products || '',
                
                description: dbUser.description || dbUser.det || '', // New or Old column
                
                // Date Handling (YYYY-MM-DD format for input type="date")
                date: dbUser.record_date 
                      ? dbUser.record_date.split('T')[0] 
                      : (dbUser.det && dbUser.det.includes('-') ? dbUser.det.split('T')[0] : ''),

                country: dbUser.country || 'India', 
                state: dbUser.state || '', 
                city: dbUser.city || '', 
                pinCode: dbUser.pincode || dbUser.pin || '',
                address: dbUser.address || '', 

                officeState: dbUser.office_state || '',
                officeCity: dbUser.office_city || '',
                officePinCode: dbUser.office_pincode || '',
                officeAddress: dbUser.office_address || ''
              });

              // Image Preview Logic
              if (dbUser.image) {
                const imgPath = dbUser.image.startsWith('http') 
                    ? dbUser.image 
                    : `${SERVER_URL}/${dbUser.image.replace(/\\/g, '/')}`;
                setImgPreview(imgPath);
              }

              // Load Dropdowns automatically
              if (dbUser.country) loadStates(dbUser.country); 
              if (dbUser.state) loadCities(dbUser.state, 'personal');
              if (dbUser.country) loadOfficeStates(dbUser.country);
              if (dbUser.office_state) loadCities(dbUser.office_state, 'office');
              
              if(setUser) setUser(dbUser);
          }
      } catch (error) {
          console.error("Error fetching profile:", error);
          // 401 Error means Token Expired
          if(error.response && error.response.status === 401) {
              toast.error("Session Expired. Please Login Again.");
          } else {
              toast.error("Failed to load profile data");
          }
      } finally {
          setFetchLoading(false);
      }
  };

  // --- API Helpers ---
  const loadCountries = async () => { try { const res = await getCountries(); if(res.data.success) setCountries(res.data.countries || []); } catch(e){} };
  const loadStates = async (id) => { try { const res = await getStates(id); if(res.data.success) setStates(res.data.states || []); } catch(e){} };
  const loadOfficeStates = async (id) => { try { const res = await getStates(id); if(res.data.success) setOfficeStates(res.data.states || []); } catch(e){} };
  const loadCities = async (id, type) => { try { const res = await getCities(id); if(res.data.success) { type === 'personal' ? setCities(res.data.cities) : setOfficeCities(res.data.cities); } } catch(e){} };

  // --- Handlers ---
  const handleChange = (e) => { setFormData({ ...formData, [e.target.name]: e.target.value }); };
  const handleCountryChange = (e) => { const v = e.target.value; setFormData({ ...formData, country: v, state: '', city: '' }); loadStates(v); };
  const handleStateChange = (e) => { const v = e.target.value; setFormData({ ...formData, state: v, city: '' }); loadCities(v, 'personal'); };
  const handleOfficeStateChange = (e) => { const v = e.target.value; setFormData({ ...formData, officeState: v, officeCity: '' }); loadCities(v, 'office'); };
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) return toast.error("Max size 2MB");
      setFormData({ ...formData, userImage: file });
      setImgPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = new FormData();
    
    // Append fields manually to match backend controller expectations
    data.append('fullName', formData.fullName);
    data.append('mobileNumber', formData.mobileNumber); // Maps to phno
    data.append('alternativeNumber', formData.alternativeNumber);
    data.append('emailId', formData.emailId);
    data.append('alternateEmailId', formData.alternateEmailId);
    
    data.append('companyName', formData.companyName);
    data.append('gstNumber', formData.gstNumber);
    data.append('businessCategory', formData.businessCategory);
    data.append('website', formData.website);
    data.append('mainProducts', formData.mainProducts);
    data.append('description', formData.description);
    data.append('date', formData.date); // Maps to record_date

    data.append('country', formData.country);
    data.append('state', formData.state);
    data.append('city', formData.city);
    data.append('pinCode', formData.pinCode);
    data.append('address', formData.address);

    data.append('officeState', formData.officeState);
    data.append('officeCity', formData.officeCity);
    data.append('officePinCode', formData.officePinCode);
    data.append('officeAddress', formData.officeAddress);

    if (formData.userImage) data.append('userImage', formData.userImage);

    try {
      const res = await updateUserProfileApi(data); 
      if (res.data.success) {
        toast.success("Profile Updated Successfully!");
        fetchLatestProfile(); // Refresh Data
      } else { toast.error(res.data.message || "Failed to update"); }
    } catch (error) { console.error(error); toast.error("Server Error"); } 
    finally { setLoading(false); }
  };

  if (fetchLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={40}/></div>;

  return (
    <div className="max-w-5xl mx-auto pb-12 animate-in fade-in zoom-in-95 duration-500">
      <div className="mb-8"><h2 className="text-2xl font-bold text-gray-800">My Profile</h2><p className="text-sm text-gray-500">Manage your personal & business identity.</p></div>
      <form className="space-y-6" onSubmit={handleSubmit}>
        
        {/* Personal Info */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 border-b pb-3"><User className="text-[#2F3293]" size={20}/> Personal Information</h3>
            <div className="flex flex-col md:flex-row gap-8">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-32 h-32 rounded-full border-4 border-gray-100 bg-gray-50 overflow-hidden relative shadow-inner group">
                        {imgPreview ? <img src={imgPreview} alt="User" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-300"><User size={48} /></div>}
                        <div className="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center cursor-pointer" onClick={() => document.getElementById('fileInput').click()}><Upload className="text-white" size={24}/></div>
                    </div>
                    <label className="text-xs font-bold text-blue-600 cursor-pointer bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100">Change Photo<input id="fileInput" type="file" className="hidden" accept="image/*" onChange={handleImageChange} /></label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1">
                    <InputGroup label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} icon={User} />
                    
                    {/* 🔥 Corrected Mobile Input */}
                    <InputGroup label="Mobile Number" name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} icon={Phone} />
                    
                    <InputGroup label="Alt. Mobile" name="alternativeNumber" value={formData.alternativeNumber} onChange={handleChange} icon={Phone} placeholder="Optional"/>
                    <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Email ID (Read Only)</label><div className="relative"><Mail className="absolute left-3 top-3 text-gray-400" size={16}/><input value={formData.emailId} readOnly className="w-full pl-10 p-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed text-sm font-medium" /></div></div>
                    <InputGroup label="Alt. Email ID" name="alternateEmailId" value={formData.alternateEmailId} onChange={handleChange} icon={Mail} placeholder="Optional"/>
                </div>
            </div>
            
            {/* Address */}
            <div className="mt-8 pt-6 border-t border-gray-100">
                <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2"><MapPin size={16} className="text-gray-400"/> Residential Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Country</label><select name="country" value={formData.country} onChange={handleCountryChange} className="w-full p-2.5 border rounded-lg text-sm"><option value="">Select</option>{countries.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                    <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">State</label><select name="state" value={formData.state} onChange={handleStateChange} className="w-full p-2.5 border rounded-lg text-sm"><option value="">Select</option>{states.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                    <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">City</label><select name="city" value={formData.city} onChange={handleChange} className="w-full p-2.5 border rounded-lg text-sm"><option value="">Select</option>{cities.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                    <InputGroup placeholder="Pin Code" name="pinCode" value={formData.pinCode} onChange={handleChange} />
                    <div className="md:col-span-2"><InputGroup placeholder="Full Address / Street" name="address" value={formData.address} onChange={handleChange} /></div>
                </div>
            </div>
        </div>

        {/* Business Info */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 border-b pb-3"><Building className="text-orange-600" size={20}/> Business Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                <InputGroup label="Company Name" name="companyName" value={formData.companyName} onChange={handleChange} icon={Building} />
                <InputGroup label="GST Number" name="gstNumber" value={formData.gstNumber} onChange={handleChange} icon={FileText} />
                
                {/* 🔥 Date Field */}
                <InputGroup label="Established/Record Date" name="date" value={formData.date} onChange={handleChange} icon={Calendar} type="date" />

                <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Business Category</label><div className="relative"><Briefcase className="absolute left-3 top-3 text-gray-400" size={16}/><select name="businessCategory" value={formData.businessCategory} onChange={handleChange} className="w-full pl-10 p-2.5 border rounded-lg text-sm"><option value="">Select</option><option>Manufacturer</option><option>Trader</option><option>Service Provider</option><option>Distributor</option><option>Retailer</option></select></div></div>
                <InputGroup label="Website" name="website" value={formData.website} onChange={handleChange} placeholder="https://..." icon={Globe} />
            </div>
            <div className="mb-6"><InputGroup label="Main Products / Services" name="mainProducts" value={formData.mainProducts} onChange={handleChange} placeholder="e.g. CNC Machines, IT Services..." icon={LayoutDashboard} /></div>
            
            {/* Office Address */}
            <div className="mb-6 pt-6 border-t border-gray-100">
                <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2"><MapPin size={16} className="text-gray-400"/> Office Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">State</label><select name="officeState" value={formData.officeState} onChange={handleOfficeStateChange} className="w-full p-2.5 border rounded-lg text-sm"><option value="">Select</option>{(officeStates.length>0?officeStates:states).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                    <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">City</label><select name="officeCity" value={formData.officeCity} onChange={handleChange} className="w-full p-2.5 border rounded-lg text-sm"><option value="">Select</option>{officeCities.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                    <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Pincode</label><InputGroup placeholder="Pin Code" name="officePinCode" value={formData.officePinCode} onChange={handleChange} /></div>
                    <div className="md:col-span-3"><InputGroup placeholder="Full Office Address" name="officeAddress" value={formData.officeAddress} onChange={handleChange} /></div>
                </div>
            </div>
            
            {/* 🔥 Description Field */}
            <div className="pt-6 border-t border-gray-100">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">About Company / Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Describe your business..." className="w-full p-3 bg-white border border-gray-200 rounded-lg h-28 resize-none outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 text-sm"></textarea>
            </div>
        </div>

        <div className="flex justify-end sticky bottom-4 z-10"><button type="submit" disabled={loading} className="bg-[#2F3293] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#23256e] shadow-lg flex items-center gap-2 transition-all disabled:opacity-70"><Save size={18} /> {loading ? 'Saving...' : 'Save All Changes'}</button></div>
      </form>
    </div>
  );
};

const InputGroup = ({ label, name, value, onChange, placeholder, type = "text", icon: Icon, disabled=false }) => (
    <div>{label && <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">{label}</label>}<div className="relative group">{Icon && <Icon className="absolute left-3 top-3 text-gray-400 group-focus-within:text-[#2F3293] transition-colors" size={16}/>}<input type={type} name={name} value={value} onChange={onChange} disabled={disabled} placeholder={placeholder} className={`w-full p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:border-blue-500 ${Icon ? 'pl-10' : 'pl-3'} ${disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`} /></div></div>
);

export default UserProfile;