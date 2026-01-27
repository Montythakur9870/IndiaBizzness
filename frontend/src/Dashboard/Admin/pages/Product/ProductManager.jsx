import React, { useState, useEffect } from 'react';
import { 
    Search, RefreshCcw, Trash2, Edit, ChevronLeft, ChevronRight, 
    Eye, ShoppingBag, MapPin, XCircle, Save
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
    getAllProductsAdminApi, // Make sure to use the Admin API for the manager
    deleteProductAdminApi, 
    updateProductApi, 
    SERVER_URL,
    getCountries, // ✅ Fixed Name
    getStates,    // ✅ Fixed Name
    getCities     // ✅ Fixed Name
} from '../../../../service/api';

const ProductManager = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Filters & Pagination
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [inputPage, setInputPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState('all');

    // Location Data for Edit Modal
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);

    // Edit Modal State
    const [editingProduct, setEditingProduct] = useState(null);

    const limit = 20;

    // Helper: Image URL
    const getFullUrl = (dbPath) => {
        if (!dbPath) return null;
        const cleanPath = dbPath.replace(/\\/g, '/');
        return cleanPath.startsWith('http') ? cleanPath : `${SERVER_URL}/${cleanPath}`;
    };

    // --- FETCH DATA ---
    const fetchProducts = async () => {
        setLoading(true);
        try {
            // Using Admin API to see all products
            const res = await getAllProductsAdminApi(page, search, filterStatus);
            if (res.data.success) {
                setProducts(res.data.products);
                setTotalPages(res.data.pagination.totalPages);
                setInputPage(page);
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to load products");
        } finally {
            setLoading(false);
        }
    };

    // Load Countries for Dropdown
    const loadCountries = async () => {
        try {
            // ✅ UPDATED CALL
            const res = await getCountries();
            if (res.data.success) setCountries(res.data.countries);
        } catch (error) { console.error("Failed to load countries"); }
    };

    useEffect(() => { 
        fetchProducts(); 
        loadCountries(); // Load countries once
    }, [page, filterStatus]);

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
            const formData = new FormData();
            formData.append(field, newValue);
            await updateProductApi(id, formData);
            setProducts(products.map(p => p.id === id ? { ...p, [field]: newValue } : p));
            toast.success("Updated!");
        } catch (error) { toast.error("Update Failed"); }
    };

    // --- EDIT HANDLERS ---
    const handleEditClick = async (product) => {
        // Prepare Edit State
        setEditingProduct({
            id: product.id,
            name: product.name,
            price: product.price,
            company_name: product.company_name,
            
            // Location Ids (Initially null, user has to select to update)
            selectedCountry: '', 
            selectedState: '', 
            selectedCity: '',
            
            // Old Text Values (Just for display if needed)
            cityText: product.city
        });

        // Reset location arrays
        setStates([]);
        setCities([]);
    };

    // Handle Location Dropdowns in Edit Modal
    const handleCountryChange = async (e) => {
        const countryId = e.target.value;
        setEditingProduct(prev => ({ ...prev, selectedCountry: countryId, selectedState: '', selectedCity: '' }));
        
        // Load States
        if (countryId) {
            try {
                // ✅ UPDATED CALL
                const res = await getStates(countryId);
                if (res.data.success) setStates(res.data.states);
            } catch (error) { console.error("Failed to load states"); }
        }
    };

    const handleStateChange = async (e) => {
        const stateId = e.target.value;
        setEditingProduct(prev => ({ ...prev, selectedState: stateId, selectedCity: '' }));
        
        // Load Cities
        if (stateId) {
            try {
                // ✅ UPDATED CALL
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
            
            // Logic: Agar Dropdown se City select kiya hai, to wo bhejo.
            // Nahi to purana text value hi rehne do.
            if (editingProduct.selectedCity) {
                 // Find City Name from ID for display/storage if backend expects name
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

    // --- JUMP TO PAGE ---
    const handleJumpToPage = (e) => {
        if(e.key === 'Enter') {
            let p = parseInt(inputPage);
            if(p > 0 && p <= totalPages) setPage(p);
        }
    };

    return (
        <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in zoom-in-95 duration-300">
            
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 bg-white p-4 rounded-2xl shadow-sm border">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <ShoppingBag className="text-slate-700"/> Product Manager
                    </h1>
                    <p className="text-sm text-gray-500">Manage listings & verify content.</p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-3 text-gray-400" size={18}/>
                        <input 
                            type="text" placeholder="Search..." 
                            className="w-full pl-10 pr-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                            value={search} onChange={(e)=>setSearch(e.target.value)} 
                            onKeyDown={(e) => e.key === 'Enter' && (setPage(1) || fetchProducts())}
                        />
                    </div>
                    <select className="border p-2 rounded-xl text-sm" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                        <option value="all">All</option>
                        <option value="active">Active</option>
                        <option value="inactive">Hidden</option>
                    </select>
                    <button onClick={fetchProducts} className="p-2 border rounded-xl hover:bg-gray-100"><RefreshCcw size={20}/></button>
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b">
                            <tr>
                                <th className="px-4 py-4 text-center w-16">#</th>
                                <th className="px-6 py-4">Product</th>
                                <th className="px-6 py-4">Seller (User)</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {loading ? <tr><td colSpan="5" className="text-center py-20 text-gray-400">Loading...</td></tr> : 
                             products.map((item, index) => (
                                <tr key={item.id} className="hover:bg-blue-50/20">
                                    <td className="px-4 py-4 text-center font-bold text-gray-400">{(page - 1) * limit + index + 1}</td>
                                    
                                    <td className="px-6 py-4">
                                        <div className="flex items-start gap-3">
                                            <div className="w-12 h-12 rounded bg-gray-100 border overflow-hidden shrink-0">
                                                {item.image ? <img src={getFullUrl(item.image)} className="w-full h-full object-cover"/> : <ShoppingBag className="m-auto text-gray-300"/>}
                                            </div>
                                            <div>
                                                <div className="font-bold text-gray-800 line-clamp-1">{item.name}</div>
                                                <div className="text-xs text-blue-600 font-bold">{item.price > 0 ? `₹${item.price}` : 'Ask Price'}</div>
                                                <div className="text-[10px] text-gray-400 flex items-center gap-1"><MapPin size={10}/> {item.city || 'India'}</div>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                                                {item.seller_name ? item.seller_name[0] : 'U'}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-gray-700 text-xs">{item.seller_name || 'Unknown'}</div>
                                                <div className="text-[10px] text-gray-400">ID: {item.seller_id || item.user_id || 'NA'}</div>
                                                <div className="text-[10px] text-gray-500 font-medium">{item.company_name}</div>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-2 items-start">
                                            <label className="inline-flex items-center cursor-pointer">
                                                <input type="checkbox" className="sr-only peer" checked={!!item.is_active} onChange={() => handleToggleStatus(item.id, 'is_active', item.is_active)}/>
                                                <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-green-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all"></div>
                                                <span className="ml-2 text-xs font-bold text-gray-600">{item.is_active ? 'Live' : 'Hidden'}</span>
                                            </label>
                                            <button onClick={() => handleToggleStatus(item.id, 'is_verified', item.is_verified)} className={`text-[10px] font-bold px-2 py-0.5 rounded border ${item.is_verified ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-gray-50 text-gray-400'}`}>
                                                {item.is_verified ? 'VERIFIED' : 'UNVERIFIED'}
                                            </button>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <a href={`/product/${item.slug || item.id}`} target="_blank" rel="noreferrer" className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                                                <Eye size={18}/>
                                            </a>
                                            <button onClick={() => handleEditClick(item)} className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg">
                                                <Edit size={18}/>
                                            </button>
                                            <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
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
                <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
                    <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                    <div className="flex gap-2 items-center">
                        <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="p-2 border rounded bg-white hover:bg-gray-100 disabled:opacity-50"><ChevronLeft size={16}/></button>
                        <span className="text-xs font-bold uppercase text-gray-400">Go to</span>
                        <input type="number" className="w-12 text-center p-1 border rounded text-sm" value={inputPage} onChange={(e)=>setInputPage(e.target.value)} onKeyDown={handleJumpToPage}/>
                        <button disabled={page===totalPages} onClick={()=>setPage(p=>p+1)} className="p-2 border rounded bg-white hover:bg-gray-100 disabled:opacity-50"><ChevronRight size={16}/></button>
                    </div>
                </div>
            </div>

            {/* --- EDIT MODAL (UPDATED WITH LOCATION) --- */}
            {editingProduct && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4 border-b pb-2">
                            <h2 className="text-xl font-bold text-gray-800">Edit Product</h2>
                            <button onClick={()=>setEditingProduct(null)}><XCircle className="text-gray-400 hover:text-red-500"/></button>
                        </div>
                        <form onSubmit={handleSaveEdit} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500">Product Name</label>
                                <input type="text" className="w-full border p-2 rounded-lg mt-1" value={editingProduct.name} onChange={(e)=>setEditingProduct({...editingProduct, name: e.target.value})} required/>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500">Price</label>
                                    <input type="number" className="w-full border p-2 rounded-lg mt-1" value={editingProduct.price} onChange={(e)=>setEditingProduct({...editingProduct, price: e.target.value})}/>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500">Company Name</label>
                                    <input type="text" className="w-full border p-2 rounded-lg mt-1" value={editingProduct.company_name} onChange={(e)=>setEditingProduct({...editingProduct, company_name: e.target.value})}/>
                                </div>
                            </div>

                            {/* LOCATION SECTION */}
                            <div className="bg-gray-50 p-3 rounded-xl border space-y-3">
                                <label className="text-xs font-bold text-blue-600 block mb-1">Update Location</label>
                                
                                <div className="grid grid-cols-3 gap-2">
                                    {/* Country */}
                                    <div>
                                        <select 
                                            className="w-full border p-2 rounded-lg text-xs"
                                            value={editingProduct.selectedCountry}
                                            onChange={handleCountryChange}
                                        >
                                            <option value="">Country</option>
                                            {countries.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option> 
                                            ))}
                                        </select>
                                    </div>
                                    
                                    {/* State */}
                                    <div>
                                        <select 
                                            className="w-full border p-2 rounded-lg text-xs"
                                            value={editingProduct.selectedState}
                                            onChange={handleStateChange}
                                            disabled={!editingProduct.selectedCountry}
                                        >
                                            <option value="">State</option>
                                            {states.map(s => (
                                                <option key={s.id} value={s.id}>{s.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* City */}
                                    <div>
                                        <select 
                                            className="w-full border p-2 rounded-lg text-xs"
                                            value={editingProduct.selectedCity}
                                            onChange={(e) => setEditingProduct({...editingProduct, selectedCity: e.target.value})}
                                            disabled={!editingProduct.selectedState}
                                        >
                                            <option value="">City</option>
                                            {cities.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="text-[10px] text-gray-400">Current City: {editingProduct.cityText || 'None'}</div>
                            </div>

                            <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 flex items-center justify-center gap-2 mt-2">
                                <Save size={18}/> Save Changes
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductManager;