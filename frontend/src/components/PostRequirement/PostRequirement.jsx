import React, { useState, useEffect } from 'react';
import { 
    CheckCircle2, Package, User, Phone, MessageSquare, ArrowRight, MapPin, ListFilter, Layers 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext'; 
import { toast } from 'react-hot-toast';
import { postRequirement, getCategories, getSubCategories } from '../../service/api';

const PostRequirement = () => {
    const { user } = useAuth(); // Access global user state
    
    // --- Form State ---
    const [formData, setFormData] = useState({
        productName: '',
        name: '',
        email: '',
        mobile: '',
        city: '',
        message: '',
        categoryId: '',
        subCategoryId: ''
    });

    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [loading, setLoading] = useState(false);

    // --- 1. Auto-Fill for Logged-In Users ---
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || '',
                mobile: user.phone || user.phno || '', // Handle varied key names if any
                city: user.city || '' 
            }));
        } else {
            // Reset personal fields if logged out
            setFormData(prev => ({
                ...prev,
                name: '', email: '', mobile: '', city: ''
            }));
        }
        fetchCategories();
    }, [user]);

    // --- 2. Load Categories on Mount ---
    const fetchCategories = async () => {
        try {
            const res = await getCategories();
            if(res.data.success) {
                setCategories(res.data.categories);
            }
        } catch (error) { 
            console.error("Failed to load categories", error); 
        }
    };

    // --- 3. Dynamic SubCategories ---
    useEffect(() => {
        if(formData.categoryId) {
            const fetchSub = async () => {
                try {
                    // Fetch subcategories for the selected category
                    // Adjust parameters if your API differs: page, search, parentId
                    const res = await getSubCategories(1, '', formData.categoryId);
                    if(res.data.success) {
                        setSubCategories(res.data.subcategories);
                    }
                } catch(e) {
                    console.error("Failed to load subcategories", e);
                }
            };
            fetchSub();
        } else {
            setSubCategories([]);
            setFormData(prev => ({ ...prev, subCategoryId: '' }));
        }
    }, [formData.categoryId]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // --- Validation ---
        
        // 1. Mobile Number (For Guests)
        if (!user && (formData.mobile.length < 10 || isNaN(formData.mobile))) {
            return toast.error("Please enter a valid 10-digit mobile number.");
        }
        
        // 2. City (Required for Everyone)
        if (!formData.city || !formData.city.trim()) {
            return toast.error("Please enter your City / Location.");
        }

        setLoading(true);
        try {
            // Prepare Payload matches backend 'requirements' table
            const payload = {
                productName: formData.productName, 
                name: formData.name,
                email: formData.email,
                mobile: formData.mobile,
                city: formData.city,
                message: formData.message, 
                categoryId: formData.categoryId,
                subCategoryId: formData.subCategoryId,
                isDirect: false // This is a general requirement from homepage
            };

            const res = await postRequirement(payload);
            
            if(res.data.success) {
                toast.success("Requirement Sent Successfully! Relevant sellers will contact you.");
                
                // Clear Form Logic
                if(user) {
                    // Keep user details, clear product details
                    setFormData(prev => ({ 
                        ...prev, 
                        productName: '', 
                        message: '', 
                        categoryId: '', 
                        subCategoryId: '' 
                    }));
                } else {
                    // Reset everything for guest
                    setFormData({ 
                        productName: '', name: '', email: '', mobile: '', city: '', 
                        message: '', categoryId: '', subCategoryId: '' 
                    });
                }
            }
        } catch (error) {
            console.error("Post Error:", error);
            toast.error(error.response?.data?.message || "Failed to post requirement.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4 font-sans">
            <div className="max-w-[1200px] mx-auto">
                
                {/* Page Title */}
                <div className="text-center mb-12">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#2F3293] mb-3">
                        One Request, <span className="text-[#ff6a00]">Multiple Quotes</span>
                    </h1>
                    <p className="text-slate-500">Tell us what you need, and we'll help you get the best deal.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-12 items-start">
                    
                    {/* --- LEFT SIDE: How it Works --- */}
                    <div className="w-full lg:w-1/2 pt-4 hidden md:block">
                        <h3 className="text-xl font-bold text-slate-800 mb-8">How it works?</h3>
                        <div className="relative border-l-2 border-dashed border-gray-300 ml-4 space-y-10 pb-2">
                            {[
                                { title: "Post Requirement", desc: "Fill out the form with product details." },
                                { title: "Verification", desc: "We verify requirements to ensure genuine leads." },
                                { title: "Get Quotes", desc: "Receive quotes from top verified suppliers." },
                                { title: "Deal Done", desc: "Compare prices and choose the best seller." }
                            ].map((step, idx) => (
                                <div key={idx} className="relative pl-10">
                                    <div className={`absolute -left-[17px] top-0 w-9 h-9 rounded-full flex items-center justify-center font-bold shadow-md text-white ${idx === 3 ? 'bg-green-500' : 'bg-[#2F3293]'}`}>
                                        {idx === 3 ? <CheckCircle2 size={20}/> : idx + 1}
                                    </div>
                                    <h4 className="font-bold text-lg text-slate-800">{step.title}</h4>
                                    <p className="text-sm text-slate-500 mt-1">{step.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* --- RIGHT SIDE: The Form --- */}
                    <div className="w-full lg:w-1/2">
                        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-white p-6 md:p-8">
                            
                            <div className="mb-6 pb-4 border-b border-gray-100">
                                <h2 className="text-xl font-bold text-[#2F3293]">Post Buy Requirement</h2>
                                <p className="text-xs text-slate-400 mt-1">Get quick quotes from sellers instantly.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                                
                                {/* 1. Requirement Details (Always Visible) */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">I want to buy <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <Package className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                        <input 
                                            type="text" 
                                            name="productName" 
                                            value={formData.productName} 
                                            onChange={handleChange} 
                                            placeholder="e.g. Hydraulic Machine..." 
                                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] text-sm font-medium" 
                                            required 
                                        />
                                    </div>
                                </div>

                                {/* 2. Category & SubCategory (Required for General Requirements) */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="relative">
                                        <ListFilter className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                                        <select 
                                            name="categoryId" 
                                            value={formData.categoryId} 
                                            onChange={handleChange} 
                                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] text-sm appearance-none bg-white" 
                                            required
                                        >
                                            <option value="">Select Category</option>
                                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="relative">
                                        <Layers className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                                        <select 
                                            name="subCategoryId" 
                                            value={formData.subCategoryId} 
                                            onChange={handleChange} 
                                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] text-sm appearance-none bg-white" 
                                            required 
                                            disabled={!formData.categoryId}
                                        >
                                            <option value="">Select Sub-Category</option>
                                            {subCategories.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {/* 3. User Details Logic */}
                                {!user ? (
                                    /* --- GUEST VIEW: Show All Inputs --- */
                                    <div className="space-y-4 animate-in fade-in">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="relative">
                                                <User className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your Name" className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] text-sm" required />
                                            </div>
                                            <div className="relative">
                                                <Phone className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                                <input type="tel" name="mobile" maxLength="10" value={formData.mobile} onChange={handleChange} placeholder="Mobile Number" className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] text-sm" required />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email (Optional)" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] text-sm" />
                                            <div className="relative">
                                                <MapPin className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                                <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="City / Location" className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] text-sm" required />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    /* --- LOGGED IN VIEW: Hidden Fields + City Check --- */
                                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                                        <div className="flex justify-between items-center text-sm text-blue-800 mb-2">
                                            <span className="flex items-center gap-2">
                                                <User size={16}/> 
                                                <span className="font-semibold">{user.name}</span>
                                            </span>
                                            <span className="flex items-center gap-2">
                                                <Phone size={16}/> 
                                                <span>{user.phone || user.phno}</span>
                                            </span>
                                        </div>
                                        
                                        {/* If User has no City in profile, force them to enter it here */}
                                        <div className="relative mt-2">
                                            <MapPin className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                            <input 
                                                type="text" 
                                                name="city" 
                                                value={formData.city} 
                                                onChange={handleChange} 
                                                placeholder="Enter your City / Location" 
                                                className="w-full pl-10 pr-4 py-2 bg-white border border-blue-200 rounded text-sm focus:outline-none focus:border-blue-500" 
                                                required 
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* 4. Message Area */}
                                <div className="relative">
                                    <MessageSquare className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                    <textarea name="message" value={formData.message} onChange={handleChange} placeholder="Describe your requirement in detail (Quantity, Specifications etc.)..." className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#ff6a00] transition-all text-sm min-h-[100px]"></textarea>
                                </div>

                                {/* Submit */}
                                <button type="submit" disabled={loading} className="mt-2 w-full bg-[#ff6a00] hover:bg-[#e65100] text-white font-bold py-3.5 rounded-lg shadow-lg shadow-orange-200 transition-all flex items-center justify-center gap-2">
                                    {loading ? 'Sending...' : <>Submit Requirement <ArrowRight size={18} /></>}
                                </button>

                                <p className="text-[11px] text-slate-400 text-center mt-2">
                                    By clicking submit, you agree to our Terms & Conditions.
                                </p>

                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default PostRequirement;