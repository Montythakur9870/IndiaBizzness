import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Plus, Crown, Edit, Trash2, Eye, Package, Search, XCircle, ExternalLink 
} from 'lucide-react';
import { getMyProductsApi, deleteProductApi, SERVER_URL } from '../../../../service/api'; 
import { useAuth } from '../../../../context/AuthContext';
import { toast } from 'react-hot-toast';

const ProductList = () => {
  const { user } = useAuth(); 
  const navigate = useNavigate();
  
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Stats State
  const [stats, setStats] = useState({ used: 0, limit: 0, planName: 'Free' });

  // Helper: Get Full Image URL
  const getImageUrl = (path) => {
      if (!path) return "https://via.placeholder.com/100?text=No+Image";
      return path.startsWith('http') ? path : `${SERVER_URL}/uploads/${path.replace(/\\/g, '/')}`;
  };

  // --- Fetch Data ---
  const fetchData = async () => {
    setLoading(true);
    try {
        const res = await getMyProductsApi();
        if(res.data.success) {
            const allProducts = res.data.products;
            setProducts(allProducts);
            setFilteredProducts(allProducts); // Initially show all
            
            // Stats Calculation
            const limit = user?.plan_details?.product_limit || 5; 
            const used = allProducts.length;
            
            setStats({
                used: used,
                limit: limit,
                planName: user?.plan_name || 'Free'
            });
        }
    } catch (error) {
        console.error("Error:", error);
        toast.error("Failed to load products");
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Search Logic ---
  useEffect(() => {
      if(searchTerm.trim() === '') {
          setFilteredProducts(products);
      } else {
          const lowerTerm = searchTerm.toLowerCase();
          const filtered = products.filter(prod => 
              prod.name.toLowerCase().includes(lowerTerm) || 
              prod.category_name?.toLowerCase().includes(lowerTerm) ||
              prod.subcategory_name?.toLowerCase().includes(lowerTerm)
          );
          setFilteredProducts(filtered);
      }
  }, [searchTerm, products]);

  // --- Handlers ---
  const handleDelete = async (id) => {
      if(!window.confirm("Are you sure? This action cannot be undone.")) return;
      try {
          await deleteProductApi(id);
          toast.success("Product Deleted Successfully");
          fetchData(); // Refresh list
      } catch (error) {
          toast.error("Failed to delete product");
      }
  };

  const handleEdit = (id) => {
      navigate(`/dashboard/edit-product/${id}`);
  };

  const handleView = (slugOrId) => {
      // Open in new tab
      window.open(`/product/${slugOrId}`, '_blank');
  };

  // --- Limit Check ---
  const isLimitReached = stats.used >= stats.limit;
  const usagePercentage = Math.min((stats.used / stats.limit) * 100, 100);

  return (
    <div className="p-6 max-w-7xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      
      {/* --- HEADER SECTION --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-800">My Product Listings</h1>
            <p className="text-sm text-gray-500">Manage your catalog, edit details, and track views.</p>
        </div>

        {/* Plan Stats & Add Button */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto">
            <div className="flex-1 w-full sm:w-48">
                <div className="flex justify-between text-xs font-bold uppercase text-gray-500 mb-1">
                    <span>{stats.planName} Plan</span>
                    <span>{stats.used} / {stats.limit}</span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                        className={`h-full rounded-full transition-all duration-500 ${isLimitReached ? 'bg-red-500' : 'bg-[#2F3293]'}`} 
                        style={{ width: `${usagePercentage}%` }}
                    ></div>
                </div>
                {isLimitReached && <p className="text-[10px] text-red-500 mt-1 font-bold">Limit Reached!</p>}
            </div>

            {isLimitReached ? (
                <button 
                    onClick={() => navigate('/membership')}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2.5 rounded-lg font-bold shadow-lg hover:shadow-orange-200 transition-all text-sm whitespace-nowrap"
                >
                    <Crown size={16} /> Upgrade Plan
                </button>
            ) : (
                <button 
                    onClick={() => navigate('/dashboard/add-product')}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#2F3293] text-white px-4 py-2.5 rounded-lg font-bold shadow-lg hover:bg-[#1a1c5e] transition-all text-sm whitespace-nowrap"
                >
                    <Plus size={18} /> Add New Product
                </button>
            )}
        </div>
      </div>

      {/* --- SEARCH BAR --- */}
      <div className="mb-6 relative max-w-md">
          <input 
            type="text" 
            placeholder="Search by product name or category..." 
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#2F3293]/20 focus:border-[#2F3293] transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
          {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-3.5 text-gray-400 hover:text-red-500"
              >
                  <XCircle size={18} />
              </button>
          )}
      </div>

      {/* --- PRODUCTS TABLE --- */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        {loading ? (
            <div className="p-10 text-center text-gray-500 flex flex-col items-center gap-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2F3293]"></div>
                Loading products...
            </div>
        ) : filteredProducts.length === 0 ? (
            <div className="p-16 text-center flex flex-col items-center">
                <div className="bg-blue-50 p-4 rounded-full mb-4"><Package size={40} className="text-[#2F3293]"/></div>
                <h3 className="text-lg font-bold text-gray-800">
                    {searchTerm ? 'No products found' : 'No Products Listed Yet'}
                </h3>
                <p className="text-gray-500 text-sm mt-1 max-w-xs">
                    {searchTerm ? `No results for "${searchTerm}"` : 'Start listing your products to reach verified buyers across India.'}
                </p>
                {!isLimitReached && !searchTerm && (
                    <button onClick={() => navigate('/dashboard/add-product')} className="mt-6 text-[#2F3293] font-bold hover:underline">
                        + List your first product
                    </button>
                )}
            </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b">
                        <tr>
                            <th className="px-6 py-4">Product Details</th>
                            <th className="px-6 py-4">Price / Unit</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Views</th>
                            <th className="px-6 py-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {filteredProducts.map((prod) => (
                            <tr key={prod.id} className="hover:bg-blue-50/30 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-lg border bg-white overflow-hidden shrink-0 flex items-center justify-center">
                                            <img 
                                                src={getImageUrl(prod.images?.[0] || prod.image)} 
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                alt={prod.name}
                                                onError={(e) => {e.target.src='https://via.placeholder.com/100?text=No+Img'}}
                                            />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-800 line-clamp-1 text-base">{prod.name}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {prod.category_name} 
                                                {prod.subcategory_name && <span className="mx-1">•</span>}
                                                {prod.subcategory_name}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                
                                <td className="px-6 py-4 font-bold text-gray-700">
                                    {prod.price > 0 ? `₹${Number(prod.price).toLocaleString()}` : <span className="text-blue-600 text-xs">Ask Price</span>}
                                    <span className="text-gray-400 text-xs font-normal ml-1">/ {prod.unit}</span>
                                </td>
                                
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
                                        prod.stock_status === 'In Stock' ? 'bg-green-50 text-green-700 border-green-200' : 
                                        prod.stock_status === 'Out of Stock' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-orange-50 text-orange-700 border-orange-200'
                                    }`}>
                                        {prod.stock_status}
                                    </span>
                                </td>
                                
                                <td className="px-6 py-4 text-gray-500 font-medium">
                                    <div className="flex items-center gap-1.5"><Eye size={16} className="text-blue-400"/> {prod.views || 0}</div>
                                </td>
                                
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-center gap-2">
                                        <button 
                                            onClick={() => handleView(prod.slug || prod.id)} 
                                            title="View Live Page"
                                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        >
                                            <ExternalLink size={18}/>
                                        </button>
                                        
                                        <button 
                                            onClick={() => handleEdit(prod.id)} 
                                            title="Edit Product"
                                            className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                                        >
                                            <Edit size={18}/>
                                        </button>
                                        
                                        <button 
                                            onClick={() => handleDelete(prod.id)} 
                                            title="Delete Product"
                                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={18}/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;