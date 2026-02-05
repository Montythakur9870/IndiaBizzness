import React, { useState, useEffect } from 'react';
import { 
    Plus, LayoutList, Trash2, Upload, Loader2, 
    CheckCircle, XCircle, Image as ImageIcon, Save, AlertCircle 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
    addBannerApi, 
    getBannersApi, 
    deleteBannerApi, 
    updateBannerApi,
    SERVER_URL 
} from '../../../../service/api'; 

const BannerManager = () => {
    const [activeTab, setActiveTab] = useState('list');
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        image: null,
        preview: null,
        priority: 0,
        status: 1
    });

    // --- Fetch Banners ---
    const fetchBanners = async () => {
        setLoading(true);
        try {
            const res = await getBannersApi();
            if(res.data.success) {
                setBanners(res.data.banners);
            }
        } catch (error) {
            console.error("Error fetching banners", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if(activeTab === 'list') fetchBanners();
    }, [activeTab]);

    // --- Handle Image with STRICT Validation ---
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // 1. Check File Size (Max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                return toast.error("File size must be less than 2MB");
            }

            // 2. Check Dimensions (Strictly 320x420)
            const img = new Image();
            img.src = URL.createObjectURL(file);
            
            img.onload = () => {
                if (img.width !== 320 || img.height !== 420) {
                    toast.error(`Invalid Size! Required: 320x420. Your image: ${img.width}x${img.height}`);
                    e.target.value = null; // Reset input
                    return;
                }
                
                // If Valid
                setFormData({
                    ...formData,
                    image: file,
                    preview: img.src
                });
            };
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!formData.image) return toast.error("Please select a valid 320x420 image");

        setSubmitLoading(true);
        // यह लाइन चेक करें
const data = new FormData();
data.append('bannerImage', formData.image); // Correct
data.append('priority', formData.priority);
data.append('status', formData.status);

        try {
            const res = await addBannerApi(data);
            if(res.data.success) {
                toast.success("Banner Added Successfully!");
                setFormData({ image: null, preview: null, priority: 0, status: 1 });
                setActiveTab('list');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to add banner");
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if(!window.confirm("Are you sure you want to delete this banner?")) return;
        try {
            await deleteBannerApi(id);
            toast.success("Banner Deleted");
            fetchBanners();
        } catch (error) {
            toast.error("Delete failed");
        }
    };

    const toggleStatus = async (banner) => {
        try {
            const newStatus = banner.status === 1 ? 0 : 1;
            const data = new FormData();
            data.append('status', newStatus);
            await updateBannerApi(banner.id, data);
            toast.success("Status Updated");
            fetchBanners();
        } catch (error) {
            toast.error("Status update failed");
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Banner Manager</h2>
                    <p className="text-sm text-gray-500">Manage homepage hero banners</p>
                </div>
                
                <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-200">
                    <button onClick={() => setActiveTab('list')} className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'list' ? 'bg-[#2F3293] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <LayoutList size={18}/> List
                    </button>
                    <button onClick={() => setActiveTab('add')} className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'add' ? 'bg-[#2F3293] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <Plus size={18}/> Add New
                    </button>
                </div>
            </div>

            {/* ====== ADD BANNER FORM ====== */}
            {activeTab === 'add' && (
                <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50">
                        <h3 className="font-bold text-gray-800">Upload New Banner</h3>
                    </div>
                    
                    <div className="px-8 pt-6">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex gap-3">
                            <AlertCircle className="text-yellow-600 shrink-0" size={20} />
                            <div className="text-xs text-yellow-800">
                                <p className="font-bold mb-1">Strict Requirements:</p>
                                <ul className="list-disc pl-4 space-y-0.5">
                                    <li>Dimensions must be exactly <strong>320px (Width) x 420px (Height)</strong>.</li>
                                    <li>File size must be under <strong>2MB</strong>.</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Banner Image (320x420)</label>
                            <div className="flex items-center justify-center w-full">
                                <label className="flex flex-col items-center justify-center w-full h-80 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all relative overflow-hidden group">
                                    {formData.preview ? (
                                        <img src={formData.preview} alt="Preview" className="w-full h-full object-contain" />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <div className="p-4 bg-blue-50 rounded-full mb-3 group-hover:bg-blue-100 transition-colors">
                                                <Upload className="w-8 h-8 text-[#2F3293]" />
                                            </div>
                                            <p className="mb-2 text-sm text-gray-500 font-medium">Click to upload image</p>
                                            <p className="text-xs text-gray-400">Strictly 320x420 pixels</p>
                                        </div>
                                    )}
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                </label>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Priority</label>
                                <input type="number" value={formData.priority} onChange={(e) => setFormData({...formData, priority: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none font-bold" placeholder="0" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Status</label>
                                <select value={formData.status} onChange={(e) => setFormData({...formData, status: Number(e.target.value)})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none font-bold cursor-pointer">
                                    <option value={1}>Active</option>
                                    <option value={0}>Inactive</option>
                                </select>
                            </div>
                        </div>

                        <button type="submit" disabled={submitLoading} className="w-full bg-[#2F3293] hover:bg-[#23256e] text-white py-4 rounded-xl font-bold text-base shadow-lg transition-all flex items-center justify-center gap-2">
                            {submitLoading ? <Loader2 className="animate-spin" /> : <Save size={20} />} Save Banner
                        </button>
                    </form>
                </div>
            )}

            {/* ====== LIST VIEW ====== */}
            {activeTab === 'list' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center flex justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={30}/></div>
                    ) : banners.length === 0 ? (
                        <div className="p-12 text-center text-gray-400"><ImageIcon size={48} className="mx-auto mb-4 opacity-20"/><p>No banners found. Add one!</p></div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold tracking-wider">
                                        <th className="px-6 py-4">Image</th>
                                        <th className="px-6 py-4">Priority</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {banners.map((banner) => (
                                        <tr key={banner.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-3">
                                                <div className="w-16 h-20 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 relative">
                                                    <img src={`${SERVER_URL}/${banner.image.replace(/\\/g, '/')}`} alt="Banner" className="w-full h-full object-cover" />
                                                </div>
                                            </td>
                                            <td className="px-6 py-3"><span className="font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full text-xs">#{banner.priority}</span></td>
                                            <td className="px-6 py-3">
                                                <button onClick={() => toggleStatus(banner)} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${banner.status === 1 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
                                                    {banner.status === 1 ? <CheckCircle size={14}/> : <XCircle size={14}/>} {banner.status === 1 ? 'Active' : 'Inactive'}
                                                </button>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <button onClick={() => handleDelete(banner.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 border border-red-100"><Trash2 size={16}/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default BannerManager;