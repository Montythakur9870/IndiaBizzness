import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Plus, Edit, Trash2, Eye, Package, Search, XCircle, ExternalLink, ShieldCheck, 
    Loader2, ChevronLeft, ChevronRight 
} from 'lucide-react';
import { getMyProductsApi, deleteProductApi, SERVER_URL } from '../../../../service/api'; 
import { toast } from 'react-hot-toast';

const AdminMyProducts = () => {
  const navigate = useNavigate();
  
  // Data States
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination & Search States
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // 🔥 FIX: Improved Image URL Helper
  const getImageUrl = (path) => {
      if (!path) return "https://via.placeholder.com/100?text=No+Image";
      
      // If already a full URL (e.g. Cloudinary/Firebase), return as is
      if (path.startsWith('http')) return path;

      // Fix Windows paths
      let cleanPath = path.replace(/\\/g, '/');

      // Ensure path doesn't start with slash
      if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);

      // If path DOES NOT start with 'uploads/', add it
      if (!cleanPath.startsWith('uploads/')) {
          return `${SERVER_URL}/uploads/${cleanPath}`;
      }

      // If it already has 'uploads/', just append to Server URL
      return `${SERVER_URL}/${cleanPath}`;
  };

  // --- Optimized Fetch Data ---
  const fetchData = async (page, search) => {
    setLoading(true);
    try {
        const res = await getMyProductsApi(page, 10, search);
        
        if(res.data.success) {
            setProducts(res.data.products);
            setTotalPages(res.data.pagination?.totalPages || 1);
            setTotalRecords(res.data.pagination?.totalItems || 0);
        } else {
            setProducts([]);
        }
    } catch (error) {
        console.error("Error:", error);
    } finally {
        setLoading(false);
    }
  };

  // Initial Load
  useEffect(() => {
    fetchData(currentPage, searchTerm);
  }, [currentPage]);

  // --- Search Handler with Debounce ---
  useEffect(() => {
      const delayDebounceFn = setTimeout(() => {
          setCurrentPage(1); 
          fetchData(1, searchTerm);
      }, 800);

      return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  // --- Delete Handler ---
  const handleDelete = async (id) => {
      if(!window.confirm("Are you sure? This action cannot be undone.")) return;
      try {
          await deleteProductApi(id);
          toast.success("Product Deleted Successfully");
          fetchData(currentPage, searchTerm);
      } catch (error) {
          toast.error("Failed to delete product");
      }
  };

  const handleEdit = (id) => navigate(`/admin/edit-product/${id}`);
  const handleView = (slugOrId) => window.open(`/product/${slugOrId}`, '_blank');

  return (
    <div className="p-6 max-w-7xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="text-[#2F3293]" size={24} />
                <h1 className="text-2xl font-bold text-slate-800">Admin Product Listings</h1>
            </div>
            <p className="text-sm text-gray-500">
                Total Products: <span className="font-bold text-slate-800">{totalRecords}</span>
            </p>
        </div>

        <div className="w-full md:w-auto">
            <button 
                onClick={() => navigate('/admin/add-product')}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#2F3293] text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-[#1a1c5e] transition-all text-sm whitespace-nowrap"
            >
                <Plus size={18} /> Add New Product
            </button>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="mb-6 relative max-w-md">
          <input 
            type="text" 
            placeholder="Search products by name, category..." 
            className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#2F3293]/20 focus:border-[#2F3293] transition-all bg-white shadow-sm"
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

      {/* TABLE CONTENT */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col min-h-[400px]">
        {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
                <Loader2 className="animate-spin text-[#2F3293]" size={40} />
                <p className="text-sm font-medium text-gray-500">Loading products...</p>
            </div>
        ) : products.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10">
                <div className="bg-blue-50 p-4 rounded-full mb-4"><Package size={40} className="text-[#2F3293]"/></div>
                <h3 className="text-lg font-bold text-gray-800">No Products Found</h3>
                <p className="text-gray-500 text-sm mt-1">
                    {searchTerm ? `No results for "${searchTerm}"` : 'Start by adding your first product.'}
                </p>
            </div>
        ) : (
            <>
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
                            {products.map((prod) => (
                                <tr key={prod.id} className="hover:bg-blue-50/30 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 rounded-lg border bg-white overflow-hidden shrink-0 flex items-center justify-center relative">
                                                {/* 🔥 Using Fixed getImageUrl */}
                                                <img 
                                                    src={getImageUrl(prod.images?.[0] || prod.image)} 
                                                    className="w-full h-full object-cover"
                                                    alt={prod.name}
                                                    loading="lazy"
                                                    onError={(e) => {e.target.src='https://via.placeholder.com/100?text=No+Img'}}
                                                />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-800 line-clamp-1 text-base">{prod.name}</p>
                                                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                                                    <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded text-[10px]">Admin</span>
                                                    {prod.category_name}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-gray-700">
                                        {prod.price > 0 ? `₹${Number(prod.price).toLocaleString()}` : <span className="text-blue-600 text-xs">Ask Price</span>}
                                        <span className="text-gray-400 text-xs font-normal ml-1">/ {prod.price_unit || 'Unit'}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
                                            prod.stock_status === 'In Stock' ? 'bg-green-50 text-green-700 border-green-200' : 
                                            'bg-red-50 text-red-700 border-red-200'
                                        }`}>
                                            {prod.stock_status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 font-medium">
                                        <div className="flex items-center gap-1.5"><Eye size={16} className="text-blue-400"/> {prod.views || 0}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button onClick={() => handleView(prod.slug || prod.id)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><ExternalLink size={18}/></button>
                                            <button onClick={() => handleEdit(prod.id)} className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg"><Edit size={18}/></button>
                                            <button onClick={() => handleDelete(prod.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                {totalPages > 1 && (
                    <div className="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                        <span className="text-xs text-gray-500 font-bold">
                            Page {currentPage} of {totalPages}
                        </span>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="p-2 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50"
                            >
                                <ChevronLeft size={16}/>
                            </button>
                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="p-2 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50"
                            >
                                <ChevronRight size={16}/>
                            </button>
                        </div>
                    </div>
                )}
            </>
        )}
      </div>
    </div>
  );
};

export default AdminMyProducts;