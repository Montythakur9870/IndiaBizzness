import React, { useState, useEffect } from 'react';
// ✅ FIX: Added 'ImagePlus' to imports
import { Upload, Plus, Search, Edit, Trash2, X, ChevronLeft, ChevronRight, Image as ImageIcon, RefreshCcw, Layers, Crown, ImagePlus } from 'lucide-react';
import { toast } from 'react-hot-toast';

// ✅ IMPORT: SERVER_URL from api.js
import { 
    getSubCategories, 
    addSubCategoryApi, 
    updateSubCategoryApi, 
    deleteSubCategoryApi, 
    getCategories,
    SERVER_URL 
} from '../../../../service/api';

const SubCategoryManager = () => {
    const [activeTab, setActiveTab] = useState('list');
    const [loading, setLoading] = useState(false);
    
    const [subCategories, setSubCategories] = useState([]);
    const [parentCategories, setParentCategories] = useState([]); 
    
    // Pagination & Search States
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState(null);

    // --- Helper: Get Full Image URL ---
    const getFullUrl = (dbPath) => {
        if (!dbPath) return null;
        const cleanPath = dbPath.replace(/\\/g, '/');
        const finalPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
        if(finalPath.startsWith('http')) return finalPath;
        return `${SERVER_URL}${finalPath}`;
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            // ✅ Fetching with Pagination (Default Limit 20 from API)
            const res = await getSubCategories(page, search, ''); 
            
            if (res.data.success) {
                setSubCategories(res.data.subcategories || []);
                setTotalPages(res.data.pagination?.totalPages || 1);
                setTotalRecords(res.data.pagination?.totalRecords || 0);
            } else {
                toast.error("API Error: " + res.data.message);
                setSubCategories([]); 
            }
        } catch (error) { 
            console.error("Fetch Error:", error);
            // toast.error("Failed to load subcategories"); 
        } 
        finally { setLoading(false); }
    };

    const fetchParents = async () => {
        try {
            const res = await getCategories(1, '', 100); 
            if(res.data.success) {
                setParentCategories(res.data.categories || []);
            }
        } catch (error) { console.error("Parent cats error", error); }
    };

    // Reload when Page or Search changes
    useEffect(() => { 
        fetchData(); 
    }, [page, search]); 

    // Initial Load for Parents
    useEffect(() => {
        fetchParents();
    }, []);

    // Handle Search Input
    const handleSearch = (e) => {
        setSearch(e.target.value);
        setPage(1); // Reset to page 1 on new search
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this subcategory?")) return;
        try {
            await deleteSubCategoryApi(id);
            toast.success("Deleted Successfully");
            fetchData();
        } catch (err) { toast.error("Delete Failed"); }
    };

    // ✅ Edit Handler: Sets ID and switches Tab
    const handleEdit = (item) => { 
        setEditingId(item.id); 
        setActiveTab('edit'); 
    };
    
    const switchToList = () => { 
        setActiveTab('list'); 
        setEditingId(null); 
        fetchData(); 
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Sub-Category Manager</h2>
                    <p className="text-sm text-gray-500">Manage listing access & details.</p>
                </div>
                <div className="flex bg-white p-1 rounded-xl border shadow-sm">
                    <button onClick={switchToList} className={`px-4 py-2 text-sm font-bold rounded-lg ${activeTab==='list'?'bg-slate-900 text-white':'text-gray-600'}`}>List</button>
                    <button onClick={() => {setEditingId(null); setActiveTab('add');}} className={`px-4 py-2 text-sm font-bold rounded-lg ${activeTab!=='list'?'bg-slate-900 text-white':'text-gray-600'}`}><Plus size={16} className="inline"/> Add New</button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden min-h-[600px]">
                {activeTab === 'list' ? (
                    <div className="p-0">
                        {/* --- SEARCH BAR SECTION --- */}
                        <div className="p-4 border-b flex flex-col md:flex-row justify-between gap-4 bg-gray-50">
                            <div className="relative w-full max-w-md">
                                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                                <input 
                                    type="text" 
                                    placeholder="Search subcategories..." 
                                    value={search} 
                                    onChange={handleSearch} 
                                    className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-100 outline-none shadow-sm" 
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-gray-500 bg-white px-3 py-2 rounded-lg border">Total: {totalRecords}</span>
                                <button onClick={fetchData} className="px-4 py-2 bg-white border rounded-xl hover:bg-gray-100 shadow-sm"><RefreshCcw size={16}/></button>
                            </div>
                        </div>

                        {/* --- TABLE SECTION --- */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Image</th>
                                        <th className="px-6 py-4 font-semibold">Name & Parent</th>
                                        <th className="px-6 py-4 font-semibold">Access Type</th>
                                        <th className="px-6 py-4 font-semibold">Status</th>
                                        <th className="px-6 py-4 text-center font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm">
                                    {loading ? (
                                        <tr><td colSpan="5" className="text-center py-20 text-gray-500">Loading data...</td></tr>
                                    ) : subCategories.length === 0 ? (
                                        <tr><td colSpan="5" className="text-center py-20 text-gray-400 flex flex-col items-center gap-2">
                                            <Layers size={40} className="opacity-20"/>
                                            No Subcategories Found
                                        </td></tr>
                                    ) : (
                                        subCategories.map(item => (
                                            <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="w-12 h-12 rounded-lg bg-gray-100 border flex items-center justify-center overflow-hidden">
                                                        {item.image ? <img src={getFullUrl(item.image)} className="w-full h-full object-cover" onError={(e)=>{e.target.src='https://via.placeholder.com/50'}}/> : <ImageIcon size={20} className="text-gray-300"/>}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-gray-800">{item.name}</div>
                                                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-1 bg-gray-100 w-fit px-2 py-0.5 rounded">
                                                        <Layers size={10}/> {item.parent_category_name || 'No Parent'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {item.is_premium_only === 1 ? (
                                                        <span className="flex items-center w-fit gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200 shadow-sm">
                                                            <Crown size={12} fill="currentColor"/> PREMIUM
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded border border-slate-200">
                                                            FREE
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {item.is_active ? 
                                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full border border-green-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span> Active
                                                        </span> 
                                                        : 
                                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 px-2 py-1 rounded-full border border-red-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span> Inactive
                                                        </span>
                                                    }
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button onClick={()=>handleEdit(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit"><Edit size={16}/></button>
                                                        <button onClick={()=>handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 size={16}/></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* --- PAGINATION SECTION --- */}
                        <div className="p-4 border-t bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4">
                             <div className="text-sm text-gray-500 font-medium">
                                Showing Page <span className="text-gray-900">{page}</span> of <span className="text-gray-900">{totalPages}</span>
                             </div>
                             
                             <div className="flex gap-2">
                                <button 
                                    disabled={page === 1} 
                                    onClick={()=>setPage(p => Math.max(1, p - 1))} 
                                    className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronLeft size={16}/> Previous
                                </button>
                                
                                <div className="hidden sm:flex gap-1">
                                    {[...Array(Math.min(5, totalPages))].map((_, i) => {
                                        let p = page;
                                        if (page < 3) p = i + 1;
                                        else if (page > totalPages - 2) p = totalPages - 4 + i;
                                        else p = page - 2 + i;
                                        
                                        if (p > 0 && p <= totalPages) {
                                            return (
                                                <button 
                                                    key={p} 
                                                    onClick={() => setPage(p)}
                                                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${page === p ? 'bg-slate-900 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                                                >
                                                    {p}
                                                </button>
                                            );
                                        }
                                        return null;
                                    })}
                                </div>

                                <button 
                                    disabled={page === totalPages} 
                                    onClick={()=>setPage(p => Math.min(totalPages, p + 1))} 
                                    className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    Next <ChevronRight size={16}/> 
                                </button>
                             </div>
                        </div>
                    </div>
                ) : (
                    <SubCategoryForm 
                        onSuccess={switchToList} 
                        onCancel={switchToList} 
                        editMode={activeTab==='edit'} 
                        editId={editingId} 
                        existingData={subCategories} // ✅ Pass current page data
                        parents={parentCategories}
                        getFullUrl={getFullUrl}
                    />
                )}
            </div>
        </div>
    );
};

// ✅ SubCategoryForm (Edit Data Populate Logic is here)
const SubCategoryForm = ({ onSuccess, onCancel, editMode, editId, existingData, parents, getFullUrl }) => {
    
    const [imgPreview, setImgPreview] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    
    // ✅ State to store Parent Name for display
    const [currentParentName, setCurrentParentName] = useState(''); 

    const [formData, setFormData] = useState({
        category_id: '',
        name: '',
        subtitle: '',
        description: '',
        slug: '',
        image: null,
        banner: null,
        home_index: 0,
        isActive: true,
        showOnHome: false,
        freqSearch: false,
        main20: false,
        isPremiumOnly: false 
    });

    // ✅ FIX: Data Population Logic (Display Flag & Parent ID)
    useEffect(() => {
        if (editMode && editId) {
            const item = existingData.find(i => i.id === editId);
            if (item) {
                // Parent Name Display ke liye
                setCurrentParentName(item.parent_category_name || item.category_name || 'N/A');

                setFormData({
                    // 🔴 FIX 1: Database returns 'parent_id', not 'category_id'
                    category_id: item.parent_id || item.category_id || '', 
                    
                    name: item.name,
                    subtitle: item.subtitle || '',
                    description: item.description || '',
                    slug: item.slug,
                    image: null,
                    banner: null,
                    home_index: item.home_index,
                    
                    // 🔴 FIX 2: Database column is 'is_active', not 'is_active'
                    isActive: item.is_active === 1, 
                    
                    showOnHome: !!item.show_on_home,
                    freqSearch: !!item.is_frequently_searched,
                    main20: !!item.is_main_20,
                    isPremiumOnly: !!item.is_premium_only 
                });
                
                if (item.image) setImgPreview(getFullUrl(item.image));
                if (item.banner) setBannerPreview(getFullUrl(item.banner));
            }
        }
    }, [editMode, editId, existingData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!formData.category_id) return toast.error("Please select a Parent Category");
        
        setLoading(true);
        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if(formData[key] !== null) data.append(key, formData[key]);
        });

        try {
            if (editMode) await updateSubCategoryApi(editId, data);
            else await addSubCategoryApi(data);
            toast.success(editMode ? "Updated Successfully!" : "Created Successfully!");
            onSuccess();
        } catch (error) { toast.error("Operation Failed"); } 
        finally { setLoading(false); }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <div className="flex justify-between mb-8 border-b pb-4">
                <h3 className="text-xl font-bold">{editMode ? 'Edit' : 'Create'} SubCategory</h3>
                <button onClick={onCancel}><X className="text-gray-400 hover:text-gray-600"/></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* 1. Parent & Name */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Parent Category <span className="text-red-500">*</span></label>
                        
                        {/* ✅ User Request: Show Parent Name as Text in Edit Mode */}
                        {editMode && currentParentName && (
                            <div className="mb-2 text-xs font-semibold text-blue-600 bg-blue-50 p-2 rounded border border-blue-100 flex items-center gap-2">
                                <span className="text-gray-500">Current Parent:</span> {currentParentName}
                            </div>
                        )}

                        <select required className="w-full p-3 border rounded-xl bg-gray-50 outline-none" value={formData.category_id} onChange={(e)=>setFormData({...formData, category_id: e.target.value})}>
                            <option value="">-- Select Parent --</option>
                            {parents.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2">Name <span className="text-red-500">*</span></label>
                        <input type="text" required className="w-full p-3 border rounded-xl" value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} />
                    </div>
                </div>

                {/* 2. Subtitle & Slug */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Subtitle</label>
                        <input type="text" className="w-full p-3 border rounded-xl" value={formData.subtitle} onChange={(e)=>setFormData({...formData, subtitle: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2">Slug</label>
                        <input type="text" className="w-full p-3 border rounded-xl font-mono text-sm text-blue-600" value={formData.slug} onChange={(e)=>setFormData({...formData, slug: e.target.value})} />
                    </div>
                </div>

                {/* 3. Description */}
                <div>
                    <label className="block text-sm font-bold mb-2">Description</label>
                    <textarea className="w-full p-3 border rounded-xl h-24" value={formData.description} onChange={(e)=>setFormData({...formData, description: e.target.value})}></textarea>
                </div>

                {/* 4. Images */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Icon Image</label>
                        <div className="flex items-start gap-4">
                            <div className="w-20 h-20 border rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                                {imgPreview ? <img src={imgPreview} className="w-full h-full object-cover"/> : <ImageIcon className="text-gray-300"/>}
                            </div>
                            <label className="border p-3 rounded-xl cursor-pointer hover:bg-gray-50 flex-1 text-center text-sm">
                                <Upload className="mx-auto mb-1 text-blue-500" size={16}/> Upload Icon
                                <input type="file" hidden accept="image/*" onChange={(e)=>{if(e.target.files[0]){setFormData({...formData, image: e.target.files[0]}); setImgPreview(URL.createObjectURL(e.target.files[0]));}}}/>
                            </label>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2">Banner Image</label>
                        <div className="flex items-start gap-4">
                            <div className="w-32 h-20 border rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                                {bannerPreview ? <img src={bannerPreview} className="w-full h-full object-cover"/> : <ImagePlus className="text-gray-300"/>}
                            </div>
                            <label className="border p-3 rounded-xl cursor-pointer hover:bg-gray-50 flex-1 text-center text-sm">
                                <Upload className="mx-auto mb-1 text-purple-500" size={16}/> Upload Banner
                                <input type="file" hidden accept="image/*" onChange={(e)=>{if(e.target.files[0]){setFormData({...formData, banner: e.target.files[0]}); setBannerPreview(URL.createObjectURL(e.target.files[0]));}}}/>
                            </label>
                        </div>
                    </div>
                </div>

                {/* 5. Settings Toggles */}
                <div className="bg-orange-50 p-6 rounded-xl border border-orange-100">
                    <h4 className="font-bold text-orange-800 mb-4 flex items-center gap-2"><Crown size={18}/> Premium Settings</h4>
                    <div className="flex items-center gap-4">
                        <Toggle 
                            label="Premium Members Only" 
                            checked={formData.isPremiumOnly} 
                            onChange={(v)=>setFormData({...formData, isPremiumOnly: v})} 
                            color="orange"
                        />
                        <p className="text-xs text-orange-600 max-w-sm">
                            Enable this to restrict listing products in this category to <b>Premium/Paid</b> members only.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-6 rounded-xl border items-center">
                    <div className="col-span-2 md:col-span-1">
                        <label className="text-xs font-bold text-gray-500">Home Index</label>
                        <input type="number" className="w-full p-2 border rounded mt-1" value={formData.home_index} onChange={(e)=>setFormData({...formData, home_index: e.target.value})} />
                    </div>
                    <Toggle label="Active" checked={formData.isActive} onChange={(v)=>setFormData({...formData, isActive: v})} />
                    <Toggle label="Show on Home" checked={formData.showOnHome} onChange={(v)=>setFormData({...formData, showOnHome: v})} />
                    <Toggle label="Freq. Search" checked={formData.freqSearch} onChange={(v)=>setFormData({...formData, freqSearch: v})} />
                    <Toggle label="Main 20 List" checked={formData.main20} onChange={(v)=>setFormData({...formData, main20: v})} />
                </div>

                <div className="flex gap-4 pt-4 border-t">
                    <button disabled={loading} className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-50">{loading?'Saving...':editMode?'Update':'Create'}</button>
                    <button type="button" onClick={onCancel} className="px-6 py-3 border font-bold rounded-xl hover:bg-gray-50">Cancel</button>
                </div>
            </form>
        </div>
    );
};

const Toggle = ({ label, checked, onChange, color='blue' }) => (
    <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-gray-500 uppercase">{label}</span>
        <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={checked} onChange={(e)=>onChange(e.target.checked)} />
            <div className={`w-11 h-6 bg-gray-200 peer-focus:ring-4 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${color === 'orange' ? 'peer-focus:ring-orange-100 peer-checked:bg-orange-500' : 'peer-focus:ring-blue-100 peer-checked:bg-blue-600'}`}></div>
        </label>
    </div>
);

export default SubCategoryManager;