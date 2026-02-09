import React, { useState, useEffect } from 'react';
import { 
    Search, RefreshCcw, Trash2, Edit, ChevronLeft, ChevronRight, 
    Eye, ShoppingBag, MapPin, XCircle, Save, User, Phone, Mail, Building2, Loader2,
    Star, ArrowUpDown, List, Filter
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
    getAllProductsAdminApi, 
    deleteProductAdminApi, 
    updateProductApi, 
    toggleTopDealApi, // Ensure this exists in your api.js export list
    SERVER_URL,
    getCountries, 
    getStates,     
    getCities,
    getUserByIdApi
} from '../../../../service/api';

const ProductManager = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Filters & Pagination State
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20); // Dynamic Limit State
    const [totalPages, setTotalPages] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0); 
    const [inputPage, setInputPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortOrder, setSortOrder] = useState('desc'); // 'desc' (Newest) or 'asc' (Oldest)

    // Location Data for Edit Modal
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);

    // Modals
    const [editingProduct, setEditingProduct] = useState(null);
    const [viewSeller, setViewSeller] = useState(null);
    const [sellerLoading, setSellerLoading] = useState(false);

    // Helper: Image URL
    const getFullUrl = (dbPath) => {
        if (!dbPath) return null;
        const cleanPath = dbPath.replace(/\\/g, '/');
        return cleanPath.startsWith('http') ? cleanPath : `${SERVER_URL}/uploads/${cleanPath}`;
    };

    // --- FETCH DATA ---
    const fetchProducts = async () => {
        setLoading(true);
        try {
            // Pass sortOrder and limit to the API
            // Ideally, backend should support &sort=desc/asc and &limit=X
            const res = await getAllProductsAdminApi(page, limit, search, filterStatus, sortOrder);
            
            if (res.data.success) {
                let fetchedProducts = res.data.products || [];
                
                // Client-side sort fallback if backend API doesn't support 'sort' param yet
                // (Though sending it to backend is better for pagination)
                // Assuming backend handles sort, otherwise this line helps:
                // if(sortOrder === 'asc') fetchedProducts.sort((a,b) => a.id - b.id);
                // else fetchedProducts.sort((a,b) => b.id - a.id);

                setProducts(fetchedProducts);
                setTotalPages(res.data.pagination?.totalPages || 1);
                setTotalProducts(res.data.pagination?.totalProducts || 0);
                setInputPage(page);
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to load products");
        } finally {
            setLoading(false);
        }
    };

    const loadCountries = async () => {
        try {
            const res = await getCountries();
            if (res.data.success) setCountries(res.data.countries);
        } catch (error) { console.error("Failed to load countries"); }
    };

    // Refetch when any filter/pagination state changes
    useEffect(() => { 
        fetchProducts(); 
        if(countries.length === 0) loadCountries(); 
    }, [page, limit, filterStatus, sortOrder]); 

    const handleSearchSubmit = () => {
        setPage(1); 
        fetchProducts();
    };

    // --- HANDLERS ---
    const handleDelete = async (id) => {
        if (!window.confirm("Permanently delete this product?")) return;
        try {
            await deleteProductAdminApi(id);
            toast.success("Product Deleted");
            fetchProducts();
        } catch (error) { toast.error("Delete Failed"); }
    };

    const handleToggleStatus = async (id, field, currentValue) => {
        try {
            const newValue = currentValue === 1 ? 0 : 1;
            
            if (field === 'is_top_deal') {
                // Use specific API for Top Deal if available
                await toggleTopDealApi(id, newValue); 
                toast.success(newValue === 1 ? "Added to Top Deals" : "Removed from Top Deals");
            } else {
                // Generic update for other status like is_active
                const formData = new FormData();
                formData.append(field, newValue);
                await updateProductApi(id, formData);
                toast.success("Status Updated");
            }

            // Optimistic UI Update
            setProducts(products.map(p => p.id === id ? { ...p, [field]: newValue } : p));
            
        } catch (error) { 
            console.error(error);
            toast.error("Update Failed"); 
        }
    };

    // --- SELLER DETAILS ---
// --- SELLER DETAILS (Updated Logic) ---
    const handleViewSeller = async (product) => {
        const userId = product.user_id || product.seller_id;
        
        // CASE 1: New Data (User ID exists)
        if (userId && userId !== 0) {
            setViewSeller({ loading: true }); 
            setSellerLoading(true);

            try {
                const res = await getUserByIdApi(userId);
                if (res.data.success) {
                    const user = res.data.user;
                    setViewSeller({
                        name: user.name,
                        id: user.registration_id || user.id, // Fixed: match your DB column
                        email: user.email,
                        mobile: user.phno || user.phone || 'N/A',
                        company: user.company_name || 'N/A',
                        address: `${user.city || ''}, ${user.state || ''}, ${user.country || ''}`.replace(/^, /, '').replace(/, $/, '') || 'N/A',
                        loading: false,
                        isOldData: false
                    });
                } else {
                    throw new Error("User not found");
                }
            } catch (error) {
                console.error("Seller fetch error:", error);
                // API Fail hone par purana data dikhao
                showLegacySellerData(product);
            } finally {
                setSellerLoading(false);
            }
        } 
        // CASE 2: Old Data (User ID is 0 or Null)
        else {
            showLegacySellerData(product);
        }
    };

    // Helper to show data directly from Product Table (Old Data)
    const showLegacySellerData = (product) => {
        setViewSeller({
            name: product.seller_name || product.pname || 'Legacy User', // Old tables might not have owner name, maybe company name
            id: 'OLD-DATA',
            email: product.email || 'Available in Description', // Check if your product table has email column
            mobile: product.mobile || product.phno || 'N/A',
            company: product.company_name || 'N/A',
            address: `${product.city || ''}, ${product.state || ''}` || 'N/A',
            loading: false,
            isOldData: true // UI me dikhane ke liye ki ye verified user nahi h
        });
        toast('Showing legacy product details', { icon: 'ℹ️' });
    };

    // --- EDIT HANDLERS ---
    const handleEditClick = async (product) => {
        setEditingProduct({
            id: product.id,
            name: product.pname || product.name, 
            price: product.price,
            company_name: product.company_name,
            selectedCountry: '', 
            selectedState: '', 
            selectedCity: '',
            cityText: product.city
        });
        setStates([]);
        setCities([]);
    };

    const handleCountryChange = async (e) => {
        const countryId = e.target.value;
        setEditingProduct(prev => ({ ...prev, selectedCountry: countryId, selectedState: '', selectedCity: '' }));
        if (countryId) {
            try {
                const res = await getStates(countryId);
                if (res.data.success) setStates(res.data.states);
            } catch (error) { console.error("Failed to load states"); }
        }
    };

    const handleStateChange = async (e) => {
        const stateId = e.target.value;
        setEditingProduct(prev => ({ ...prev, selectedState: stateId, selectedCity: '' }));
        if (stateId) {
            try {
                const res = await getCities(stateId);
                if (res.data.success) setCities(res.data.cities);
            } catch (error) { console.error("Failed to load cities"); }
        }
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('name', editingProduct.name);
            formData.append('price', editingProduct.price);
            formData.append('company_name', editingProduct.company_name);
            
            if (editingProduct.selectedCity) {
                 const cityObj = cities.find(c => c.id == editingProduct.selectedCity);
                 if(cityObj) formData.append('city', cityObj.name); 
            } else {
                 formData.append('city', editingProduct.cityText);
            }

            await updateProductApi(editingProduct.id, formData);
            toast.success("Product Updated Successfully");
            setEditingProduct(null); 
            fetchProducts(); 
        } catch (error) {
            toast.error("Failed to update product");
        }
    };

    const handleJumpToPage = (e) => {
        if(e.key === 'Enter') {
            let p = parseInt(inputPage);
            if(p > 0 && p <= totalPages) setPage(p);
        }
    };

    return (
        <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in zoom-in-95 duration-300">
            
            {/* HEADER */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-6 gap-4 bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <ShoppingBag className="text-[#2F3293]"/> Product Manager
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Manage global inventory, verify products, and set top deals.</p>
                </div>
                
                <div className="flex flex-wrap gap-3 w-full xl:w-auto items-center">
                    
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18}/>
                        <input 
                            type="text" placeholder="Search Name, Company, ID..." 
                            className="w-full pl-10 pr-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-[#2F3293]/20 focus:border-[#2F3293] text-sm"
                            value={search} onChange={(e)=>setSearch(e.target.value)} 
                            onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                        />
                    </div>

                    {/* Status Filter */}
                    <div className="flex items-center gap-2 border p-2 rounded-xl bg-gray-50">
                        <Filter size={16} className="text-gray-500"/>
                        <select className="bg-transparent text-sm outline-none text-gray-700 cursor-pointer" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Hidden</option>
                        </select>
                    </div>

                    {/* Limit Filter (Dynamic Pagination) */}
                    <div className="flex items-center gap-2 border p-2 rounded-xl bg-gray-50">
                        <List size={16} className="text-gray-500"/>
                        <select className="bg-transparent text-sm outline-none font-bold text-gray-700 cursor-pointer" value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}>
                            <option value={15}>15 / page</option>
                            <option value={20}>20 / page</option>
                            <option value={30}>30 / page</option>
                            <option value={50}>50 / page</option>
                            <option value={100}>100 / page</option>
                        </select>
                    </div>

                    {/* Sort Order */}
                    <button 
                        onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                        className="flex items-center gap-2 px-3 py-2 border rounded-xl bg-gray-50 hover:bg-gray-100 text-sm font-bold text-gray-600 transition-colors"
                        title={sortOrder === 'desc' ? "Newest First" : "Oldest First"}
                    >
                        <ArrowUpDown size={16}/> {sortOrder === 'desc' ? 'Newest' : 'Oldest'}
                    </button>

                    <button onClick={handleSearchSubmit} className="p-2 border rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all"><RefreshCcw size={20}/></button>
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-4 text-center w-16">#</th>
                                <th className="px-6 py-4">Product Info</th>
                                <th className="px-6 py-4">Seller Info</th>
                                <th className="px-6 py-4 text-center">Top Deal</th>
                                <th className="px-6 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {loading ? <tr><td colSpan="6" className="text-center py-20 text-gray-400 font-medium">Loading Products...</td></tr> : 
                             products.length === 0 ? <tr><td colSpan="6" className="text-center py-20 text-gray-400 font-medium">No products found.</td></tr> :
                             products.map((item, index) => (
                                <tr key={item.id} className="hover:bg-blue-50/10 transition-colors group">
                                    
                                    <td className="px-4 py-4 text-center font-bold text-gray-400">
                                        {(page - 1) * limit + index + 1}
                                    </td>
                                    
                                    <td className="px-6 py-4">
                                        <div className="flex items-start gap-3">
                                            <div className="w-14 h-14 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden shrink-0 relative">
                                                {item.image ? <img src={getFullUrl(item.image)} className="w-full h-full object-cover"/> : <ShoppingBag className="absolute inset-0 m-auto text-gray-300"/>}
                                            </div>
                                            <div>
                                                <div className="font-bold text-gray-800 line-clamp-1 max-w-[220px]" title={item.pname || item.name}>{item.pname || item.name}</div>
                                                <div className="text-xs text-[#2F3293] font-bold mt-0.5">{item.price > 0 ? `₹${Number(item.price).toLocaleString()}` : 'Ask Price'}</div>
                                                <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-1"><MapPin size={10}/> {item.city || 'India'}</div>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="text-xs">
                                            <div className="font-semibold text-gray-700">{item.company_name || item.seller_name || 'N/A'}</div>
                                            <div className="text-[10px] text-gray-400">User ID: <span className="font-mono bg-gray-100 px-1 rounded">{item.user_id || item.seller_id}</span></div>
                                            <button 
                                                onClick={() => handleViewSeller(item)}
                                                className="text-[10px] font-bold text-blue-600 hover:underline mt-1 flex items-center gap-1"
                                            >
                                                <User size={10}/> View Profile
                                            </button>
                                        </div>
                                    </td>

                                    {/* 🔥 TOP DEAL TOGGLE */}
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex flex-col items-center gap-1">
                                            <button 
                                                onClick={() => handleToggleStatus(item.id, 'is_top_deal', item.is_top_deal)}
                                                className={`p-2 rounded-full transition-all duration-300 ${item.is_top_deal ? 'bg-yellow-50 text-yellow-500 shadow-sm border border-yellow-200' : 'bg-gray-50 text-gray-300 hover:bg-gray-100'}`}
                                                title={item.is_top_deal ? "Remove from Top Deals" : "Add to Top Deals"}
                                            >
                                                <Star size={18} fill={item.is_top_deal ? "currentColor" : "none"} className={item.is_top_deal ? "animate-pulse" : ""} />
                                            </button>
                                            <span className="text-[10px] font-bold text-gray-400">{item.is_top_deal ? 'Featured' : 'Standard'}</span>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-center">
                                        <div className="flex flex-col gap-2 items-center">
                                            <label className="inline-flex items-center cursor-pointer">
                                                <input type="checkbox" className="sr-only peer" checked={!!item.is_active} onChange={() => handleToggleStatus(item.id, 'is_active', item.is_active)}/>
                                                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-green-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                                            </label>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${item.is_active ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-200'}`}>
                                                {item.is_active ? 'Live' : 'Hidden'}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <a 
                                                href={`/product-details/${item.sub_category_slug || 'general'}/${item.slug || item.id}`} 
                                                target="_blank" 
                                                rel="noreferrer" 
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="View on Website"
                                            >
                                                <Eye size={18}/>
                                            </a>
                                            <button onClick={() => handleEditClick(item)} className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors" title="Edit Product">
                                                <Edit size={18}/>
                                            </button>
                                            <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete Product">
                                                <Trash2 size={18}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                <div className="p-4 border-t bg-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <span className="text-sm text-gray-500 font-medium">Showing {(page - 1) * limit + 1} - {Math.min(page * limit, totalProducts)} of {totalProducts} Products</span>
                    <div className="flex gap-2 items-center">
                        <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="p-2 border rounded-lg bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"><ChevronLeft size={18}/></button>
                        
                        <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-lg border">
                            <span className="text-xs font-bold uppercase text-gray-400">Page</span>
                            <input type="number" className="w-10 text-center p-1 font-bold text-sm outline-none" value={inputPage} onChange={(e)=>setInputPage(e.target.value)} onKeyDown={handleJumpToPage}/>
                            <span className="text-xs font-bold text-gray-400">of {totalPages}</span>
                        </div>

                        <button disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)} className="p-2 border rounded-lg bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"><ChevronRight size={18}/></button>
                    </div>
                </div>
            </div>

            {/* --- SELLER DETAILS MODAL --- */}
            {viewSeller && (
                <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 relative border border-gray-200">
                        <button onClick={() => setViewSeller(null)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors bg-gray-100 rounded-full p-1">
                            <XCircle size={20} />
                        </button>
                        
                        <div className="text-center mb-6">
                            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3 border-4 border-white shadow-md">
                                <User size={36} className="text-blue-600" />
                            </div>
                            <h2 className="text-xl font-black text-gray-800">
                                {viewSeller.loading ? "Loading..." : viewSeller.name}
                            </h2>
                            <p className="text-xs text-blue-500 uppercase font-bold tracking-widest bg-blue-50 py-1 px-3 rounded-full inline-block mt-1">Seller Profile</p>
                        </div>

                        {viewSeller.loading ? (
                            <div className="flex justify-center py-10">
                                <Loader2 className="animate-spin text-blue-600" size={32} />
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <InfoItem icon={Mail} label="Email" value={viewSeller.email} />
                                <InfoItem icon={Phone} label="Mobile" value={viewSeller.mobile} />
                                <InfoItem icon={Building2} label="Company" value={viewSeller.company} />
                                <InfoItem icon={MapPin} label="Address" value={viewSeller.address} />
                            </div>
                        )}

                        <div className="mt-6 text-center pt-4 border-t border-gray-100">
                            <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded">ID: {viewSeller.id}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* --- EDIT MODAL --- */}
            {editingProduct && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto relative">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Edit size={20} className="text-[#2F3293]"/> Edit Product</h2>
                            <button onClick={()=>setEditingProduct(null)}><XCircle className="text-gray-400 hover:text-red-500 transition-colors" size={24}/></button>
                        </div>
                        <form onSubmit={handleSaveEdit} className="space-y-5">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Product Name</label>
                                <input type="text" className="w-full border p-3 rounded-xl mt-1 focus:ring-2 focus:ring-blue-100 outline-none font-medium" value={editingProduct.name} onChange={(e)=>setEditingProduct({...editingProduct, name: e.target.value})} required/>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Price</label>
                                    <input type="number" className="w-full border p-3 rounded-xl mt-1 focus:ring-2 focus:ring-blue-100 outline-none font-medium" value={editingProduct.price} onChange={(e)=>setEditingProduct({...editingProduct, price: e.target.value})}/>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Company Name</label>
                                    <input type="text" className="w-full border p-3 rounded-xl mt-1 focus:ring-2 focus:ring-blue-100 outline-none font-medium" value={editingProduct.company_name} onChange={(e)=>setEditingProduct({...editingProduct, company_name: e.target.value})}/>
                                </div>
                            </div>

                            {/* LOCATION SECTION */}
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                                <label className="text-xs font-bold text-[#2F3293] block mb-1 uppercase tracking-wider flex items-center gap-1"><MapPin size={12}/> Update Location</label>
                                
                                <div className="grid grid-cols-3 gap-3">
                                    <select 
                                        className="w-full border p-2 rounded-lg text-xs bg-white outline-none cursor-pointer hover:border-gray-400 transition-colors"
                                        value={editingProduct.selectedCountry}
                                        onChange={handleCountryChange}
                                    >
                                        <option value="">Country</option>
                                        {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                    
                                    <select 
                                        className="w-full border p-2 rounded-lg text-xs bg-white outline-none cursor-pointer hover:border-gray-400 transition-colors disabled:opacity-50"
                                        value={editingProduct.selectedState}
                                        onChange={handleStateChange}
                                        disabled={!editingProduct.selectedCountry}
                                    >
                                        <option value="">State</option>
                                        {states.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>

                                    <select 
                                        className="w-full border p-2 rounded-lg text-xs bg-white outline-none cursor-pointer hover:border-gray-400 transition-colors disabled:opacity-50"
                                        value={editingProduct.selectedCity}
                                        onChange={(e) => setEditingProduct({...editingProduct, selectedCity: e.target.value})}
                                        disabled={!editingProduct.selectedState}
                                    >
                                        <option value="">City</option>
                                        {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div className="text-[10px] text-gray-400 font-medium">Current: {editingProduct.cityText || 'None'}</div>
                            </div>

                            <button type="submit" className="w-full bg-[#2F3293] text-white py-3.5 rounded-xl font-bold hover:bg-[#222479] flex items-center justify-center gap-2 mt-4 shadow-lg transition-transform active:scale-95">
                                <Save size={18}/> Save Changes
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// Helper Component for Seller Info
const InfoItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
        <Icon className="text-gray-400" size={18} />
        <div className="overflow-hidden">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{label}</p>
            <p className="text-sm font-bold text-gray-700 truncate">{value}</p>
        </div>
    </div>
);

export default ProductManager;