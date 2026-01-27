import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom'; // ✅ useParams added
import { Upload, Plus, Trash2, Save, X, Globe, Youtube, Facebook, Instagram, Linkedin, Twitter, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
    getCategories, 
    getSubCategories, 
    addProductApi,
    updateProductApi, // ✅ Import Update API
    getProductBySlugApi, // ✅ Import Get Single Product API
    getCountries, 
    getStates,    
    getCities,
    SERVER_URL // Image preview ke liye
} from '../../../../service/api';

const AddProduct = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // ✅ Get ID from URL (Edit Mode)
  const isEditMode = Boolean(id); // Check if we are editing

  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false); // Loading state for fetching data
  const [activeTab, setActiveTab] = useState('basic');

  // --- Dynamic Data States ---
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  // --- Form State ---
  const [formData, setFormData] = useState({
    name: '', company_name: '', description: '',
    category_id: '', subcategory_id: '',
    price: '', min_quantity: '', unit: 'Piece', stock_status: 'In Stock',
    country: '', state: '', city: '',
    website_url: '', video_url: '',
    social_links: { facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '' }
  });

  const [features, setFeatures] = useState([{ key: '', value: '' }]);
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]); // ✅ For showing old images in edit
  const [brochure, setBrochure] = useState(null);

  // --- 1. Initial Load (Categories & Countries) ---
  useEffect(() => {
    loadInitialData();
  }, []);

  // --- 2. If Edit Mode -> Fetch Product Data ---
  useEffect(() => {
    if (isEditMode) {
        fetchProductDetails();
    }
  }, [id]);

  const loadInitialData = async () => {
    try {
        const catRes = await getCategories();
        if(catRes.data.success) setCategories(catRes.data.categories || []);

        const countryRes = await getCountries(); 
        if(countryRes.data.success) setCountries(countryRes.data.countries || []);
    } catch (error) {
        console.error("Error loading initial data", error);
    }
  };

  // ✅ FETCH DATA FOR EDITING
  const fetchProductDetails = async () => {
      setDataLoading(true);
      try {
          // Backend ID se bhi dhoond leta hai (findBySlugOrId logic humne lagaya tha)
          const res = await getProductBySlugApi(id);
          
          if(res.data.success) {
              const product = res.data.product;

              // 1. Set Basic Data
              setFormData({
                  name: product.pname,
                  company_name: product.cmp,
                  description: product.feature || '', // DB column mapping check karein
                  category_id: product.cat,
                  subcategory_id: product.sub_category_slug, // ya product.sub_cat_id
                  price: product.price,
                  min_quantity: product.qnt,
                  unit: product.p_unit || 'Piece', // DB column check
                  stock_status: product.qnt > 0 ? 'In Stock' : 'Out of Stock', // Logic adjust karein
                  country: product.country,
                  state: product.state,
                  city: product.city,
                  website_url: product.website_url || '',
                  video_url: product.video_url || '',
                  social_links: product.social_links ? JSON.parse(product.social_links) : { facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '' }
              });

              // 2. Load Dependent Dropdowns (Subcategory, State, City)
              // Hame ye manually fetch karne padenge taki dropdowns me options dikhen
              if(product.cat) {
                  const subRes = await getSubCategories(1, '', product.cat);
                  if(subRes.data.success) setSubCategories(subRes.data.subCategories || []);
              }

              // Note: Country/State/City logic ke liye backend se IDs chahiye hote hain.
              // Agar DB me names save hain, to hume names se ID find karke fetch karna hoga
              // Filhal hum man rahe hain ki Country load ho chuka hai.
              
              // Try loading states if country exists (Assuming country name match)
              // NOTE: Ye complex ho sakta hai agar DB me sirf Name save hai ID nahi.
              // Agar dropdown load nahi ho raha to user ko re-select karna padega location.

              // 3. Set Images
              if(product.gallery_images) {
                  setExistingImages(JSON.parse(product.gallery_images));
              } else if(product.image) {
                  setExistingImages([product.image]);
              }

              // 4. Set Features (Agar DB me JSON format me hai to)
              if(product.det) {
                  try {
                      // Agar 'det' column me features JSON hai
                      // setFeatures(JSON.parse(product.det)); 
                      // Filhal dummy reset
                  } catch(e) {}
              }
          }
      } catch (error) {
          console.error("Error fetching product", error);
          toast.error("Could not load product details");
      } finally {
          setDataLoading(false);
      }
  };

  // --- Handlers (Same as before) ---
  const handleCategoryChange = async (e) => {
    const catId = e.target.value;
    setFormData({...formData, category_id: catId, subcategory_id: ''});
    setSubCategories([]); 
    if(!catId) return;
    try {
        const res = await getSubCategories(1, '', catId);
        if(res.data.success) setSubCategories(res.data.subCategories || []);
    } catch (error) { console.error(error); }
  };

  const handleCountryChange = async (e) => {
      const countryId = e.target.value;
      const countryName = countries.find(c => c.id == countryId)?.name || '';
      setFormData({...formData, country: countryName, state: '', city: ''}); 
      setStates([]); setCities([]);
      if(!countryId) return;
      try {
          const res = await getStates(countryId);
          if(res.data.success) setStates(res.data.states || []);
      } catch (error) { console.error(error); }
  };

  const handleStateChange = async (e) => {
      const stateId = e.target.value;
      const stateName = states.find(s => s.id == stateId)?.name || '';
      setFormData({...formData, state: stateName, city: ''});
      setCities([]);
      if(!stateId) return;
      try {
          const res = await getCities(stateId);
          if(res.data.success) setCities(res.data.cities || []);
      } catch (error) { console.error(error); }
  };

  const handleCityChange = (e) => {
      setFormData({...formData, city: e.target.value});
  };

  const handleFeatureChange = (index, field, val) => {
      const newFeatures = [...features];
      newFeatures[index][field] = val;
      setFeatures(newFeatures);
  };

  const handleFileChange = (e) => {
      if (e.target.name === 'images') {
          if (e.target.files) setImages([...images, ...Array.from(e.target.files)]);
      } else {
          setBrochure(e.target.files[0]);
      }
  };

  // --- SUBMIT ---
  const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);

      try {
          const data = new FormData();
          Object.keys(formData).forEach(key => {
              if(key !== 'social_links') data.append(key, formData[key]);
          });

          data.append('social_links', JSON.stringify(formData.social_links));
          
          const featureObj = {};
          features.forEach(f => { if(f.key) featureObj[f.key] = f.value });
          data.append('features', JSON.stringify(featureObj)); // Maps to 'det' or description based on backend

          images.forEach(img => data.append('images', img));
          if(brochure) data.append('brochure', brochure);

          if (isEditMode) {
              // ✅ UPDATE API CALL
              await updateProductApi(id, data); 
              toast.success("Product Updated Successfully!");
          } else {
              // ✅ ADD API CALL
              await addProductApi(data);
              toast.success("Product Listed Successfully!");
          }
          
          navigate('/dashboard/products'); 

      } catch (error) {
          console.error(error);
          toast.error(isEditMode ? "Failed to update" : "Failed to add product");
      } finally {
          setLoading(false);
      }
  };

  // --- UI Components ---
  const renderTabButton = (id, label) => (
      <button 
        type="button"
        onClick={() => setActiveTab(id)}
        className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${
            activeTab === id ? 'border-[#2F3293] text-[#2F3293]' : 'border-transparent text-gray-500 hover:text-gray-700'
        }`}
      >
          {label}
      </button>
  );

  if (dataLoading) {
      return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={40}/></div>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">{isEditMode ? 'Edit Product' : 'Add New Product'}</h1>
            <button onClick={() => navigate(-1)} className="p-2 border rounded-full hover:bg-gray-100"><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            
            <div className="flex border-b bg-gray-50 overflow-x-auto">
                {renderTabButton('basic', 'Basic Info')}
                {renderTabButton('details', 'Specifications & Location')}
                {renderTabButton('media', 'Media & Files')}
                {renderTabButton('social', 'Social & Links')}
            </div>

            <div className="p-8">
                
                {/* 1. BASIC INFO */}
                {activeTab === 'basic' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Product Name *</label>
                                <input required className="w-full border p-3 rounded-lg outline-none focus:ring-1 focus:ring-blue-500" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Company Name</label>
                                <input className="w-full border p-3 rounded-lg outline-none" value={formData.company_name} onChange={e => setFormData({...formData, company_name: e.target.value})}/>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Category *</label>
                                <select required className="w-full border p-3 rounded-lg bg-white" value={formData.category_id} onChange={handleCategoryChange}>
                                    <option value="">Select Category</option>
                                    {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Sub Category *</label>
                                <select required className="w-full border p-3 rounded-lg bg-white" value={formData.subcategory_id} onChange={e => setFormData({...formData, subcategory_id: e.target.value})}>
                                    <option value="">Select Sub Category</option>
                                    {subCategories?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">Product Description</label>
                            <textarea rows="4" className="w-full border p-3 rounded-lg outline-none" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
                        </div>
                        
                        <div className="flex justify-end">
                            <button type="button" onClick={() => setActiveTab('details')} className="bg-[#2F3293] text-white px-6 py-2 rounded-lg font-bold">Next Step</button>
                        </div>
                    </div>
                )}

                {/* 2. DETAILS & LOCATION */}
                {activeTab === 'details' && (
                    <div className="space-y-6">
                        <h3 className="font-bold text-gray-800 border-b pb-2">Pricing & Inventory</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Price (₹)</label>
                                <input type="number" className="w-full border p-3 rounded-lg" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})}/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Unit</label>
                                <input className="w-full border p-3 rounded-lg" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})}/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Min Qty</label>
                                <input type="number" className="w-full border p-3 rounded-lg" value={formData.min_quantity} onChange={e => setFormData({...formData, min_quantity: e.target.value})}/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Stock</label>
                                <select className="w-full border p-3 rounded-lg bg-white" value={formData.stock_status} onChange={e => setFormData({...formData, stock_status: e.target.value})}>
                                    <option>In Stock</option>
                                    <option>On Demand</option>
                                    <option>Out of Stock</option>
                                </select>
                            </div>
                        </div>

                        <h3 className="font-bold text-gray-800 border-b pb-2 pt-4">Location</h3>
                        <div className="bg-blue-50 p-4 rounded-lg mb-4 text-sm text-blue-800">
                            Current Location: <strong>{formData.city}, {formData.state}, {formData.country}</strong>
                            <br/><span className="text-xs opacity-70">To change, select new values below.</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <select className="border p-3 rounded-lg bg-white" onChange={handleCountryChange}>
                                <option value="">Select Country</option>
                                {countries?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <select className="border p-3 rounded-lg bg-white" onChange={handleStateChange} disabled={!states.length}>
                                <option value="">Select State</option>
                                {states?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <select className="border p-3 rounded-lg bg-white" onChange={handleCityChange} disabled={!cities.length}>
                                <option value="">Select City</option>
                                {cities?.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                            </select>
                        </div>

                        <h3 className="font-bold text-gray-800 border-b pb-2 pt-4 flex justify-between">
                            <span>Dynamic Features</span>
                            <button type="button" onClick={() => setFeatures([...features, {key: '', value: ''}])} className="text-[#2F3293] text-xs flex items-center gap-1">+ Add Row</button>
                        </h3>
                        <div className="space-y-3 bg-gray-50 p-4 rounded-xl">
                            {features.map((f, i) => (
                                <div key={i} className="flex gap-4">
                                    <input placeholder="Label" className="flex-1 border p-2 rounded" value={f.key} onChange={e => handleFeatureChange(i, 'key', e.target.value)}/>
                                    <input placeholder="Value" className="flex-1 border p-2 rounded" value={f.value} onChange={e => handleFeatureChange(i, 'value', e.target.value)}/>
                                    <button type="button" onClick={() => setFeatures(features.filter((_, idx) => idx !== i))} className="text-red-500"><Trash2 size={18}/></button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 3. MEDIA */}
                {activeTab === 'media' && (
                    <div className="space-y-8">
                        {/* Show Existing Images in Edit Mode */}
                        {isEditMode && existingImages.length > 0 && (
                            <div className="mb-4">
                                <label className="block text-xs font-bold text-gray-500 mb-2">Current Images</label>
                                <div className="flex gap-4 overflow-x-auto pb-2">
                                    {existingImages.map((img, idx) => (
                                        <div key={idx} className="w-24 h-24 rounded-lg border overflow-hidden relative shrink-0">
                                            <img src={`${SERVER_URL}/${img}`} className="w-full h-full object-cover" alt="product"/>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-white transition-colors relative">
                            <input type="file" multiple name="images" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer"/>
                            <Upload className="mx-auto text-gray-400 mb-4" size={40}/>
                            <p className="font-bold text-gray-700">Drop New Images Here</p>
                            <p className="text-xs text-gray-400 mt-2">Supports JPG, PNG, WEBP (Max 5MB)</p>
                            {images.length > 0 && <p className="mt-4 text-green-600 font-bold">{images.length} New Files Selected</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1 gap-1 flex items-center"><Youtube size={14} className="text-red-600"/> YouTube Video URL</label>
                            <input className="w-full border p-3 rounded-lg" value={formData.video_url} onChange={e => setFormData({...formData, video_url: e.target.value})} placeholder="https://youtube.com/..."/>
                        </div>
                    </div>
                )}

                {/* 4. SOCIAL */}
                {activeTab === 'social' && (
                    <div className="space-y-6 max-w-2xl mx-auto">
                        {/* Same social inputs as before */}
                        <div className="relative">
                            <Globe className="absolute left-3 top-3.5 text-gray-400" size={18}/>
                            <input className="w-full border pl-10 p-3 rounded-lg" placeholder="Company Website URL" value={formData.website_url} onChange={e => setFormData({...formData, website_url: e.target.value})}/>
                        </div>
                        <div className="relative">
                            <Facebook className="absolute left-3 top-3.5 text-blue-600" size={18}/>
                            <input className="w-full border pl-10 p-3 rounded-lg" placeholder="Facebook Page URL" value={formData.social_links.facebook} onChange={e => setFormData({...formData, social_links: {...formData.social_links, facebook: e.target.value}})}/>
                        </div>
                        <div className="relative">
                            <Instagram className="absolute left-3 top-3.5 text-pink-600" size={18}/>
                            <input className="w-full border pl-10 p-3 rounded-lg" placeholder="Instagram Profile URL" value={formData.social_links.instagram} onChange={e => setFormData({...formData, social_links: {...formData.social_links, instagram: e.target.value}})}/>
                        </div>
                        
                        <button 
                            type="submit" 
                            disabled={loading} 
                            className="w-full bg-[#2F3293] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#1a1c5e] transition-all shadow-xl mt-8 flex justify-center items-center gap-2"
                        >
                            {loading ? <><Loader2 className="animate-spin"/> Processing...</> : <><Save size={20}/> {isEditMode ? 'Update Product' : 'Publish Product'}</>}
                        </button>
                    </div>
                )}

            </div>
        </form>
    </div>
  );
};

export default AddProduct;