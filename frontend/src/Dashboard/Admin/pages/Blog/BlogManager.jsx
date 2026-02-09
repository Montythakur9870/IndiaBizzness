import React, { useState, useEffect } from 'react';
import { 
    Plus, LayoutList, Trash2, Upload, Loader2, 
    Edit, Save, Image as ImageIcon, CheckCircle, XCircle 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
    BlogService, 
    SERVER_URL 
} from '../../../../service/api'; 
import TiptapEditor from '../../../../pages/TextEditor/TiptapEditor';

const BlogManager = () => {
    const [activeTab, setActiveTab] = useState('list');
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [editId, setEditId] = useState(null);

    // Initial State
    const initialState = {
        category_id: 0,
        title: '',
        slug: '',
        image: null,
        preview: null,
        slider: '',
        comment: '', // Rich text content
        displayflag: 1,
        page_title: '',
        meta_keywords: '',
        meta_description: '',
        meta_content: '',
        canonical_url: ''
    };

    const [formData, setFormData] = useState(initialState);

    // --- Helper to format Image URL ---
    const getImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http')) return path;
        // 🔥 Fix: Ensure correct path structure based on your uploads folder
        const cleanPath = path.replace(/\\/g, '/');
        return `${SERVER_URL}/uploads/blogimages/blog/${path.replace(/\\/g, '/')}`;
    };

    // --- Fetch Blogs ---
    const fetchBlogs = async () => {
        setLoading(true);
        try {
            const res = await BlogService.getAll();
            if (res.data.success) {
                setBlogs(res.data.blogs);
            }
        } catch (error) {
            console.error("Fetch error", error);
            toast.error("Failed to fetch blogs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'list') fetchBlogs();
    }, [activeTab]);

    // --- Form Handling ---
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Auto-generate slug
        if (name === 'title') {
            const generatedSlug = value
                .toLowerCase()
                .replace(/[^a-z0-9 -]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-');
            setFormData(prev => ({ ...prev, slug: generatedSlug, [name]: value }));
        }
    };

    // --- Handle Editor Content ---
    const handleEditorChange = (content) => {
        setFormData(prev => ({ ...prev, comment: content }));
    };

    // --- Handle Image Upload ---
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) return toast.error("File size must be < 5MB");
            setFormData({
                ...formData,
                image: file,
                preview: URL.createObjectURL(file)
            });
        }
    };

    // --- Submit Blog ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title || !formData.slug) return toast.error("Title and Slug are required");
        if (!editId && !formData.image) return toast.error("Main Image is required");

        setSubmitLoading(true);
        
        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (key === 'image') {
                if (formData.image instanceof File) {
                    data.append('blogImage', formData.image); // Backend expects 'blogImage'
                }
            } else if (key !== 'preview') {
                data.append(key, formData[key]);
            }
        });

        try {
            if (editId) {
                await BlogService.update(editId, data);
                toast.success("Blog Updated Successfully!");
            } else {
                await BlogService.create(data);
                toast.success("Blog Created Successfully!");
            }
            resetForm();
            setActiveTab('list');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Operation failed");
        } finally {
            setSubmitLoading(false);
        }
    };

    // --- Edit Blog ---
    const handleEdit = (blog) => {
        setEditId(blog.id);
        setFormData({
            category_id: blog.category_id,
            title: blog.title,
            slug: blog.slug,
            image: blog.image,
            preview: getImageUrl(blog.image),
            slider: blog.slider,
            comment: blog.comment,
            displayflag: blog.displayflag,
            page_title: blog.page_title,
            meta_keywords: blog.meta_keywords,
            meta_description: blog.meta_description,
            meta_content: blog.meta_content,
            canonical_url: blog.canonical_url
        });
        setActiveTab('add');
    };

    // --- Delete Blog ---
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await BlogService.delete(id);
            toast.success("Blog Deleted");
            fetchBlogs();
        } catch (error) {
            toast.error("Delete failed");
        }
    };

    const resetForm = () => {
        setFormData(initialState);
        setEditId(null);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Blog Manager</h2>
                    <p className="text-sm text-gray-500">Create and manage news & articles</p>
                </div>
                
                <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-200">
                    <button onClick={() => { setActiveTab('list'); resetForm(); }} className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'list' ? 'bg-[#2F3293] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <LayoutList size={18}/> List
                    </button>
                    <button onClick={() => setActiveTab('add')} className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'add' ? 'bg-[#2F3293] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <Plus size={18}/> {editId ? 'Edit Blog' : 'Add New'}
                    </button>
                </div>
            </div>

            {/* ====== FORM VIEW ====== */}
            {activeTab === 'add' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50">
                        <h3 className="font-bold text-gray-800">{editId ? 'Update Blog' : 'Create New Blog'}</h3>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="p-8 space-y-8">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Category ID</label>
                                <input type="number" name="category_id" value={formData.category_id} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none" placeholder="Enter Category ID" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Display Status</label>
                                <select name="displayflag" value={formData.displayflag} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none cursor-pointer">
                                    <option value={1}>Active</option>
                                    <option value={0}>Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Blog Title *</label>
                                <input type="text" name="title" value={formData.title} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none" placeholder="Enter blog title" required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-700">Slug (URL) *</label>
                                <input type="text" name="slug" value={formData.slug} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none" placeholder="auto-generated-slug" required />
                            </div>
                        </div>

                        {/* Image Upload */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Main Image</label>
                            <div className="flex items-start gap-6">
                                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <Upload className="w-8 h-8 text-[#2F3293] mb-2" />
                                        <p className="text-sm text-gray-500">Click to upload main image</p>
                                    </div>
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                </label>
                                {formData.preview && (
                                    <div className="w-40 h-40 rounded-2xl overflow-hidden border border-gray-200 shrink-0 relative group bg-gray-50">
                                        <img src={formData.preview} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Rich Text Editor */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Content (Comment) *</label>
                            <TiptapEditor 
                                content={formData.comment} 
                                onChange={handleEditorChange} 
                                placeholder="Write your blog content here..." 
                            />
                        </div>

                        {/* Optional Slider Field */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Slider Image/Text (Optional)</label>
                            <input type="text" name="slider" value={formData.slider} onChange={handleChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none" placeholder="Enter slider value" />
                        </div>

                        {/* SEO Section */}
                        <div className="bg-blue-50/50 p-6 rounded-2xl space-y-6 border border-blue-100">
                            <h4 className="font-bold text-[#2F3293] flex items-center gap-2">SEO Configuration</h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Page Title</label>
                                    <input type="text" name="page_title" value={formData.page_title} onChange={handleChange} className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Canonical URL</label>
                                    <input type="text" name="canonical_url" value={formData.canonical_url} onChange={handleChange} className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Meta Keywords</label>
                                <textarea name="meta_keywords" value={formData.meta_keywords} onChange={handleChange} rows="2" className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none"></textarea>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Meta Description</label>
                                <textarea name="meta_description" value={formData.meta_description} onChange={handleChange} rows="3" className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none"></textarea>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Meta Content (Extra)</label>
                                <textarea name="meta_content" value={formData.meta_content} onChange={handleChange} rows="2" className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:border-[#2F3293] outline-none"></textarea>
                            </div>
                        </div>

                        <div className="flex justify-end gap-4 pt-4">
                            <button type="button" onClick={() => setActiveTab('list')} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-all">Cancel</button>
                            <button type="submit" disabled={submitLoading} className="bg-[#2F3293] hover:bg-[#23256e] text-white px-8 py-3 rounded-xl font-bold shadow-lg transition-all flex items-center gap-2">
                                {submitLoading ? <Loader2 className="animate-spin" /> : <Save size={20} />} {editId ? "Update Blog" : "Save Blog"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ====== LIST VIEW ====== */}
            {activeTab === 'list' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center flex justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={30}/></div>
                    ) : blogs.length === 0 ? (
                        <div className="p-12 text-center text-gray-400"><ImageIcon size={48} className="mx-auto mb-4 opacity-20"/><p>No blogs found.</p></div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold tracking-wider">
                                        <th className="px-6 py-4">Image</th>
                                        <th className="px-6 py-4">Title</th>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {blogs.map((blog) => (
                                        <tr key={blog.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-3">
                                                <div className="w-16 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
                                                    <img 
                                                        src={getImageUrl(blog.image)} 
                                                        alt="blog" 
                                                        className="w-full h-full object-cover" 
                                                        onError={(e) => e.target.src = "https://via.placeholder.com/60?text=Error"}
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-6 py-3">
                                                <p className="font-bold text-gray-800 text-sm line-clamp-1">{blog.title}</p>
                                                <p className="text-xs text-gray-400">{blog.slug}</p>
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-500">
                                                {new Date(blog.date).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-3">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold flex w-fit items-center gap-1 ${blog.displayflag === 1 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
                                                    {blog.displayflag === 1 ? <CheckCircle size={12}/> : <XCircle size={12}/>} 
                                                    {blog.displayflag === 1 ? 'Active' : 'Hidden'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button onClick={() => handleEdit(blog)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 border border-blue-100"><Edit size={16}/></button>
                                                    <button onClick={() => handleDelete(blog.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 border border-red-100"><Trash2 size={16}/></button>
                                                </div>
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

export default BlogManager;