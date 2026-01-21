import React, { useState, useEffect } from 'react';
import { Upload, Plus, Search, Edit, Trash2, X, ChevronLeft, ChevronRight, Image as ImageIcon, RefreshCcw, Layers, ImagePlus } from 'lucide-react';
import { toast } from 'react-hot-toast';

// ✅ IMPORT: SERVER_URL from api.js (No more hardcoding)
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
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState(null);

    // --- Helper: Get Full Image URL (Centralized Logic) ---
    const getFullUrl = (dbPath) => {
        if (!dbPath) return null;
        // 1. Windows path (\) ko Linux path (/) m badlo
        const cleanPath = dbPath.replace(/\\/g, '/');
        
        // 2. Check karo ki path m starting slash h ya nhi taki double // na aaye
        const finalPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
        
        // 3. SERVER_URL + Path jod do
        return `${SERVER_URL}${finalPath}`;
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await getSubCategories(page, search);
            if (res.data.success) {
                setSubCategories(res.data.subcategories);
                setTotalPages(res.data.pagination.totalPages);
            }
        } catch (error) { toast.error("Failed to load subcategories"); } 
        finally { setLoading(false); }
    };

    const fetchParents = async () => {
        try {
            const res = await getCategories(1, '', 100); 
            if(res.data.success) setParentCategories(res.data.categories);
        } catch (error) { console.error("Parent cats error", error); }
    };

    useEffect(() => { fetchData(); fetchParents(); }, [page]);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this subcategory?")) return;
        try {
            await deleteSubCategoryApi(id);
            toast.success("Deleted");
            fetchData();
        } catch (err) { toast.error("Delete Failed"); }
    };

    const handleEdit = (item) => { setEditingId(item.id); setActiveTab('edit'); };
    const switchToList = () => { setActiveTab('list'); setEditingId(null); fetchData(); };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Sub-Category Manager</h2>
                    <p className="text-sm text-gray-500">Manage sub-categories, banners, and details.</p>
                </div>
                <div className="flex bg-white p-1 rounded-xl border shadow-sm">
                    <button onClick={switchToList} className={`px-4 py-2 text-sm font-bold rounded-lg ${activeTab==='list'?'bg-slate-900 text-white':'text-gray-600'}`}>List</button>
                    <button onClick={() => {setEditingId(null); setActiveTab('add');}} className={`px-4 py-2 text-sm font-bold rounded-lg ${activeTab!=='list'?'bg-slate-900 text-white':'text-gray-600'}`}><Plus size={16} className="inline"/> Add New</button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden min-h-[600px]">
                {activeTab === 'list' ? (
                    <div className="p-0">
                        <div className="p-4 border-b flex justify-between bg-gray-50">
                            <div className="relative w-full max-w-md">
                                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                                <input type="text" placeholder="Search..." value={search} onChange={(e)=>setSearch(e.target.value)} onKeyDown={(e)=>{if(e.key==='Enter'){setPage(1); fetchData();}}} className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-100 outline-none" />
                            </div>
                            <button onClick={fetchData} className="px-4 py-2 bg-white border rounded-xl hover:bg-gray-100"><RefreshCcw size={16}/></button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4">Image/Banner</th>
                                        <th className="px-6 py-4">Info</th>
                                        <th className="px-6 py-4">Parent Category</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {loading ? <tr><td colSpan="5" className="text-center py-10">Loading...</td></tr> : subCategories.map(item => (
                                        <tr key={item.id} className="hover:bg-blue-50/30">
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2">
                                                    <div className="w-12 h-12 rounded bg-gray-100 border flex items-center justify-center overflow-hidden" title="Icon">
                                                        {item.image ? <img src={getFullUrl(item.image)} className="w-full h-full object-cover" onError={(e)=>{e.target.src='https://via.placeholder.com/50'}}/> : <ImageIcon size={20} className="text-gray-300"/>}
                                                    </div>
                                                    <div className="w-20 h-12 rounded bg-gray-100 border flex items-center justify-center overflow-hidden" title="Banner">
                                                        {item.banner ? <img src={getFullUrl(item.banner)} className="w-full h-full object-cover" onError={(e)=>{e.target.src='https://via.placeholder.com/80x50'}}/> : <span className="text-[10px] text-gray-400">No Banner</span>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-gray-800">{item.name}</div>
                                                <div className="text-xs text-gray-500 truncate w-40">{item.subtitle}</div>
                                                <div className="flex gap-1 mt-1">
                                                    {item.is_frequently_searched===1 && <span className="text-[10px] bg-purple-100 text-purple-700 px-1 rounded">Freq</span>}
                                                    {item.is_main_20===1 && <span className="text-[10px] bg-orange-100 text-orange-700 px-1 rounded">Main20</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="flex items-center gap-1 text-sm font-medium text-slate-700 bg-slate-100 px-2 py-1 rounded-md">
                                                    <Layers size={12}/> {item.parent_category_name || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {item.is_active ? <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full">Active</span> : <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full">Inactive</span>}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <button onClick={()=>handleEdit(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded"><Edit size={16}/></button>
                                                <button onClick={()=>handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-4 flex justify-between items-center border-t">
                             <div className="text-sm text-gray-500">Page {page} of {totalPages}</div>
                             <div className="flex gap-2">
                                <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="p-2 border rounded hover:bg-gray-50 disabled:opacity-50"><ChevronLeft size={16}/></button>
                                <button disabled={page===totalPages} onClick={()=>setPage(p=>p+1)} className="p-2 border rounded hover:bg-gray-50 disabled:opacity-50"><ChevronRight size={16}/></button>
                             </div>
                        </div>
                    </div>
                ) : (
                    <SubCategoryForm 
                        onSuccess={switchToList} 
                        onCancel={switchToList} 
                        editMode={activeTab==='edit'} 
                        editId={editingId} 
                        existingData={subCategories}
                        parents={parentCategories}
                        getFullUrl={getFullUrl}
                    />
                )}
            </div>
        </div>
    );
};

const SubCategoryForm = ({ onSuccess, onCancel, editMode, editId, existingData, parents, getFullUrl }) => {
    const [imgPreview, setImgPreview] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    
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
        main20: false
    });

    useEffect(() => {
        if (editMode && editId) {
            const item = existingData.find(i => i.id === editId);
            if (item) {
                setFormData({
                    category_id: item.category_id,
                    name: item.name,
                    subtitle: item.subtitle || '',
                    description: item.description || '',
                    slug: item.slug,
                    image: null,
                    banner: null,
                    home_index: item.home_index,
                    isActive: !!item.is_active,
                    showOnHome: !!item.show_on_home,
                    freqSearch: !!item.is_frequently_searched,
                    main20: !!item.is_main_20
                });
                if (item.image) setImgPreview(getFullUrl(item.image));
                if (item.banner) setBannerPreview(getFullUrl(item.banner));
            }
        }
    }, [editMode, editId]);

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
            toast.success(editMode ? "Updated!" : "Created!");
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
                        <label className="block text-sm font-bold mb-2">Subtitle (Short Info)</label>
                        <input type="text" className="w-full p-3 border rounded-xl" value={formData.subtitle} onChange={(e)=>setFormData({...formData, subtitle: e.target.value})} placeholder="e.g. Best for Industrial use" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2">Slug (Optional)</label>
                        <input type="text" className="w-full p-3 border rounded-xl font-mono text-sm text-blue-600" value={formData.slug} onChange={(e)=>setFormData({...formData, slug: e.target.value})} />
                    </div>
                </div>

                {/* 3. Description */}
                <div>
                    <label className="block text-sm font-bold mb-2">Description</label>
                    <textarea className="w-full p-3 border rounded-xl h-24" value={formData.description} onChange={(e)=>setFormData({...formData, description: e.target.value})} placeholder="Detailed info about subcategory..."></textarea>
                </div>

                {/* 4. Images (Icon & Banner) */}
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Icon */}
                    <div>
                        <label className="block text-sm font-bold mb-2">Icon Image</label>
                        <div className="flex items-start gap-4">
                            <div className="w-20 h-20 border rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                                {imgPreview ? <img src={imgPreview} className="w-full h-full object-cover"/> : <ImageIcon className="text-gray-300"/>}
                            </div>
                            <label className="border p-3 rounded-xl cursor-pointer hover:bg-gray-50 flex-1 text-center text-sm">
                                <Upload className="mx-auto mb-1 text-blue-500" size={16}/> Upload Icon
                                <input type="file" hidden accept="image/*" onChange={(e)=>{
                                    if(e.target.files[0]){
                                        setFormData({...formData, image: e.target.files[0]});
                                        setImgPreview(URL.createObjectURL(e.target.files[0]));
                                    }
                                }}/>
                            </label>
                        </div>
                    </div>
                    {/* Banner */}
                    <div>
                        <label className="block text-sm font-bold mb-2">Banner Image</label>
                        <div className="flex items-start gap-4">
                            <div className="w-32 h-20 border rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                                {bannerPreview ? <img src={bannerPreview} className="w-full h-full object-cover"/> : <ImagePlus className="text-gray-300"/>}
                            </div>
                            <label className="border p-3 rounded-xl cursor-pointer hover:bg-gray-50 flex-1 text-center text-sm">
                                <Upload className="mx-auto mb-1 text-purple-500" size={16}/> Upload Banner
                                <input type="file" hidden accept="image/*" onChange={(e)=>{
                                    if(e.target.files[0]){
                                        setFormData({...formData, banner: e.target.files[0]});
                                        setBannerPreview(URL.createObjectURL(e.target.files[0]));
                                    }
                                }}/>
                            </label>
                        </div>
                    </div>
                </div>

                {/* 5. Toggles & Index */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 bg-gray-50 p-6 rounded-xl border items-center">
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

const Toggle = ({ label, checked, onChange }) => (
    <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-gray-500 uppercase">{label}</span>
        <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={checked} onChange={(e)=>onChange(e.target.checked)} />
            <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
    </div>
);

export default SubCategoryManager;