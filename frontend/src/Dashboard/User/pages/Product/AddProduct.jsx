import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Upload, Trash2, Save, X, Globe, Youtube, Facebook, Instagram, Linkedin, Twitter,
  Loader2, MessageCircle, FileText, Link as LinkIcon, User, Mail, Phone
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../../../context/AuthContext";
import {
  getCategories, getSubCategories, addProductApi, updateProductApi,
  getProductBySlugApi, getCountries, getStates, getCities, SERVER_URL,
} from "../../../../service/api";

const COUNTRY_CODES = [
  { code: "+91", label: "India (+91)" },
  { code: "+1", label: "USA/Canada (+1)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+61", label: "Australia (+61)" },
  // ... add more as needed
];

const AddProduct = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");

  // Data States
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  // Mobile State
  const [mobileData, setMobileData] = useState({ code: "+91", number: "" });

  // Form State
  const [formData, setFormData] = useState({
    name: "", slug: "", company_name: "", email: "", description: "",
    category_id: "", subcategory_id: "", price: "", quantity: "",
    price_unit: "Piece", stock_status: "In Stock", country: "", state: "", city: "",
    website_url: "", video_url: "",
    social_links: { facebook: "", instagram: "", twitter: "", linkedin: "", youtube: "", pinterest: "", whatsapp: "" },
  });

  const [features, setFeatures] = useState([{ key: "", value: "" }]);
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [brochure, setBrochure] = useState(null);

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

  const handleNameChange = (e) => {
    const val = e.target.value;
    const generatedSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    setFormData((prev) => ({ ...prev, name: val, slug: generatedSlug }));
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
        let parsedSocial = { facebook: "", instagram: "", twitter: "", linkedin: "", youtube: "", pinterest: "", whatsapp: "" };
        if (product.social_links) {
          try { parsedSocial = { ...parsedSocial, ...JSON.parse(product.social_links) }; } catch (e) {}
        }

        const rawMobile = product.mobile || "";
        const foundCode = COUNTRY_CODES.find((c) => rawMobile.toString().startsWith(c.code));
        if (foundCode) {
          setMobileData({ code: foundCode.code, number: rawMobile.toString().replace(foundCode.code, "").trim() });
        } else {
          setMobileData({ code: "+91", number: rawMobile });
        }

        setFormData({
          name: product.name, // Use 'name' not 'pname' based on your DB schema
          slug: product.slug,
          company_name: product.company_name || "",
          email: product.email || "",
          description: product.description || "",
          category_id: product.category_id,
          subcategory_id: product.subcategory_id,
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
          try { setExistingImages(JSON.parse(product.gallery_images)); } catch (e) { setExistingImages([]); }
        } else if (product.image) {
          setExistingImages([product.image]);
        }

        if (product.feature) {
          try {
            const parsed = JSON.parse(product.feature);
            // 🔥 Convert Object back to Array for state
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
    setFormData({ ...formData, category_id: catId, subcategory_id: "" });
    setSubCategories([]);
    if (!catId) return;
    try {
      const res = await getSubCategories(1, "", catId);
      if (res.data.success) setSubCategories(res.data.subcategories || []);
    } catch (error) { console.error(error); }
  };

  // ... (handleCountryChange, handleStateChange same as before) ...
  const handleCountryChange = async (e) => {
    const countryId = e.target.value;
    const countryObj = countries.find((c) => c.id == countryId);
    setFormData({ ...formData, country: countryObj ? countryObj.name : "", state: "", city: "" });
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
    setFormData({ ...formData, state: stateObj ? stateObj.name : "", city: "" });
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

      // 🔥 FIX: Correctly structure features object
      const featureObj = {};
      features.forEach((f) => {
        if (f.key && f.value) featureObj[f.key] = f.value;
      });
      data.append("feature", JSON.stringify(featureObj));

      // 🔥 Append Images
      images.forEach((img) => data.append("images", img));
      
      // 🔥 Clean Existing Images Path (Remove uploads/ prefix if present)
      // This ensures backend gets clean paths to work with
      const cleanExisting = existingImages.map(img => img.replace('uploads/', ''));
      data.append("existing_images", JSON.stringify(cleanExisting));

      if (brochure) data.append("brochure", brochure);

      if (isEditMode) {
        await updateProductApi(id, data);
        toast.success("Product Updated Successfully!");
      } else {
        await addProductApi(data);
        toast.success("Product Listed Successfully!");
      }
      navigate("/dashboard/products");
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
        <div className="flex border-b bg-gray-50 overflow-x-auto">
          {renderTabButton("basic", "Basic Info")}
          {renderTabButton("details", "Specifications & Location")}
          {renderTabButton("media", "Media & Files")}
          {renderTabButton("social", "Social & Links")}
        </div>

        <div className="p-8">
          {/* 1. BASIC INFO */}
          {activeTab === "basic" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Product Name *</label>
                  <input required className="w-full border p-3 rounded-lg focus:ring-1 focus:ring-blue-500" value={formData.name} onChange={handleNameChange} placeholder="Enter product name" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Product Slug</label>
                  <div className="flex items-center border rounded-lg bg-gray-50">
                    <span className="pl-3 text-gray-400"><LinkIcon size={14} /></span>
                    <input className="w-full p-3 bg-transparent outline-none text-sm text-gray-600" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <h3 className="text-sm font-bold text-blue-800 mb-3 flex items-center gap-2"><User size={16} /> Seller Contact Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Contact Person / Company</label>
                    <input className="w-full border p-3 rounded-lg bg-white" value={formData.company_name} onChange={(e) => setFormData({ ...formData, company_name: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Mobile Number</label>
                    <div className="flex">
                      <select className="border p-3 rounded-l-lg bg-gray-100 text-sm font-bold w-24 outline-none" value={mobileData.code} onChange={(e) => setMobileData({ ...mobileData, code: e.target.value })}>
                        {COUNTRY_CODES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
                      </select>
                      <input type="number" className="w-full border p-3 rounded-r-lg bg-white outline-none" value={mobileData.number} onChange={(e) => setMobileData({ ...mobileData, number: e.target.value })} placeholder="Enter number" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail size={14} className="absolute left-3 top-3.5 text-gray-400" />
                      <input className="w-full border pl-9 p-3 rounded-lg bg-white" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Category *</label>
                  <select required className="w-full border p-3 rounded-lg bg-white" value={formData.category_id} onChange={handleCategoryChange}>
                    <option value="">Select Category</option>
                    {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Sub Category *</label>
                  <select required className="w-full border p-3 rounded-lg bg-white" value={formData.subcategory_id} onChange={(e) => setFormData({ ...formData, subcategory_id: e.target.value })} disabled={!formData.category_id}>
                    <option value="">Select Sub Category</option>
                    {subCategories?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Product Description</label>
                <textarea rows="4" className="w-full border p-3 rounded-lg" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe your product..."></textarea>
              </div>

              <div className="flex justify-end">
                <button type="button" onClick={() => setActiveTab("details")} className="bg-[#2F3293] text-white px-6 py-2 rounded-lg font-bold">Next Step</button>
              </div>
            </div>
          )}

          {/* 2. DETAILS */}
          {activeTab === "details" && (
            <div className="space-y-6">
              <h3 className="font-bold text-gray-800 border-b pb-2">Pricing & Inventory</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Price (₹)</label>
                  <input type="number" className="w-full border p-3 rounded-lg" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Unit</label>
                  <input className="w-full border p-3 rounded-lg" value={formData.price_unit} onChange={(e) => setFormData({ ...formData, price_unit: e.target.value })} placeholder="Pc/Kg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Stock Qty</label>
                  <input type="number" className="w-full border p-3 rounded-lg" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Stock Status</label>
                  <select className="w-full border p-3 rounded-lg bg-white" value={formData.stock_status} onChange={(e) => setFormData({ ...formData, stock_status: e.target.value })}>
                    <option>In Stock</option><option>On Demand</option><option>Out of Stock</option>
                  </select>
                </div>
              </div>

              <h3 className="font-bold text-gray-800 border-b pb-2 pt-4">Location</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select className="border p-3 rounded-lg bg-white" onChange={handleCountryChange}>
                  <option value="">Select Country</option>
                  {countries?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select className="border p-3 rounded-lg bg-white" onChange={handleStateChange} disabled={!states.length}>
                  <option value="">Select State</option>
                  {states?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <select className="border p-3 rounded-lg bg-white" onChange={(e) => setFormData({ ...formData, city: e.target.value })} disabled={!cities.length}>
                  <option value="">Select City</option>
                  {cities?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              {/* 🔥 FIXED FEATURE SECTION */}
              <h3 className="font-bold text-gray-800 border-b pb-2 pt-4 flex justify-between">
                <span>Dynamic Features</span>
                <button type="button" onClick={() => setFeatures([...features, { key: "", value: "" }])} className="text-[#2F3293] text-xs flex items-center gap-1">+ Add Row</button>
              </h3>
              <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                {features.map((f, i) => (
                  <div key={i} className="flex gap-4">
                    <input placeholder="Label (e.g. Material)" className="flex-1 border p-2 rounded" value={f.key} onChange={(e) => handleFeatureChange(i, "key", e.target.value)} />
                    <input placeholder="Value (e.g. Iron)" className="flex-1 border p-2 rounded" value={f.value} onChange={(e) => handleFeatureChange(i, "value", e.target.value)} />
                    <button type="button" onClick={() => setFeatures(features.filter((_, idx) => idx !== i))} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={18} /></button>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-6">
                  <button type="button" onClick={() => setActiveTab("basic")} className="text-gray-500 font-bold px-6 py-2">Back</button>
                  <button type="button" onClick={() => setActiveTab("media")} className="bg-[#2F3293] text-white px-6 py-2 rounded-lg font-bold">Next Step</button>
              </div>
            </div>
          )}

          {/* 3. MEDIA */}
          {activeTab === "media" && (
            <div className="space-y-8">
              {isEditMode && existingImages.length > 0 && (
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-500 mb-2">Current Images (Click X to remove)</label>
                  <div className="flex gap-4 overflow-x-auto pb-4">
                    {existingImages.map((img, idx) => (
                      <div key={idx} className="w-24 h-24 rounded-lg border overflow-hidden relative shrink-0 group shadow-sm hover:shadow-md transition-all">
                        {/* 🔥 Added SERVER_URL for proper preview */}
                        <img src={`${SERVER_URL}/uploads/${img.replace('uploads/', '')}`} className="w-full h-full object-cover" alt="product" />
                        <button type="button" onClick={() => removeExistingImage(idx)} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:scale-110"><X size={12} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-white transition-colors relative">
                  <input type="file" multiple name="images" accept="image/*" onChange={(e) => e.target.files && setImages([...images, ...Array.from(e.target.files)])} className="absolute inset-0 opacity-0 cursor-pointer" />
                  <Upload className="mx-auto text-gray-400 mb-4" size={40} />
                  <p className="font-bold text-gray-700">Upload Product Images</p>
                  <p className="text-xs text-gray-400 mt-2">JPG, PNG (Max 5MB)</p>
                  {images.length > 0 && <p className="mt-4 text-green-600 font-bold">{images.length} New Files Selected</p>}
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-white transition-colors relative">
                  <input type="file" name="brochure" accept="application/pdf" onChange={(e) => setBrochure(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                  <FileText className="mx-auto text-red-400 mb-4" size={40} />
                  <p className="font-bold text-gray-700">Upload Brochure (PDF)</p>
                  <p className="text-xs text-gray-400 mt-2">Max 10MB</p>
                  {brochure && <p className="mt-4 text-green-600 font-bold text-xs truncate">{brochure.name}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 gap-1 flex items-center"><Youtube size={14} className="text-red-600" /> YouTube Video URL</label>
                <input className="w-full border p-3 rounded-lg" value={formData.video_url} onChange={(e) => setFormData({ ...formData, video_url: e.target.value })} placeholder="https://youtube.com/..." />
              </div>
              <div className="flex justify-between mt-6">
                  <button type="button" onClick={() => setActiveTab("details")} className="text-gray-500 font-bold px-6 py-2">Back</button>
                  <button type="button" onClick={() => setActiveTab("social")} className="bg-[#2F3293] text-white px-6 py-2 rounded-lg font-bold">Next Step</button>
              </div>
            </div>
          )}

          {/* 4. SOCIAL */}
          {activeTab === "social" && (
            <div className="space-y-6 max-w-2xl mx-auto">
              <div className="relative">
                <Globe className="absolute left-3 top-3.5 text-gray-400" size={18} />
                <input className="w-full border pl-10 p-3 rounded-lg" placeholder="Company Website URL" value={formData.website_url} onChange={(e) => setFormData({ ...formData, website_url: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {/* Example for Facebook (Repeat for others) */}
                 <div className="relative">
                    <Facebook className="absolute left-3 top-3.5 text-blue-600" size={18} />
                    <input className="w-full border pl-10 p-3 rounded-lg" placeholder="Facebook" value={formData.social_links.facebook} onChange={(e) => setFormData({ ...formData, social_links: { ...formData.social_links, facebook: e.target.value } })} />
                 </div>
                 {/* ... (Add other inputs similarly) ... */}
              </div>

              <div className="flex justify-between mt-8">
                  <button type="button" onClick={() => setActiveTab("media")} className="text-gray-500 font-bold px-6 py-2">Back</button>
                  <button type="submit" disabled={loading} className="w-full md:w-auto bg-[#2F3293] text-white px-8 py-3 rounded-xl font-bold text-lg hover:bg-[#1a1c5e] transition-all shadow-xl flex justify-center items-center gap-2">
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

export default AddProduct;