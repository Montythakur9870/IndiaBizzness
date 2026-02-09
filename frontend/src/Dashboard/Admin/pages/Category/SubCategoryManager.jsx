import React, { useState, useEffect } from 'react';
import { Upload, Plus, Search, Edit, Trash2, X, ChevronLeft, ChevronRight, Image as ImageIcon, RefreshCcw, Layers, Crown, CheckCircle, XCircle, ImagePlus  } from 'lucide-react';
import { toast } from 'react-hot-toast';

import { 
    getSubCategories, 
    addSubCategoryApi, 
    updateSubCategoryApi, 
    deleteSubCategoryApi, 
    getCategories,
    SERVER_URL 
} from '../../../../service/api';

import TiptapEditor from '../../../../pages/TextEditor/TiptapEditor'; 

const SubCategoryManager = () => {
    const [activeTab, setActiveTab] = useState('list');
    const [loading, setLoading] = useState(false);
    
    // Data States
    const [subCategories, setSubCategories] = useState([]);
    const [parentCategories, setParentCategories] = useState([]); 
    
    // Pagination & Search States
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState(null);

    const LIMIT = 20;

    const getFullUrl = (dbPath) => {
        if (!dbPath) return null;
        const cleanPath = dbPath.replace(/\\/g, '/');
        const finalPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
        if(finalPath.startsWith('http')) return finalPath;
        return `${SERVER_URL}/uploads/categoryimages/${finalPath}`;
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await getSubCategories(page, search, '', LIMIT); 
            if (res.data.success) {
                setSubCategories(res.data.subcategories || []);
                setTotalPages(res.data.pagination?.totalPages || 1);
                setTotalRecords(res.data.pagination?.totalRecords || 0);
            } else {
                setSubCategories([]); 
            }
        } catch (error) { 
            console.error("Fetch Error:", error);
        } finally { setLoading(false); }
    };

    const fetchParents = async () => {
        try {
            const res = await getCategories(1, '', 'all'); 
            if(res.data.success) {
                setParentCategories(res.data.categories || []);
            }
        } catch (error) { console.error("Parent cats error", error); }
    };

    useEffect(() => { fetchData(); }, [page, search]); 
    useEffect(() => { fetchParents(); }, []);

    const handleSearch = (e) => {
        setSearch(e.target.value);
        setPage(1); 
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this subcategory?")) return;
        try {
            await deleteSubCategoryApi(id);
            toast.success("Deleted Successfully");
            fetchData();
        } catch (err) { toast.error("Delete Failed"); }
    };

    const handleEdit = (item) => { 
        setEditingId(item.id); 
        setActiveTab('edit'); 
    };
    
    const switchToList = () => { 
        setActiveTab('list'); 
        setEditingId(null); 
        if(page === 1) fetchData();
        else setPage(1);
    };

    const getPageNumbers = () => {
        const maxButtons = 5;
        let startPage = Math.max(1, page - Math.floor(maxButtons / 2));
        let endPage = Math.min(totalPages, startPage + maxButtons - 1);
        if (endPage - startPage + 1 < maxButtons) startPage = Math.max(1, endPage - maxButtons + 1);
        const pages = [];
        for (let i = startPage; i <= endPage; i++) pages.push(i);
        return pages;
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
                        {/* SEARCH BAR */}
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

                        {/* TABLE */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Image</th>
                                        <th className="px-6 py-4 font-semibold">Name & Parent</th>
                                        <th className="px-6 py-4 font-semibold">Attributes</th>
                                        <th className="px-6 py-4 font-semibold">Status</th>
                                        <th className="px-6 py-4 text-center font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm">
                                    {loading ? (
                                        <tr><td colSpan="5" className="text-center py-20 text-gray-500">Loading data...</td></tr>
                                    ) : subCategories.length === 0 ? (
                                        <tr><td colSpan="5" className="text-center py-20 text-gray-400 flex flex-col items-center gap-2">
                                            <Layers size={40} className="opacity-20"/> No Subcategories Found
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
                                                    <div className="flex flex-wrap gap-1">
                                                        {item.is_premium === 1 && (
                                                            <span className="flex items-center w-fit gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                                                                <Crown size={10} fill="currentColor"/> Premium
                                                            </span>
                                                        )}
                                                        {item.is_top === 1 && (
                                                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-1 rounded border border-purple-200">Top</span>
                                                        )}
                                                        {item.is_featured === 1 && (
                                                            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded border border-blue-200">Featured</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {item.is_active ? 
                                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full border border-green-200"><CheckCircle size={12}/> Active</span> 
                                                        : 
                                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 px-2 py-1 rounded-full border border-red-200"><XCircle size={12}/> Inactive</span>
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

                        {/* PAGINATION */}
                        <div className="p-4 border-t bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4">
                             <div className="text-sm text-gray-500 font-medium">Page <span className="text-gray-900">{page}</span> of {totalPages}</div>
                             <div className="flex gap-2">
                                <button disabled={page === 1} onClick={()=>setPage(p => Math.max(1, p - 1))} className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"><ChevronLeft size={16}/> Prev</button>
                                <div className="hidden sm:flex gap-1">
                                    {getPageNumbers().map(p => (
                                        <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${page === p ? 'bg-slate-900 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'}`}>{p}</button>
                                    ))}
                                </div>
                                <button disabled={page === totalPages} onClick={()=>setPage(p => Math.min(totalPages, p + 1))} className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Next <ChevronRight size={16}/></button>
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

// --- SubCategoryForm Component ---
const SubCategoryForm = ({ onSuccess, onCancel, editMode, editId, existingData, parents, getFullUrl }) => {
    
    const [imgPreview, setImgPreview] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [currentParentName, setCurrentParentName] = useState(''); 

    const [formData, setFormData] = useState({
        category_id: '',
        name: '',
        subtitle: '',
        description: '',
        slug: '',
        image: null,
        banner: null,
        sort_order: 0,
        isActive: true,
        // Removed showOnHome
        freqSearch: false,
        main20: false,      
        isPremiumOnly: false 
    });

    useEffect(() => {
        if (editMode && editId) {
            const item = existingData.find(i => i.id === editId);
            if (item) {
                setCurrentParentName(item.parent_category_name || item.category_name || 'N/A');
                setFormData({
                    category_id: item.parent_id || item.category_id || '', 
                    name: item.name,
                    subtitle: item.subtitle || '',
                    description: item.description || '',
                    slug: item.slug || '',
                    image: null,
                    banner: null,
                    sort_order: item.sort_order || 0,
                    isActive: item.is_active === 1,
                    // Map correctly to DB columns
                    freqSearch: item.is_featured === 1, 
                    main20: item.is_top === 1,          
                    isPremiumOnly: item.is_premium === 1 
                });
                
                if (item.image) setImgPreview(getFullUrl(item.image));
                if (item.banner) setBannerPreview(getFullUrl(item.banner));
            }
        }
    }, [editMode, editId, existingData]);

    const handleDescriptionChange = (content) => {
        setFormData(prev => ({ ...prev, description: content }));
    };

    const handleFileChange = (e, field) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, [field]: file }));
            const previewUrl = URL.createObjectURL(file);
            if(field === 'image') setImgPreview(previewUrl);
            if(field === 'banner') setBannerPreview(previewUrl);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!formData.category_id) return toast.error("Please select a Parent Category");
        
        setLoading(true);
        const data = new FormData();
        
        data.append('category_id', formData.category_id);
        data.append('name', formData.name);
        data.append('subtitle', formData.subtitle);
        data.append('description', formData.description);
        data.append('slug', formData.slug);
        data.append('sort_order', formData.sort_order);
        
        data.append('isActive', formData.isActive ? '1' : '0');
        // Removed showOnHome
        data.append('freqSearch', formData.freqSearch ? '1' : '0'); 
        data.append('main20', formData.main20 ? '1' : '0');         
        data.append('isPremiumOnly', formData.isPremiumOnly ? '1' : '0');

        if(formData.image) data.append('image', formData.image);
        if(formData.banner) data.append('banner', formData.banner);

        try {
            if (editMode) {
                await updateSubCategoryApi(editId, data);
                toast.success("Updated Successfully!");
            } else {
                await addSubCategoryApi(data);
                toast.success("Created Successfully!");
            }
            onSuccess();
        } catch (error) { 
            console.error("Submit Error:", error);
            toast.error(error.response?.data?.message || "Operation Failed"); 
        } 
        finally { setLoading(false); }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <div className="flex justify-between mb-8 border-b pb-4">
                <h3 className="text-xl font-bold">{editMode ? 'Edit' : 'Create'} SubCategory</h3>
                <button onClick={onCancel}><X className="text-gray-400 hover:text-gray-600"/></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Parent Category <span className="text-red-500">*</span></label>
                        {editMode && currentParentName && (
                            <div className="mb-2 text-xs font-semibold text-blue-600 bg-blue-50 p-2 rounded border border-blue-100">
                                Current Parent: {currentParentName}
                            </div>
                        )}
                        <select required className="w-full p-3 border rounded-xl bg-gray-50 outline-none" value={formData.category_id} onChange={(e)=>setFormData(prev => ({...prev, category_id: e.target.value}))}>
                            <option value="">-- Select Parent --</option>
                            {parents.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2">Name <span className="text-red-500">*</span></label>
                        <input type="text" required className="w-full p-3 border rounded-xl" value={formData.name} onChange={(e)=>setFormData(prev => ({...prev, name: e.target.value}))} />
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Subtitle</label>
                        <input type="text" className="w-full p-3 border rounded-xl" value={formData.subtitle} onChange={(e)=>setFormData(prev => ({...prev, subtitle: e.target.value}))} />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2">Slug</label>
                        <input type="text" className="w-full p-3 border rounded-xl font-mono text-sm text-blue-600" value={formData.slug} onChange={(e)=>setFormData(prev => ({...prev, slug: e.target.value}))} />
                    </div>
                </div>

                {/* TIPTAP EDITOR */}
                <div>
                    <label className="block text-sm font-bold mb-2">Description</label>
                    <div className="bg-white rounded-lg">
                        <TiptapEditor 
                            content={formData.description} 
                            onChange={handleDescriptionChange} 
                            placeholder="Enter sub-category description..." 
                        />
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Icon Image</label>
                        <div className="flex items-start gap-4">
                            <div className="w-20 h-20 border rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                                {imgPreview ? <img src={imgPreview} className="w-full h-full object-cover"/> : <ImageIcon className="text-gray-300"/>}
                            </div>
                            <label className="border p-3 rounded-xl cursor-pointer hover:bg-gray-50 flex-1 text-center text-sm">
                                <Upload className="mx-auto mb-1 text-blue-500" size={16}/> Upload Icon
                                <input type="file" hidden accept="image/*" onChange={(e)=>handleFileChange(e, 'image')}/>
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
                                <input type="file" hidden accept="image/*" onChange={(e)=>handleFileChange(e, 'banner')}/>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-6 rounded-xl border items-center">
                    <div className="col-span-2 md:col-span-1">
                        <label className="text-xs font-bold text-gray-500">Sort Order</label>
                        <input type="number" className="w-full p-2 border rounded mt-1" value={formData.sort_order} onChange={(e)=>setFormData(prev => ({...prev, sort_order: e.target.value}))} />
                    </div>
                    <Toggle label="Active" checked={formData.isActive} onChange={(v)=>setFormData(prev => ({...prev, isActive: v}))} />
                    {/* Removed Show on Home Toggle */}
                    <Toggle label="Featured" checked={formData.freqSearch} onChange={(v)=>setFormData(prev => ({...prev, freqSearch: v}))} />
                    <Toggle label="Top List" checked={formData.main20} onChange={(v)=>setFormData(prev => ({...prev, main20: v}))} />
                    <Toggle label="Premium Only" checked={formData.isPremiumOnly} onChange={(v)=>setFormData(prev => ({...prev, isPremiumOnly: v}))} color="orange" />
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