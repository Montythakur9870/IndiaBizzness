import React, { useState, useEffect } from 'react';
import { 
  Upload, Plus, Search, Edit, Trash2, X, ChevronLeft, ChevronRight, 
  Image as ImageIcon, RefreshCcw, Link, ImagePlus, CheckCircle, XCircle, SortAsc
} from 'lucide-react';
import { toast } from 'react-hot-toast';

import { 
  getCategories, 
  addCategoryApi,       
  updateCategoryApi,    
  deleteCategoryApi,    
  SERVER_URL 
} from '../../../../service/api'; 

// 🔥 Import Tiptap Editor
import TiptapEditor from '../../../../pages/TextEditor/TiptapEditor'; 

const CategoryManager = () => {
  const [activeTab, setActiveTab] = useState('list'); 
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  
  // Pagination & Search
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState('');
  
  // Editing
  const [editingId, setEditingId] = useState(null);

  const LIMIT = 20;

  // Helper: Get Full Image URL
    const getFullUrl = (dbPath) => {
        if (!dbPath) return null;
        const cleanPath = dbPath.replace(/\\/g, '/');
        const finalPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
        if(finalPath.startsWith('http')) return finalPath;
        return `${SERVER_URL}/uploads/categoryimages/${finalPath}`;
    };


  // --- Fetch Data ---
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await getCategories(page, search, LIMIT); 
      
      if(res.data.success) {
        // 🔥 Client Side Sorting (Priority first, then ID)
        const sortedCategories = res.data.categories.sort((a, b) => {
            if (a.home_sort_index === b.home_sort_index) {
                return b.id - a.id; // Newest first if priority is same
            }
            return a.home_sort_index - b.home_sort_index; // Lower index first
        });
        
        setCategories(sortedCategories);
        setTotalPages(res.data.pagination?.totalPages || 1); 
        setTotalRecords(res.data.pagination?.totalRecords || 0);
      } else {
        toast.error("API Error: " + res.data.message);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [page, search]); 

  // --- Handlers ---
  const handleSearch = (e) => {
      setSearch(e.target.value);
      setPage(1); 
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure? This will remove the category permanently.")) return;
    try {
        const res = await deleteCategoryApi(id);
        if(res.data.success){
          toast.success("Category Deleted Successfully");
          fetchCategories();
        }
    } catch (error) { 
        toast.error(error.response?.data?.message || "Delete failed"); 
    }
  };

  const handleEdit = (category) => {
      setEditingId(category.id); 
      setActiveTab('edit');
  };

  const switchToList = () => {
      setActiveTab('list');
      setEditingId(null);
      if (page === 1) {
          fetchCategories(); 
      } else {
          setPage(1); 
      }
  };

  // Pagination Logic
  const getPageNumbers = () => {
    const maxButtons = 5;
    let startPage = Math.max(1, page - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);

    if (endPage - startPage + 1 < maxButtons) {
        startPage = Math.max(1, endPage - maxButtons + 1);
    }

    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
    }
    return pages;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 animate-in fade-in zoom-in-95 duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Category Manager</h2>
          <p className="text-gray-500 text-sm mt-1">Manage parent categories for products & services.</p>
        </div>
        
        <div className="flex bg-white p-1.5 rounded-xl border border-gray-200 shadow-sm">
          <button onClick={switchToList} className={`px-5 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'list' ? 'bg-slate-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}>List</button>
          <button onClick={() => { setEditingId(null); setActiveTab('add'); }} className={`px-5 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${activeTab !== 'list' ? 'bg-slate-900 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Plus size={16}/> Add New
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden min-h-[600px]">
        
        {/* LIST VIEW */}
        {activeTab === 'list' && (
            <div className="p-0">
                {/* Filter Toolbar */}
                <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-50/50">
                    <div className="relative w-full md:max-w-md">
                        <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search categories..." 
                            value={search} 
                            onChange={handleSearch} 
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all text-sm" 
                        />
                    </div>
                    <div className="flex items-center gap-2">
                         <span className="text-sm font-semibold text-gray-500 bg-white px-3 py-2 rounded-lg border">Total: {totalRecords}</span>
                         <button onClick={() => { setPage(1); fetchCategories(); }} className="px-4 py-2.5 bg-white border border-gray-200 text-gray-600 font-medium rounded-xl hover:bg-gray-100 text-sm shadow-sm"><RefreshCcw size={16}/></button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                                <th className="px-6 py-4 font-semibold border-b">Assets</th>
                                <th className="px-6 py-4 font-semibold border-b">Info</th>
                                <th className="px-6 py-4 font-semibold border-b">Type</th>
                                <th className="px-6 py-4 font-semibold border-b">Index</th> 
                                <th className="px-6 py-4 font-semibold border-b">Status</th>
                                <th className="px-6 py-4 font-semibold border-b">Home?</th>
                                <th className="px-6 py-4 font-semibold border-b text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="7" className="text-center py-20 text-gray-500">Loading data...</td></tr>
                            ) : categories.length === 0 ? (
                                <tr><td colSpan="7" className="text-center py-20 text-gray-500">No categories found.</td></tr>
                            ) : (
                                categories.map((cat) => (
                                    <tr key={cat.id} className="hover:bg-blue-50/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2">
                                                    {/* Image */}
                                                    <div className="w-10 h-10 rounded bg-gray-100 border overflow-hidden flex items-center justify-center">
                                                        {cat.image ? (
                                                            <img src={getFullUrl(cat.image)} className="w-full h-full object-cover" onError={(e)=>{e.target.src='https://via.placeholder.com/50'}} alt="cat-icon"/>
                                                        ) : (
                                                            <ImageIcon size={16} className="text-gray-300"/>
                                                        )}
                                                    </div>
                                                    {/* Icon */}
                                                    <div className="w-10 h-10 rounded bg-gray-100 border overflow-hidden flex items-center justify-center">
                                                        {cat.icon ? (
                                                            <img src={getFullUrl(cat.icon)} className="w-full h-full object-cover" onError={(e)=>{e.target.src='https://via.placeholder.com/50'}} alt="cat-icon"/>
                                                        ) : (
                                                            <ImagePlus size={16} className="text-gray-300"/>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-gray-800 text-sm">{cat.name}</div>
                                                <div className="text-xs text-blue-500 flex items-center gap-1 mt-0.5"><Link size={10}/> {cat.slug}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${cat.type === 'service' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                                    {cat.type || 'product'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded border border-gray-200">
                                                    #{cat.home_sort_index || 999}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {cat.is_active === 1 ? (
                                                    <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full w-fit"><CheckCircle size={12}/> Active</span>
                                                ) : (
                                                    <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full w-fit"><XCircle size={12}/> Inactive</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                {cat.show_on_home === 1 ? <span className="text-xs font-bold text-blue-600">Yes</span> : <span className="text-xs text-gray-400">No</span>}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button onClick={() => handleEdit(cat)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={16} /></button>
                                                    <button onClick={() => handleDelete(cat.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* Pagination Controls */}
                <div className="p-4 border-t bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <span className="text-xs text-gray-500 font-bold">Showing Page {page} of {totalPages}</span>
                    <div className="flex gap-2">
                        <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                             <ChevronLeft size={16}/> Prev
                        </button>
                        <div className="hidden sm:flex gap-1">
                            {getPageNumbers().map(p => (
                                <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${page === p ? 'bg-slate-900 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                                    {p}
                                </button>
                            ))}
                        </div>
                        <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                             Next <ChevronRight size={16}/>
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* ADD / EDIT FORM */}
        {(activeTab === 'add' || activeTab === 'edit') && (
            <CategoryForm 
                onSuccess={switchToList} 
                onCancel={switchToList}
                editMode={activeTab === 'edit'} 
                editId={editingId} 
                existingCategories={categories}
                getFullUrl={getFullUrl}
            />
        )}

      </div>
    </div>
  );
};

// --- FORM COMPONENT ---
const CategoryForm = ({ onSuccess, onCancel, editMode, editId, existingCategories, getFullUrl }) => {
    const [imgPreview, setImgPreview] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    
    // Initial State (Included homeSortIndex)
    const [formData, setFormData] = useState({
        name: '',
        slug: '', 
        type: 'product',
        description: '',
        isActive: true,
        showOnHome: false,
        homeSortIndex: 999, // Default Priority
        image: null,
        icon: null, 
    });

    // Populate Data on Edit
    useEffect(() => {
        if (editMode && editId) {
            const cat = existingCategories.find(c => c.id === editId);
            if (cat) {
                setFormData({ 
                    name: cat.name,
                    slug: cat.slug || '', 
                    type: cat.type || 'product',
                    description: cat.description || '',
                    isActive: cat.is_active === 1,
                    showOnHome: cat.show_on_home === 1,
                    homeSortIndex: cat.home_sort_index || 999, // Load existing index
                    image: null,
                    icon: null,
                });
                
                if(cat.image) setImgPreview(getFullUrl(cat.image));
                if(cat.icon) setBannerPreview(getFullUrl(cat.icon)); 
            }
        }
    }, [editMode, editId, existingCategories]);

    // 🔥 Handle Rich Text Editor Content
    const handleDescriptionChange = (content) => {
        setFormData(prev => ({ ...prev, description: content }));
    };

    const handleFileChange = (e, field) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, [field]: file }));
            const previewUrl = URL.createObjectURL(file);
            if(field === 'image') setImgPreview(previewUrl);
            if(field === 'icon') setBannerPreview(previewUrl);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const data = new FormData();
        data.append('name', formData.name);
        data.append('slug', formData.slug);
        data.append('type', formData.type);
        data.append('description', formData.description);
        data.append('is_active', formData.isActive ? '1' : '0'); 
        data.append('show_on_home', formData.showOnHome ? '1' : '0');
        data.append('home_sort_index', formData.homeSortIndex); // Append Sort Index

        if (formData.image) data.append('image', formData.image);
        if (formData.icon) data.append('icon', formData.icon);

        try {
            if (editMode) {
                const res = await updateCategoryApi(editId, data);
                if(res.data.success) toast.success("Category Updated Successfully!");
            } else {
                const res = await addCategoryApi(data);
                if(res.data.success) toast.success("Category Created Successfully!");
            }
            onSuccess();
        } catch (error) {
            toast.error(error.response?.data?.error || "Operation failed.");
            console.error(error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8 pb-4 border-b">
                <h3 className="text-xl font-bold">{editMode ? 'Edit Category' : 'Create Category'}</h3>
                <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-full"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-8">
                
                {/* Images Section */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Category Image</label>
                        <div className="flex gap-4">
                            <div className="w-20 h-20 border rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden">
                                {imgPreview ? <img src={imgPreview} className="w-full h-full object-cover" /> : <ImageIcon className="text-gray-300"/>}
                            </div>
                            <label className="border p-3 rounded-xl cursor-pointer hover:bg-gray-50 flex-1 flex flex-col items-center justify-center">
                                <Upload size={16} className="mb-1 text-blue-600"/> <span className="text-xs font-bold">Upload Image</span>
                                <input type="file" hidden accept="image/*" onChange={(e)=>handleFileChange(e, 'image')} />
                            </label>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Category Icon</label>
                        <div className="flex gap-4">
                            <div className="w-20 h-20 border rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden">
                                {bannerPreview ? <img src={bannerPreview} className="w-full h-full object-cover" /> : <ImagePlus className="text-gray-300"/>}
                            </div>
                            <label className="border p-3 rounded-xl cursor-pointer hover:bg-gray-50 flex-1 flex flex-col items-center justify-center">
                                <Upload size={16} className="mb-1 text-purple-600"/> <span className="text-xs font-bold">Upload Icon</span>
                                <input type="file" hidden accept="image/*" onChange={(e)=>handleFileChange(e, 'icon')} />
                            </label>
                        </div>
                    </div>
                </div>

                {/* Text Fields */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Name <span className="text-red-500">*</span></label>
                        <input type="text" required value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} className="w-full p-3 border rounded-xl outline-none focus:border-blue-500" placeholder="Category Name" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2">Slug (Auto-generated if empty)</label>
                        <input type="text" value={formData.slug} onChange={(e)=>setFormData({...formData, slug: e.target.value})} className="w-full p-3 border rounded-xl outline-none focus:border-blue-500 font-mono text-sm" placeholder="e.g. category-slug" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold mb-2">Category Type</label>
                    <select value={formData.type} onChange={(e)=>setFormData({...formData, type: e.target.value})} className="w-full p-3 border rounded-xl bg-white">
                        <option value="product">Product Category</option>
                        <option value="service">Service Category</option>
                    </select>
                </div>

                {/* 🔥 TIPTAP EDITOR FOR DESCRIPTION */}
                <div>
                    <label className="block text-sm font-bold mb-2">Description</label>
                    <div className="bg-white rounded-lg">
                        <TiptapEditor 
                            content={formData.description} 
                            onChange={handleDescriptionChange} 
                            placeholder="Enter category description..." 
                        />
                    </div>
                </div>

                {/* Toggles & Sort Index */}
                <div className="grid md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl border">
                    <div className="flex items-center justify-between p-2">
                        <span className="font-bold text-sm">Status (Active)</span>
                        <input type="checkbox" className="w-5 h-5 accent-blue-600" checked={formData.isActive} onChange={(e)=>setFormData({...formData, isActive: e.target.checked})} />
                    </div>
                    <div className="flex items-center justify-between p-2 border-l border-r border-gray-200">
                        <span className="font-bold text-sm">Show on Home</span>
                        <input type="checkbox" className="w-5 h-5 accent-blue-600" checked={formData.showOnHome} onChange={(e)=>setFormData({...formData, showOnHome: e.target.checked})} />
                    </div>
                    
                    {/* Sort Index Input */}
                    <div className="flex flex-col gap-1 p-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1"><SortAsc size={12}/> Display Order (Priority)</label>
                        <input 
                            type="number" 
                            value={formData.homeSortIndex} 
                            onChange={(e)=>setFormData({...formData, homeSortIndex: e.target.value})} 
                            className="w-full p-2 border rounded-lg text-sm font-bold"
                            placeholder="999"
                        />
                        <span className="text-[9px] text-gray-400">Lower number = Higher Priority (1 shows first)</span>
                    </div>
                </div>

                <div className="flex gap-4 pt-4 border-t">
                    <button type="submit" disabled={submitting} className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-all shadow-lg shadow-slate-900/20">
                        {submitting ? 'Saving...' : (editMode ? 'Update Category' : 'Create Category')}
                    </button>
                    <button type="button" onClick={onCancel} className="px-6 py-3 border font-bold rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                </div>

            </form>
        </div>
    );
};

export default CategoryManager;