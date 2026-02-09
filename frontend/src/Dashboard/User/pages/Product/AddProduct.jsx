import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Upload, Trash2, Save, X, Globe, Youtube, Facebook, Instagram, Linkedin, Twitter,
  Loader2, MessageCircle, FileText, Link as LinkIcon, User, Mail, Phone, Hash, CheckCircle, AlertCircle
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../../../context/AuthContext";
import {
  getCategories, getSubCategories, addProductApi, updateProductApi,
  getProductBySlugApi, getCountries, getStates, getCities, SERVER_URL,
} from "../../../../service/api";
import TiptapEditor from "../../../../pages/TextEditor/TiptapEditor"; 

const COUNTRY_CODES = [
  { code: "+91", label: "India (+91)" },
  { code: "+1", label: "USA/Canada (+1)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+61", label: "Australia (+61)" },
];

const AddProduct = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");

  // Data Lists
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  const [mobileData, setMobileData] = useState({ code: "+91", number: "" });

  // Main Form Data
  const [formData, setFormData] = useState({
    name: "", slug: "", company_name: "", email: "", description: "",
    category_id: "", subcategory_id: "", price: "", quantity: "",
    price_unit: "Piece", stock_status: "In Stock", country: "", state: "", city: "",
    website_url: "", video_url: "",
    social_links: { 
        facebook: "", instagram: "", twitter: "", linkedin: "", 
        youtube: "", pinterest: "", whatsapp: "" 
    },
  });

  const [features, setFeatures] = useState([{ key: "", value: "" }]);
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  
  // Brochure Handling
  const [brochure, setBrochure] = useState(null);
  const [existingBrochure, setExistingBrochure] = useState(null); // Path string from DB
  const [removeBrochureFlag, setRemoveBrochureFlag] = useState(false); // Flag to tell backend to delete old

  useEffect(() => { loadInitialData(); }, []);

  useEffect(() => {
    if (!isEditMode && user) {
      setFormData((prev) => ({ ...prev, company_name: user.name || "", email: user.email || "" }));
      if (user.mobile || user.phone) {
        const rawMobile = user.mobile || user.phone || "";
        const foundCode = COUNTRY_CODES.find((c) => rawMobile.startsWith(c.code));
        if (foundCode) {
          setMobileData({ code: foundCode.code, number: rawMobile.replace(foundCode.code, "").trim() });
        } else {
          setMobileData({ code: "+91", number: rawMobile });
        }
      }
    }
  }, [user, isEditMode]);

  useEffect(() => { if (isEditMode) fetchProductDetails(); }, [id]);

  // --- Handlers ---
  const handleNameChange = (e) => {
    const val = e.target.value;
    const generatedSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    setFormData((prev) => ({ ...prev, name: val, slug: generatedSlug }));
  };

  const handleDescriptionChange = (content) => {
    setFormData((prev) => ({ ...prev, description: content }));
  };

  const loadInitialData = async () => {
    try {
      const catRes = await getCategories();
      if (catRes.data.success) setCategories(catRes.data.categories || []);
      const countryRes = await getCountries();
      if (countryRes.data.success) setCountries(countryRes.data.countries || []);
    } catch (error) { console.error(error); }
  };

  const fetchProductDetails = async () => {
    setDataLoading(true);
    try {
      const res = await getProductBySlugApi(id);
      if (res.data.success) {
        const product = res.data.product;
        
        // Parse Social Links safely
        let parsedSocial = { facebook: "", instagram: "", twitter: "", linkedin: "", youtube: "", pinterest: "", whatsapp: "" };
        if (product.social_links) {
          try { 
              const parsed = typeof product.social_links === 'string' ? JSON.parse(product.social_links) : product.social_links;
              parsedSocial = { ...parsedSocial, ...parsed }; 
          } catch (e) {}
        }

        // Mobile Split
        const rawMobile = product.mobile || "";
        const foundCode = COUNTRY_CODES.find((c) => rawMobile.toString().startsWith(c.code));
        if (foundCode) {
          setMobileData({ code: foundCode.code, number: rawMobile.toString().replace(foundCode.code, "").trim() });
        } else {
          setMobileData({ code: "+91", number: rawMobile });
        }

        setFormData({
          name: product.name,
          slug: product.slug,
          company_name: product.company_name || "",
          email: product.email || "",
          description: product.description || "",
          category_id: product.category_id || "",
          subcategory_id: product.subcategory_id || "",
          price: product.price,
          quantity: product.quantity,
          price_unit: product.p_unit || product.price_unit || "Piece",
          stock_status: product.quantity > 0 ? "In Stock" : "Out of Stock",
          country: product.country,
          state: product.state,
          city: product.city,
          website_url: product.website_url || "",
          video_url: product.video_url || "",
          social_links: parsedSocial,
        });

        if (product.category_id) {
          const subRes = await getSubCategories(1, "", product.category_id);
          if (subRes.data.success) setSubCategories(subRes.data.subcategories || []);
        }

        if (product.gallery_images) {
          try { setExistingImages(typeof product.gallery_images === 'string' ? JSON.parse(product.gallery_images) : product.gallery_images); } catch (e) { setExistingImages([]); }
        } else if (product.image) {
          setExistingImages([product.image]);
        }

        // Existing Brochure Logic
        if (product.brochure_path) {
            setExistingBrochure(product.brochure_path);
        }

        if (product.feature) {
          try {
            const parsed = typeof product.feature === 'string' ? JSON.parse(product.feature) : product.feature;
            setFeatures(Object.entries(parsed).map(([key, value]) => ({ key, value })));
          } catch (e) {}
        }
      }
    } catch (error) { toast.error("Could not load product"); } finally { setDataLoading(false); }
  };

  const handleFeatureChange = (index, field, value) => {
    const newFeatures = [...features];
    newFeatures[index][field] = value;
    setFeatures(newFeatures);
  };

  const handleCategoryChange = async (e) => {
    const catId = e.target.value;
    setFormData(prev => ({ ...prev, category_id: catId, subcategory_id: "" }));
    setSubCategories([]);
    if (!catId) return;
    try {
      const res = await getSubCategories(1, "", catId);
      if (res.data.success) setSubCategories(res.data.subcategories || []);
    } catch (error) { console.error(error); }
  };

  const handleCountryChange = async (e) => {
    const countryId = e.target.value;
    const countryObj = countries.find((c) => c.id == countryId);
    setFormData(prev => ({ ...prev, country: countryObj ? countryObj.name : "", state: "", city: "" }));
    setStates([]); setCities([]);
    if (!countryId) return;
    try {
      const res = await getStates(countryId);
      if (res.data.success) setStates(res.data.states || []);
    } catch (error) { console.error(error); }
  };

  const handleStateChange = async (e) => {
    const stateId = e.target.value;
    const stateObj = states.find((s) => s.id == stateId);
    setFormData(prev => ({ ...prev, state: stateObj ? stateObj.name : "", city: "" }));
    setCities([]);
    if (!stateId) return;
    try {
      const res = await getCities(stateId);
      if (res.data.success) setCities(res.data.cities || []);
    } catch (error) { console.error(error); }
  };

  const removeExistingImage = (indexToRemove) => {
    setExistingImages((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  // 🔥 VALIDATION: IMAGE < 200KB
  const handleImageUpload = (e) => {
      const files = Array.from(e.target.files);
      const validFiles = [];
      const MAX_SIZE = 200 * 1024; // 200KB

      files.forEach(file => {
          if (file.size > MAX_SIZE) {
              toast.error(`"${file.name}" is too large! (Max 200KB)`);
          } else {
              validFiles.push(file);
          }
      });

      if (validFiles.length > 0) {
          setImages(prev => [...prev, ...validFiles]);
          toast.success(`${validFiles.length} image(s) added.`);
      }
      e.target.value = null; // Reset input
  };

  // 🔥 VALIDATION: BROCHURE < 1MB
  const handleBrochureUpload = (e) => {
      const file = e.target.files[0];
      const MAX_SIZE = 1024 * 1024; // 1MB

      if (file) {
          if (file.size > MAX_SIZE) {
              toast.error("Brochure PDF is too large! (Max 1MB)");
              e.target.value = null;
              return;
          }
          setBrochure(file);
          setRemoveBrochureFlag(false); // If uploading new, don't just delete old, replace it
          toast.success("Brochure selected!");
      }
  };

  const handleRemoveBrochure = () => {
      setBrochure(null);
      setExistingBrochure(null);
      setRemoveBrochureFlag(true); // Tell backend to delete old file
  };

  // Tab Navigation Validation
  const handleNextTab = (currentTab) => {
    if (currentTab === "basic") {
        if (!formData.name || !formData.slug || !formData.company_name || !formData.email || !mobileData.number || !formData.category_id || !formData.subcategory_id || !formData.description) {
            toast.error("Please fill all required fields in Basic Info.");
            return;
        }
        setActiveTab("details");
    } else if (currentTab === "details") {
        if (!formData.price || !formData.price_unit || !formData.quantity || !formData.country || !formData.state || !formData.city) {
            toast.error("Please fill all required fields in Specifications.");
            return;
        }
        setActiveTab("media");
    } else if (currentTab === "media") {
        setActiveTab("social");
    }
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();

      Object.keys(formData).forEach((key) => {
        if (key !== "social_links") data.append(key, formData[key]);
      });

      const finalMobile = `${mobileData.code} ${mobileData.number}`;
      data.append("mobile", finalMobile);
      data.append("social_links", JSON.stringify(formData.social_links));

      const featureObj = {};
      features.forEach((f) => {
        if (f.key && f.value) featureObj[f.key] = f.value;
      });
      data.append("feature", JSON.stringify(featureObj));

      images.forEach((img) => data.append("images", img));
      
      const cleanExisting = existingImages.map(img => img.replace('uploads/', ''));
      data.append("existing_images", JSON.stringify(cleanExisting));

      // Handle Brochure Logic
      if (brochure) {
          data.append("brochure", brochure); // New file to upload
      } 
      if (removeBrochureFlag) {
          data.append("remove_brochure", "true"); // Flag to delete old
      }

      if (isEditMode) {
        await updateProductApi(id, data);
        toast.success("Product Updated Successfully!");
      } else {
        await addProductApi(data);
        toast.success("Product Listed Successfully!");
      }
      
      if(user?.role === 'admin') {
          navigate("/admin/my-products");
      } else {
          navigate("/dashboard/products");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  const renderTabButton = (id, label) => (
    <button type="button" onClick={() => setActiveTab(id)} className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === id ? "border-[#2F3293] text-[#2F3293]" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
      {label}
    </button>
  );

  if (dataLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={40} /></div>;

  return (
    <div className="max-w-5xl mx-auto p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{isEditMode ? "Edit Product" : "Add New Product"}</h1>
        <button onClick={() => navigate(-1)} className="p-2 border rounded-full hover:bg-gray-100"><X size={20} /></button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* TABS */}
        <div className="flex border-b bg-gray-50 overflow-x-auto">
          {renderTabButton("basic", "Basic Info")}
          {renderTabButton("details", "Specifications & Location")}
          {renderTabButton("media", "Media & Files")}
          {renderTabButton("social", "Social & Links")}
        </div>

        <div className="p-8">
          
          {/* --- TAB 1: BASIC INFO --- */}
          {activeTab === "basic" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Product Name <span className="text-red-500">*</span></label>
                  <input required className="w-full border p-3 rounded-lg focus:ring-1 focus:ring-[#2F3293] outline-none" value={formData.name} onChange={handleNameChange} placeholder="Enter product name" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Product Slug <span className="text-red-500">*</span></label>
                  <div className="flex items-center border rounded-lg bg-gray-50">
                    <span className="pl-3 text-gray-400"><LinkIcon size={14} /></span>
                    <input required className="w-full p-3 bg-transparent outline-none text-sm text-gray-600" value={formData.slug} onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))} />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-100">
                <h4 className="text-sm font-bold text-[#2F3293] mb-4 flex items-center gap-2"><User size={16} /> Contact Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Company / Contact Person <span className="text-red-500">*</span></label>
                      <input required className="w-full border p-3 rounded-lg bg-white" value={formData.company_name} onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))} placeholder="Company Name" />
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Mobile Number <span className="text-red-500">*</span></label>
                      <div className="flex">
                          <select className="border p-3 rounded-l-lg bg-gray-100 w-28 text-sm outline-none" value={mobileData.code} onChange={(e) => setMobileData(prev => ({ ...prev, code: e.target.value }))}>{COUNTRY_CODES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}</select>
                          <input required type="number" className="w-full border p-3 rounded-r-lg bg-white outline-none" value={mobileData.number} onChange={(e) => setMobileData(prev => ({ ...prev, number: e.target.value }))} placeholder="Mobile" />
                      </div>
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Email Address <span className="text-red-500">*</span></label>
                      <div className="relative">
                          <Mail size={16} className="absolute left-3 top-3.5 text-gray-400" />
                          <input required type="email" className="w-full border pl-10 p-3 rounded-lg bg-white" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} placeholder="Email" />
                      </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Category <span className="text-red-500">*</span></label>
                      <select required className="w-full border p-3 rounded-lg bg-white outline-none cursor-pointer" value={formData.category_id} onChange={handleCategoryChange}>
                          <option value="">Select Category</option>
                          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Sub Category <span className="text-red-500">*</span></label>
                      <select required className="w-full border p-3 rounded-lg bg-white outline-none cursor-pointer" value={formData.subcategory_id} onChange={(e) => setFormData(prev => ({ ...prev, subcategory_id: e.target.value }))} disabled={!formData.category_id}>
                          <option value="">Select Sub Category</option>
                          {subCategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                  </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2">Product Description <span className="text-red-500">*</span></label>
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                    <TiptapEditor content={formData.description} onChange={handleDescriptionChange} placeholder="Write a detailed description..." />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="button" onClick={() => handleNextTab("basic")} className="bg-[#2F3293] hover:bg-[#202275] text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md">Next Step</button>
              </div>
            </div>
          )}

          {/* --- TAB 2: DETAILS --- */}
          {activeTab === "details" && (
            <div className="space-y-8">
               
               <div>
                   <h3 className="font-bold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2"><Hash size={18} className="text-gray-400"/> Pricing & Inventory</h3>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Price (₹) <span className="text-red-500">*</span></label>
                          <input required type="number" className="w-full border p-3 rounded-lg" value={formData.price} onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))} placeholder="0.00" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Unit (e.g. Kg, Pc) <span className="text-red-500">*</span></label>
                          <input required className="w-full border p-3 rounded-lg" value={formData.price_unit} onChange={(e) => setFormData(prev => ({ ...prev, price_unit: e.target.value }))} placeholder="Unit" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Stock Quantity <span className="text-red-500">*</span></label>
                          <input required type="number" className="w-full border p-3 rounded-lg" value={formData.quantity} onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))} placeholder="Qty" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Availability <span className="text-red-500">*</span></label>
                          <select required className="w-full border p-3 rounded-lg bg-white" value={formData.stock_status} onChange={(e) => setFormData(prev => ({ ...prev, stock_status: e.target.value }))}>
                              <option>In Stock</option>
                              <option>Out of Stock</option>
                              <option>On Demand</option>
                          </select>
                      </div>
                   </div>
               </div>
               
               <div>
                   <h3 className="font-bold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2"><Globe size={18} className="text-gray-400"/> Location</h3>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <select required className="border p-3 rounded-lg bg-white" onChange={handleCountryChange} value={countries.find(c => c.name === formData.country)?.id || ""}><option value="">Select Country</option>{countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                      <select required className="border p-3 rounded-lg bg-white" onChange={handleStateChange} disabled={!states.length} value={states.find(s => s.name === formData.state)?.id || ""}><option value="">Select State</option>{states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
                      <select required className="border p-3 rounded-lg bg-white" onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))} disabled={!cities.length} value={formData.city}><option value="">Select City</option>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                   </div>
               </div>

               <div>
                   <div className="flex justify-between items-center border-b pb-2 mb-4">
                       <h3 className="font-bold text-gray-800 flex items-center gap-2"><FileText size={18} className="text-gray-400"/> Product Features</h3>
                       <button type="button" onClick={() => setFeatures([...features, { key: "", value: "" }])} className="text-[#2F3293] font-bold text-xs bg-blue-50 px-3 py-1 rounded hover:bg-blue-100 transition-colors">+ Add Row</button>
                   </div>
                   <div className="space-y-3 bg-gray-50 p-5 rounded-xl border border-gray-100">
                      {features.map((f, i) => (
                        <div key={i} className="flex gap-4 items-center">
                          <input placeholder="Label (e.g. Color)" className="flex-1 border p-2 rounded bg-white" value={f.key} onChange={(e) => handleFeatureChange(i, "key", e.target.value)} />
                          <input placeholder="Value (e.g. Red)" className="flex-1 border p-2 rounded bg-white" value={f.value} onChange={(e) => handleFeatureChange(i, "value", e.target.value)} />
                          <button type="button" onClick={() => setFeatures(features.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition-colors"><Trash2 size={18} /></button>
                        </div>
                      ))}
                      {features.length === 0 && <p className="text-center text-gray-400 text-sm italic">No features added yet.</p>}
                   </div>
               </div>

               <div className="flex justify-between mt-6 pt-4 border-t">
                  <button type="button" onClick={() => setActiveTab("basic")} className="text-gray-600 font-bold px-6 py-2 hover:bg-gray-100 rounded-lg transition-colors">Back</button>
                  <button type="button" onClick={() => handleNextTab("details")} className="bg-[#2F3293] hover:bg-[#202275] text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md">Next Step</button>
               </div>
            </div>
          )}

          {/* --- TAB 3: MEDIA --- */}
          {activeTab === "media" && (
            <div className="space-y-8">
              
              {/* Existing Images */}
              {isEditMode && existingImages.length > 0 && (
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <label className="block text-xs font-bold text-gray-500 mb-3 uppercase tracking-wider">Current Gallery</label>
                  <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300">
                    {existingImages.map((img, idx) => (
                      <div key={idx} className="w-24 h-24 rounded-lg border bg-white overflow-hidden relative shrink-0 group shadow-sm hover:shadow-md transition-all">
                        <img src={`${SERVER_URL}/uploads/${img.replace('uploads/', '')}`} className="w-full h-full object-cover" alt="product" />
                        <button type="button" onClick={() => removeExistingImage(idx)} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-80 group-hover:opacity-100 transition-opacity shadow-md hover:scale-110"><X size={12} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Image Upload */}
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-10 text-center bg-gray-50 hover:bg-blue-50/50 hover:border-blue-300 transition-all relative group">
                  <input type="file" multiple name="images" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                  <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm group-hover:scale-110 transition-transform">
                      <Upload className="text-[#2F3293]" size={32} />
                  </div>
                  <p className="font-bold text-gray-800 text-lg">Upload Product Images</p>
                  <p className="text-xs text-gray-500 mt-2">Supports: JPG, PNG, WEBP</p>
                  <p className="text-xs text-red-500 font-medium mt-1">Max Size: 200KB per image</p>
                  {images.length > 0 && <span className="inline-block mt-4 px-4 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold animate-pulse">{images.length} New Images Selected</span>}
                </div>

                {/* Brochure Upload */}
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-10 text-center bg-gray-50 hover:bg-orange-50/50 hover:border-orange-300 transition-all relative group">
                  <input type="file" name="brochure" accept="application/pdf" onChange={handleBrochureUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                  <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm group-hover:scale-110 transition-transform">
                      <FileText className="text-orange-500" size={32} />
                  </div>
                  <p className="font-bold text-gray-800 text-lg">Upload Product Brochure</p>
                  <p className="text-xs text-gray-500 mt-2">Supports: PDF Only</p>
                  <p className="text-xs text-red-500 font-medium mt-1">Max Size: 1MB</p>
                </div>
              </div>

              {/* Brochure Preview & Action */}
              {(brochure || (existingBrochure && !removeBrochureFlag)) && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center gap-4">
                          <div className="bg-green-100 p-2 rounded-lg text-green-600">
                              <CheckCircle size={24}/>
                          </div>
                          <div>
                              <p className="text-sm font-bold text-green-800">Brochure Attached</p>
                              <p className="text-xs text-green-600 truncate max-w-[200px]">
                                  {brochure ? brochure.name : "Current Brochure on Server"}
                              </p>
                          </div>
                      </div>
                      <button type="button" onClick={handleRemoveBrochure} className="text-red-500 hover:bg-red-100 p-2 rounded-lg transition-colors flex items-center gap-2 text-xs font-bold">
                          <Trash2 size={16}/> Remove
                      </button>
                  </div>
              )}

              <div className="pt-4 border-t">
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2"><Youtube size={18} className="text-red-600"/> YouTube Video URL (Optional)</label>
                <input className="w-full border p-3 rounded-lg focus:ring-1 focus:ring-red-500 outline-none" value={formData.video_url} onChange={(e) => setFormData(prev => ({ ...prev, video_url: e.target.value }))} placeholder="https://youtube.com/watch?v=..." />
              </div>

              <div className="flex justify-between mt-6 pt-4 border-t">
                  <button type="button" onClick={() => setActiveTab("details")} className="text-gray-600 font-bold px-6 py-2 hover:bg-gray-100 rounded-lg transition-colors">Back</button>
                  <button type="button" onClick={() => setActiveTab("social")} className="bg-[#2F3293] hover:bg-[#202275] text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md">Next Step</button>
              </div>
            </div>
          )}

          {/* --- TAB 4: SOCIAL --- */}
          {activeTab === "social" && (
            <div className="space-y-8 max-w-4xl mx-auto">
              
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                  <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2"><Globe size={18} className="text-blue-500"/> Company Website</label>
                  <div className="relative">
                    <input className="w-full border pl-4 p-3 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none" placeholder="https://yourwebsite.com" value={formData.website_url} onChange={(e) => setFormData(prev => ({ ...prev, website_url: e.target.value }))} />
                  </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {/* Helper Component for cleaner JSX */}
                 <SocialInput icon={Facebook} color="text-blue-600" placeholder="Facebook Profile URL" value={formData.social_links.facebook} onChange={(v) => setFormData(prev => ({...prev, social_links: {...prev.social_links, facebook: v}}))} />
                 <SocialInput icon={Instagram} color="text-pink-600" placeholder="Instagram Profile URL" value={formData.social_links.instagram} onChange={(v) => setFormData(prev => ({...prev, social_links: {...prev.social_links, instagram: v}}))} />
                 <SocialInput icon={Twitter} color="text-sky-500" placeholder="Twitter Profile URL" value={formData.social_links.twitter} onChange={(v) => setFormData(prev => ({...prev, social_links: {...prev.social_links, twitter: v}}))} />
                 <SocialInput icon={Linkedin} color="text-blue-700" placeholder="LinkedIn Profile URL" value={formData.social_links.linkedin} onChange={(v) => setFormData(prev => ({...prev, social_links: {...prev.social_links, linkedin: v}}))} />
                 <SocialInput icon={Youtube} color="text-red-600" placeholder="YouTube Channel URL" value={formData.social_links.youtube} onChange={(v) => setFormData(prev => ({...prev, social_links: {...prev.social_links, youtube: v}}))} />
                 <SocialInput icon={Hash} color="text-red-500" placeholder="Pinterest Profile URL" value={formData.social_links.pinterest} onChange={(v) => setFormData(prev => ({...prev, social_links: {...prev.social_links, pinterest: v}}))} />
                 <div className="relative">
                    <div className="absolute left-3 top-3.5 text-green-500"><MessageCircle size={20}/></div>
                    <input type="number" className="w-full border pl-10 p-3 rounded-xl focus:ring-2 focus:ring-green-100 outline-none" placeholder="WhatsApp Number (e.g. 9876543210)" value={formData.social_links.whatsapp} onChange={(e) => setFormData(prev => ({...prev, social_links: {...prev.social_links, whatsapp: e.target.value}}))} />
                 </div>
              </div>

              <div className="flex justify-between mt-8 pt-6 border-t">
                  <button type="button" onClick={() => setActiveTab("media")} className="text-gray-600 font-bold px-6 py-2 hover:bg-gray-100 rounded-lg transition-colors">Back</button>
                  <button type="submit" disabled={loading} className="w-full md:w-auto bg-[#2F3293] text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-[#1a1c5e] shadow-xl hover:shadow-2xl transition-all flex justify-center items-center gap-3 transform hover:-translate-y-1">
                    {loading ? <><Loader2 className="animate-spin" /> Processing...</> : <><Save size={20} /> {isEditMode ? "Update Product" : "Publish Product"}</>}
                  </button>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

// Helper Component for Social Inputs
const SocialInput = ({ icon: Icon, color, placeholder, value, onChange }) => (
    <div className="relative group">
        <div className={`absolute left-3 top-3.5 ${color} transition-transform group-hover:scale-110`}>
            <Icon size={20} />
        </div>
        <input 
            className="w-full border border-gray-200 pl-10 p-3 rounded-xl focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all" 
            placeholder={placeholder} 
            value={value} 
            onChange={(e) => onChange(e.target.value)} 
        />
    </div>
);

export default AddProduct;