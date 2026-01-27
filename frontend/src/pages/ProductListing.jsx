import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Filter, Star, MapPin, Send, ShieldCheck, ShoppingBag, 
  ChevronLeft, ChevronRight, Search, X, Loader2 
} from 'lucide-react';
import { getAllProductsApi, getSubCategoryById, SERVER_URL } from '../service/api';

const ProductSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm animate-pulse">
    <div className="h-48 bg-gray-100 rounded-lg mb-4 w-full"></div>
    <div className="h-4 bg-gray-100 rounded w-3/4 mb-2"></div>
    <div className="h-4 bg-gray-100 rounded w-1/2 mb-4"></div>
    <div className="flex justify-between mt-4">
        <div className="h-8 bg-gray-100 rounded w-1/3"></div>
        <div className="h-8 bg-gray-100 rounded w-1/3"></div>
    </div>
  </div>
);

const ProductListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // --- URL PARAMS ---
  const subCategoryId = searchParams.get('subcategory'); 
  const categoryId = searchParams.get('category'); 
  const urlPage = parseInt(searchParams.get('page')) || 1;

  // --- STATE ---
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [headerTitle, setHeaderTitle] = useState('All Products');
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalProducts: 0 });
  const [filters, setFilters] = useState({ city: '', minPrice: '', maxPrice: '', isVerified: false });
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const getImageUrl = (path) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `${SERVER_URL}/${path.replace(/\\/g, '/')}`;
  };

  // --- FETCH DATA FUNCTION ---
  const fetchData = useCallback(async (pageNo) => {
    setLoading(true);
    // Smooth Scroll to Top
    window.scrollTo({ top: 0, behavior: 'smooth' }); 

    try {
        // A. Set Header Title & Sync Subcategory Info
        if (subCategoryId) {
            const subRes = await getSubCategoryById(subCategoryId);
            if (subRes.data.success && subRes.data.subCategory) {
                setHeaderTitle(subRes.data.subCategory.name);
            }
        } else if (categoryId) {
            setHeaderTitle('Category Products'); 
        } else {
            setHeaderTitle('All Products');
        }

        // B. Prepare Filters for API
        // URL params ko primary rakhein taki navigation trigger ho
        const apiFilters = {
            subcategory: subCategoryId || '',
            category: categoryId || '',
            city: filters.city || '',
            minPrice: filters.minPrice || '',
            maxPrice: filters.maxPrice || '',
            isVerified: filters.isVerified ? 1 : 0,
            limit: 24
        };
        
        // C. API Call
        const prodRes = await getAllProductsApi(pageNo, '', apiFilters);
        
        if (prodRes.data.success) {
            setProducts(prodRes.data.products || []);
            setPagination({
                currentPage: prodRes.data.pagination?.currentPage || 1,
                totalPages: prodRes.data.pagination?.totalPages || 1,
                totalProducts: prodRes.data.pagination?.totalProducts || 0
            });
        }
    } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
    } finally {
        setLoading(false);
    }
  }, [subCategoryId, categoryId, filters]); // Re-fetch when URL params or filters change

  // Initial Load & Param Sync
  useEffect(() => {
    fetchData(urlPage);
  }, [fetchData, urlPage]);

  // --- HANDLERS ---
  const handlePageChange = (newPage) => {
      if (newPage >= 1 && newPage <= pagination.totalPages) {
          setSearchParams(prev => {
              prev.set('page', newPage);
              return prev;
          });
      }
  };

  const applyFilters = () => {
      setSearchParams(prev => {
          prev.set('page', 1);
          return prev;
      });
      setShowMobileFilters(false);
  };

  const clearFilters = () => {
    setFilters({ city: '', minPrice: '', maxPrice: '', isVerified: false });
    setSearchParams({}); // URL clear karein
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] font-sans pb-20">
      
      {/* --- PAGE HEADER --- */}
      <div className="bg-white border-b sticky top-0 z-30 shadow-sm/50 backdrop-blur-md bg-white/90">
          <div className="max-w-[1600px] mx-auto px-4 py-4 flex justify-between items-center">
              <div>
                  <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 capitalize tracking-tight flex items-center gap-2">
                      {headerTitle}
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-bold hidden md:inline-block">
                          {pagination.totalProducts} Items
                      </span>
                  </h1>
              </div>
              
              <button 
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden flex items-center gap-2 bg-[#2F3293] text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-blue-900/20"
              >
                  <Filter size={16} /> Filters
              </button>
          </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 pt-6 flex gap-8">
        
        {/* --- LEFT SIDEBAR (FILTERS) --- */}
        <aside className={`
            fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl transform transition-transform duration-300 lg:translate-x-0 lg:static lg:shadow-none lg:bg-transparent lg:w-[280px] lg:shrink-0
            ${showMobileFilters ? 'translate-x-0' : '-translate-x-full'}
        `}>
            <div className="bg-white lg:rounded-2xl lg:border lg:border-gray-200 lg:shadow-sm h-full lg:h-auto overflow-y-auto lg:sticky lg:top-24 scrollbar-thin">
                <div className="p-4 border-b flex justify-between items-center lg:hidden bg-slate-50">
                    <h3 className="font-bold text-lg">Filters</h3>
                    <button onClick={() => setShowMobileFilters(false)} className="p-2 bg-white rounded-full shadow-sm"><X size={20}/></button>
                </div>

                <div className="p-5 space-y-6">
                    {/* Location */}
                    <div>
                        <h4 className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                            <MapPin size={14} /> Location
                        </h4>
                        <div className="relative group">
                            <input 
                                type="text" 
                                placeholder="Enter City..." 
                                value={filters.city}
                                onChange={(e) => setFilters({...filters, city: e.target.value})}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#2F3293]/20 focus:border-[#2F3293] outline-none transition-all"
                            />
                            <Search size={16} className="absolute left-3 top-3 text-gray-400"/>
                        </div>
                    </div>

                    <div className="border-t border-dashed border-gray-200"></div>

                    {/* Price Range */}
                    <div>
                        <h4 className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Price Range</h4>
                        <div className="flex items-center gap-2">
                            <input 
                                type="number" 
                                placeholder="Min" 
                                value={filters.minPrice}
                                onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
                                className="w-full py-2 px-3 bg-gray-50 border rounded-lg text-sm outline-none focus:border-[#2F3293]"
                            />
                            <span className="text-gray-300">-</span>
                            <input 
                                type="number" 
                                placeholder="Max" 
                                value={filters.maxPrice}
                                onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
                                className="w-full py-2 px-3 bg-gray-50 border rounded-lg text-sm outline-none focus:border-[#2F3293]"
                            />
                        </div>
                    </div>

                    <div className="border-t border-dashed border-gray-200"></div>

                    {/* Verified Suppliers */}
                    <div>
                        <label className="flex items-center gap-3 cursor-pointer group p-2 hover:bg-blue-50 rounded-lg transition-colors -ml-2">
                            <div className="relative">
                                <input 
                                    type="checkbox" 
                                    className="peer sr-only" 
                                    checked={filters.isVerified}
                                    onChange={(e) => setFilters({...filters, isVerified: e.target.checked})}
                                />
                                <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#2F3293]"></div>
                            </div>
                            <span className="text-sm font-semibold text-gray-700">Verified Suppliers</span>
                        </label>
                    </div>

                    <button 
                        onClick={applyFilters}
                        className="w-full bg-[#2F3293] hover:bg-[#23256e] text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-900/20 transition-all flex items-center justify-center gap-2"
                    >
                        Apply Filters
                    </button>
                    <button 
                        onClick={clearFilters}
                        className="w-full bg-white border border-gray-200 text-gray-600 py-2 rounded-xl text-sm font-medium hover:bg-gray-50"
                    >
                        Clear All
                    </button>
                </div>
            </div>
        </aside>

        {/* --- RIGHT SIDE (PRODUCT GRID) --- */}
        <div className="flex-1">
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {[...Array(8)].map((_, i) => <ProductSkeleton key={i} />)}
                </div>
            ) : products.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {products.map((item, index) => (
                            <div 
                                key={item.id}
                                onClick={() => navigate(`/product/${item.slug || item.id}`)}
                                style={{ animationDelay: `${index * 30}ms` }}
                                className="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden flex flex-col h-full animate-in fade-in slide-in-from-bottom-4"
                            >
                                <div className="h-52 bg-white relative overflow-hidden flex items-center justify-center p-4 border-b border-gray-50">
                                    {item.image ? (
                                        <img 
                                            src={getImageUrl(item.image)} 
                                            alt={item.name} 
                                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                                        />
                                    ) : (
                                        <ShoppingBag className="text-gray-300" size={48} />
                                    )}
                                    {item.is_verified === 1 && (
                                        <div className="absolute top-3 left-3 bg-white/95 text-[#2F3293] text-[10px] font-bold px-2 py-1 rounded shadow-sm flex items-center gap-1 border border-blue-100">
                                            <ShieldCheck size={12} className="fill-blue-50"/> Verified
                                        </div>
                                    )}
                                </div>

                                <div className="p-4 flex flex-col flex-1">
                                    <h3 className="text-sm font-bold text-gray-800 leading-snug line-clamp-2 mb-2 group-hover:text-[#2F3293] transition-colors">
                                        {item.name}
                                    </h3>
                                    <div className="mt-auto pt-3 border-t border-dashed border-gray-100">
                                        <div className="text-lg font-extrabold text-slate-900 mb-2">
                                            {item.price > 0 ? `₹${Number(item.price).toLocaleString()}` : <span className="text-blue-600 text-sm font-semibold">Ask Price</span>}
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
                                            <MapPin size={12} className="text-gray-400" />
                                            <span className="line-clamp-1">{item.city || 'India'}</span>
                                        </div>
                                        <button className="w-full py-2 rounded-lg border border-[#2F3293] text-[#2F3293] font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#2F3293] hover:text-white transition-all">
                                            <Send size={12} /> Contact Supplier
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {/* Pagination */}
                    <div className="mt-8">
                      {pagination.totalPages > 1 && (
                         <div className="flex items-center justify-center gap-2">
                            <button disabled={pagination.currentPage === 1} onClick={() => handlePageChange(pagination.currentPage - 1)} className="p-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"><ChevronLeft size={20}/></button>
                            <span className="text-sm font-bold mx-2">Page {pagination.currentPage} of {pagination.totalPages}</span>
                            <button disabled={pagination.currentPage === pagination.totalPages} onClick={() => handlePageChange(pagination.currentPage + 1)} className="p-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"><ChevronRight size={20}/></button>
                         </div>
                      )}
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                    <ShoppingBag size={48} className="text-gray-400 mb-4" />
                    <h3 className="text-xl font-bold text-gray-800">No Products Found</h3>
                    <p className="text-gray-500 mt-2 text-sm">Try clearing filters or checking other categories.</p>
                    <button onClick={clearFilters} className="mt-6 text-[#2F3293] font-bold hover:underline">Clear All Filters</button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ProductListing;