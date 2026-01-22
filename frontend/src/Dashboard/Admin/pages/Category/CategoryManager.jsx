import React, { useState, useEffect } from 'react';
import { 
  Upload, Plus, Search, Edit, Trash2, X, ChevronLeft, ChevronRight, Image as ImageIcon, RefreshCcw, Link, ImagePlus 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// API Imports
import { 
  getCategories, 
  addCategoryApi, 
  updateCategoryApi, 
  deleteCategoryApi,
  SERVER_URL // Make sure this is exported in your api.js
} from '../../../../service/api'; 

const CategoryManager = () => {
  const [activeTab, setActiveTab] = useState('list'); 
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  
  // Pagination & Search State
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [jumpPage, setJumpPage] = useState('');

  // Editing State
  const [editingId, setEditingId] = useState(null);

  // --- HELPER: GET IMAGE URL ---
  const getImageUrl = (imageName) => {
    if (!imageName) return null;
    // Fix Windows path and ensure it starts with /
    const cleanPath = imageName.replace(/\\/g, '/');
    const finalPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
    return `${SERVER_URL}${finalPath}`;
  };

  // --- 1. Fetch Categories ---
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await getCategories(page, search); 
      if(res.data.success) {
        setCategories(res.data.categories);
        setTotalPages(res.data.pagination?.totalPages || 1); 
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line
  }, [page]); 

  // --- 2. Handlers ---
  const handleSearch = (e) => setSearch(e.target.value);
  
  const handleSearchSubmit = (e) => {
    if(e.key === 'Enter') {
      setPage(1);
      fetchCategories();
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure? All related subcategories will be affected.")) return;
    try {
        const res = await deleteCategoryApi(id);
        if(res.data.success){
          toast.success("Category Deleted");
          fetchCategories();
        } else {
          toast.error(res.data.message);
        }
    } catch (error) {
        toast.error("Delete failed");
    }
  };

  const handleEdit = (category) => {
      setEditingId(category._id || category.id);
      setActiveTab('edit');
  };

  const switchToAdd = () => {
      setEditingId(null);
      setActiveTab('add');
  };

  const switchToList = () => {
      setActiveTab('list');
      setEditingId(null);
      fetchCategories(); 
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 animate-in fade-in zoom-in-95 duration-500">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Category Manager</h2>
          <p className="text-gray-500 text-sm mt-1">Create, update and manage your product categories.</p>
        </div>
        
        {/* Tab Controls */}
        <div className="flex bg-white p-1.5 rounded-xl border border-gray-200 shadow-sm">
          <button 
            onClick={switchToList}
            className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === 'list' ? 'bg-slate-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            All Categories
          </button>
          <button 
              onClick={switchToAdd}
              className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${activeTab === 'add' || activeTab === 'edit' ? 'bg-slate-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            {activeTab === 'edit' ? <><Edit size={16}/> Edit Mode</> : <><Plus size={16}/> Add New</>}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden min-h-[600px]">
        
        {/* VIEW 1: LIST TABLE */}
        {activeTab === 'list' && (
            <div className="p-0">
                {/* Filter Toolbar */}
                <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-50/50">
                    <div className="relative w-full md:max-w-md">
                        <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search category by name..." 
                            value={search}
                            onChange={handleSearch}
                            onKeyDown={handleSearchSubmit}
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all text-sm"
                        />
                    </div>
                    <button onClick={() => { setPage(1); fetchCategories(); }} className="px-4 py-2.5 bg-white border border-gray-200 text-gray-600 font-medium rounded-xl hover:bg-gray-100 text-sm shadow-sm flex items-center gap-2">
                        <RefreshCcw size={16}/> Refresh
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                                <th className="px-6 py-4 font-semibold border-b">Image / Banner</th>
                                <th className="px-6 py-4 font-semibold border-b">Name & Info</th>
                                <th className="px-6 py-4 font-semibold border-b">Type</th>
                                <th className="px-6 py-4 font-semibold border-b">Status</th>
                                <th className="px-6 py-4 font-semibold border-b">On Home</th>
                                <th className="px-6 py-4 font-semibold border-b text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="6" className="text-center py-20 text-gray-500">Loading categories...</td></tr>
                            ) : categories.length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-20 text-gray-500">No categories found.</td></tr>
                            ) : (
                                categories.map((cat) => (
                                    <tr key={cat._id || cat.id} className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                {/* Icon */}
                                                <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                                                    {cat.image ? (
                                                        <img src={getImageUrl(cat.image)} alt={cat.name} className="w-full h-full object-cover" 
                                                            onError={(e) => {e.target.onerror = null; e.target.src = 'https://via.placeholder.com/64?text=No+Img';}}
                                                        />
                                                    ) : (<ImageIcon size={20} className="text-gray-300" />)}
                                                </div>
                                                {/* Banner Preview */}
                                                <div className="w-20 h-12 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                                                    {cat.banner ? (
                                                        <img src={getImageUrl(cat.banner)} alt="Banner" className="w-full h-full object-cover" 
                                                            onError={(e) => {e.target.onerror = null; e.target.src = 'https://via.placeholder.com/80x50?text=Banner';}}
                                                        />
                                                    ) : (<span className="text-[10px] text-gray-400">No Banner</span>)}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-800 text-base">{cat.name}</div>
                                            {cat.subtitle && <div className="text-xs text-gray-500 truncate w-40">{cat.subtitle}</div>}
                                            <div className="text-xs text-gray-400 font-mono mt-1">ID: {cat._id || cat.id}</div>
                                            {cat.slug && <div className="text-xs text-blue-500 mt-0.5 font-medium flex items-center gap-1"><Link size={10}/> {cat.slug}</div>}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border capitalize ${cat.type === 'service' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                                {cat.type || 'product'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {cat.is_active === 1 || cat.is_active === true ? (
                                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">Active</span>
                                            ) : (
                                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">Inactive</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {cat.show_on_home === 1 || cat.show_on_home === true ? (
                                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200">Yes</span>
                                            ) : (
                                                <span className="text-xs text-gray-400 font-medium">No</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2 opacity-100 md:opacity-100 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleEdit(cat)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100" title="Edit">
                                                    <Edit size={18} />
                                                </button>
                                                <button onClick={() => handleDelete(cat._id || cat.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100" title="Delete">
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div className="p-4 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50/50">
                    <div className="text-sm text-gray-500">
                        Page <span className="font-bold text-gray-800">{page}</span> of {totalPages}
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-50 transition-colors">
                            <ChevronLeft size={18}/>
                        </button>

                        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-gray-200">
                            <input 
                                type="number" 
                                className="w-12 p-1 text-center bg-transparent text-sm outline-none font-medium"
                                placeholder={page}
                                value={jumpPage}
                                onChange={(e) => setJumpPage(e.target.value)}
                                onKeyDown={(e) => {
                                    if(e.key === 'Enter') {
                                        const p = parseInt(jumpPage);
                                        if(p >= 1 && p <= totalPages) setPage(p);
                                        setJumpPage('');
                                    }
                                }}
                            />
                            <span className="text-[10px] text-gray-400 uppercase font-bold pr-1">Go</span>
                        </div>

                        <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-50 transition-colors">
                            <ChevronRight size={18}/>
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* VIEW 2: FORM (ADD / EDIT) */}
        {(activeTab === 'add' || activeTab === 'edit') && (
            <CategoryForm 
                onSuccess={switchToList} 
                onCancel={switchToList}
                editMode={activeTab === 'edit'} 
                editId={editingId} 
                existingCategories={categories}
                getImageUrl={getImageUrl}
            />
        )}

      </div>
    </div>
  );
};

// --- SUB COMPONENT: ADD/EDIT FORM ---
const CategoryForm = ({ onSuccess, onCancel, editMode, editId, existingCategories, getImageUrl }) => {
    const [imgPreview, setImgPreview] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    
    // Form Data State
    const [formData, setFormData] = useState({
        name: '',
        subtitle: '', // New
        description: '', // New
        slug: '', 
        type: 'product',
        image: null,
        banner: null, // New
        isActive: true,
        showOnHome: false
    });

    // --- EFFECT: PRE-FILL DATA FOR EDIT ---
    useEffect(() => {
        if (editMode && editId) {
            const cat = existingCategories.find(c => (c._id === editId || c.id === editId));
            if (cat) {
                setFormData({ 
                    name: cat.name,
                    subtitle: cat.subtitle || '',
                    description: cat.description || '',
                    slug: cat.slug || '', 
                    type: cat.type || 'product', 
                    image: null,
                    banner: null,
                    isActive: (cat.is_active === 1 || cat.is_active === true),
                    showOnHome: (cat.show_on_home === 1 || cat.show_on_home === true)
                });
                
                if(cat.image) setImgPreview(getImageUrl(cat.image));
                if(cat.banner) setBannerPreview(getImageUrl(cat.banner));
            }
        }
    }, [editMode, editId, existingCategories]);

    // Handle File Selections
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, image: file });
            setImgPreview(URL.createObjectURL(file)); 
        }
    };

    const handleBannerChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, banner: file });
            setBannerPreview(URL.createObjectURL(file)); 
        }
    };

    // Handle Submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const data = new FormData();
        data.append('name', formData.name);
        data.append('subtitle', formData.subtitle);
        data.append('description', formData.description);
        data.append('slug', formData.slug);
        data.append('type', formData.type);
        data.append('isActive', formData.isActive); 
        data.append('showOnHome', formData.showOnHome);

        if (formData.image) {
            data.append('categoryImage', formData.image); // Matches middleware field
        }
        if (formData.banner) {
            data.append('categoryBanner', formData.banner); // Matches middleware field
        }

        try {
            if (editMode) {
                const res = await updateCategoryApi(editId, data);
                if(res.data.success){
                    toast.success("Category Updated Successfully!");
                    onSuccess();
                } else {
                    toast.error(res.data.message);
                }
            } else {
                const res = await addCategoryApi(data);
                if(res.data.success){
                    toast.success("Category Created Successfully!");
                    onSuccess();
                } else {
                    toast.error(res.data.message);
                }
            }
        } catch (error) {
            toast.error("Operation failed. Please try again.");
            console.error(error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto animate-in slide-in-from-right-10 duration-300">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">
                        {editMode ? 'Edit Category' : 'Create New Category'}
                    </h3>
                    <p className="text-sm text-gray-500">Fill in the details below.</p>
                </div>
                <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                    <X size={24} />
                </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-8">
                
                {/* 1. Images Area (Icon + Banner) */}
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Icon */}
                    <div className="space-y-3">
                        <label className="block text-sm font-bold text-gray-700">Category Icon</label>
                        <div className="flex items-start gap-4">
                            <div className="w-20 h-20 rounded-xl border-2 border-gray-100 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 relative shadow-sm">
                                {imgPreview ? <img src={imgPreview} alt="Preview" className="w-full h-full object-cover" /> : <ImageIcon className="text-gray-300" size={32} />}
                            </div>
                            <div className="flex-1">
                                <label className="border p-3 rounded-xl cursor-pointer hover:bg-gray-50 block text-center">
                                    <Upload className="mx-auto mb-1 text-blue-600" size={16} />
                                    <span className="text-xs font-bold text-gray-600">Upload Icon</span>
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Banner */}
                    <div className="space-y-3">
                        <label className="block text-sm font-bold text-gray-700">Category Banner</label>
                        <div className="flex items-start gap-4">
                            <div className="w-32 h-20 rounded-xl border-2 border-gray-100 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 relative shadow-sm">
                                {bannerPreview ? <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" /> : <ImagePlus className="text-gray-300" size={32} />}
                            </div>
                            <div className="flex-1">
                                <label className="border p-3 rounded-xl cursor-pointer hover:bg-gray-50 block text-center">
                                    <Upload className="mx-auto mb-1 text-purple-600" size={16} />
                                    <span className="text-xs font-bold text-gray-600">Upload Banner</span>
                                    <input type="file" className="hidden" accept="image/*" onChange={handleBannerChange} />
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Text Inputs (Name & Subtitle) */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-gray-700">Category Name <span className="text-red-500">*</span></label>
                        <input 
                            type="text" required placeholder="e.g. Industrial Machines" 
                            value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-gray-700">Subtitle <span className="text-gray-400 font-normal text-xs">(Short Info)</span></label>
                        <input 
                            type="text" placeholder="e.g. Best for factories" 
                            value={formData.subtitle} onChange={(e) => setFormData({...formData, subtitle: e.target.value})}
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                    </div>
                </div>
                
                {/* 3. Type & Slug */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-gray-700">Category Type</label>
                        <div className="grid grid-cols-2 gap-3 p-1.5 bg-gray-100 rounded-xl border border-gray-200">
                            <button type="button" onClick={() => setFormData({...formData, type: 'product'})} className={`py-2.5 text-sm font-bold rounded-lg transition-all ${formData.type === 'product' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Product</button>
                            <button type="button" onClick={() => setFormData({...formData, type: 'service'})} className={`py-2.5 text-sm font-bold rounded-lg transition-all ${formData.type === 'service' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Service</button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-gray-700 flex items-center gap-1">URL Slug <span className="text-xs font-normal text-gray-400">(Optional)</span></label>
                        <input 
                            type="text" placeholder="e.g. industrial-machines" 
                            value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})}
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none font-mono text-sm text-blue-600"
                        />
                        <p className="text-[10px] text-gray-400">Leave empty to auto-generate from name.</p>
                    </div>
                </div>

                {/* 4. Description */}
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                    <textarea 
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none h-24 resize-none"
                        placeholder="Detailed description for the category..."
                        value={formData.description} onChange={(e)=>setFormData({...formData, description: e.target.value})}
                    ></textarea>
                </div>

                {/* 5. Toggles */}
                <div className="grid md:grid-cols-2 gap-6 pt-2">
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between group hover:border-blue-200 transition-colors">
                        <div className="flex flex-col">
                            <span className="font-bold text-gray-800">Category Status</span>
                            <span className="text-xs text-gray-500">Enable/Disable this category</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" checked={formData.isActive} onChange={(e) => setFormData({...formData, isActive: e.target.checked})} />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                        </label>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between group hover:border-blue-200 transition-colors">
                        <div className="flex flex-col">
                            <span className="font-bold text-gray-800">Show on Homepage</span>
                            <span className="text-xs text-gray-500">Display in home sections</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" checked={formData.showOnHome} onChange={(e) => setFormData({...formData, showOnHome: e.target.checked})} />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                </div>

                {/* Submit Buttons */}
                <div className="pt-6 flex gap-3 border-t border-gray-100">
                    <button type="submit" disabled={submitting} className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                        {submitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : null}
                        {submitting ? 'Saving...' : (editMode ? 'Update Category' : 'Create Category')}
                    </button>
                    <button type="button" onClick={onCancel} className="px-6 py-3 bg-white border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-all">
                        Cancel
                    </button>
                </div>

            </form>
        </div>
    );
};

export default CategoryManager;