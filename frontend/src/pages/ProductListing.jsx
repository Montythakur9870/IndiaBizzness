import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate, useParams, Link } from 'react-router-dom';
import { 
  Filter, MapPin, ShieldCheck, ShoppingBag, 
  ChevronLeft, ChevronRight, Search, X, 
  SlidersHorizontal, RotateCcw, Store, 
  ChevronDown, ArrowRight 
} from 'lucide-react';
import { getAllProductsApi, getSubCategoryBySlugApi, getAllCitiesApi, SERVER_URL } from '../service/api';

// --- Skeleton Loader ---
const ProductSkeleton = () => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-full flex flex-col">
    <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-200 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
    </div>
    <div className="p-4 flex flex-col flex-1 gap-3">
        <div className="h-4 bg-slate-100 rounded-full w-3/4"></div>
        <div className="h-3 bg-slate-100 rounded-full w-1/2"></div>
        <div className="mt-auto flex justify-between items-center pt-2">
            <div className="h-5 bg-slate-100 rounded w-1/3"></div>
            <div className="h-8 bg-slate-100 rounded-lg w-1/3"></div>
        </div>
    </div>
  </div>
);

const ProductListing = () => {
  const { categorySlug, subCategorySlug } = useParams(); 
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availableCities, setAvailableCities] = useState([]);

  // Content State
  const [headerTitle, setHeaderTitle] = useState('Products');
  const [headerDesc, setHeaderDesc] = useState(''); 
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  
  // Pagination State
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalProducts: 0 });
  const [jumpPage, setJumpPage] = useState(''); // 🔥 State for Jump Input
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  // Get URL Params
  const urlPage = parseInt(searchParams.get('page')) || 1;
  const urlCity = searchParams.get('city') || '';
  const urlSearch = searchParams.get('search') || ''; 
  const urlMin = searchParams.get('minPrice') || '';
  const urlMax = searchParams.get('maxPrice') || '';
  const urlVerified = searchParams.get('verified') === 'true';

  // Local Filter State
  const [filters, setFilters] = useState({ 
      city: urlCity, 
      search: urlSearch,
      minPrice: urlMin, 
      maxPrice: urlMax, 
      isVerified: urlVerified 
  });

  // Sync State with URL changes
  useEffect(() => {
      setFilters({ 
          city: urlCity, 
          search: urlSearch,
          minPrice: urlMin, 
          maxPrice: urlMax, 
          isVerified: urlVerified 
      });
      setJumpPage(''); // Reset jump input on page change
  }, [urlCity, urlSearch, urlMin, urlMax, urlVerified, urlPage]);

  useEffect(() => {
    const loadCities = async () => {
        try {
            const res = await getAllCitiesApi();
            if (res.data.success) {
                setAvailableCities(res.data.cities || []);
            }
        } catch (error) {
            console.error("Failed to load cities for filter", error);
        }
    };
    loadCities();
  }, []);

  const getImageUrl = (dbPath) => {
      if (!dbPath) return null;
      const cleanPath = dbPath.replace(/\\/g, '/');
      const finalPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
      if (finalPath.startsWith('http')) return finalPath;
      return `${SERVER_URL}/uploads/${finalPath.replace(/^\//, '')}`;
    };

  // --- MAIN DATA FETCHING LOGIC ---
  const fetchData = useCallback(async (pageNo) => {
    setLoading(true);
    try {
        let targetSubCategoryId = null;
        const isSpecificCategory = subCategorySlug && subCategorySlug !== 'all' && subCategorySlug !== 'general';

        if(isSpecificCategory) {
            try {
                const subRes = await getSubCategoryBySlugApi(subCategorySlug);
                if(subRes.data.success && subRes.data.subCategory) {
                    const subData = subRes.data.subCategory;
                    setHeaderTitle(subData.name);
                    setHeaderDesc(subData.description || '');
                    targetSubCategoryId = subData.id; 
                }
            } catch (err) { console.error(err); }
        } else {
            if(urlSearch) {
                setHeaderTitle(`Results for "${urlSearch}"`);
                setHeaderDesc(`Found products matching "${urlSearch}"`);
            } else {
                setHeaderTitle("All Products");
                setHeaderDesc("Browse our extensive collection of products.");
            }
        }

        const apiFilters = {
            subCategorySlug: isSpecificCategory ? subCategorySlug : null, 
            categorySlug: categorySlug !== 'general' ? categorySlug : null,
            subcategory: targetSubCategoryId, 
            city: urlCity, 
            search: urlSearch, 
            minPrice: urlMin,
            maxPrice: urlMax, 
            isVerified: urlVerified ? 1 : 0,
            limit: 20
        };

        const prodRes = await getAllProductsApi(pageNo, urlSearch, apiFilters);
        
        if (prodRes.data.success) {
            setProducts(prodRes.data.products || []);
            setPagination({
                currentPage: prodRes.data.pagination?.currentPage || 1,
                totalPages: prodRes.data.pagination?.totalPages || 1,
                totalProducts: prodRes.data.pagination?.totalProducts || 0
            });
        }
    } catch (error) { 
        console.error("Fetch Error:", error); 
    } finally { 
        setLoading(false); 
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
    }
  }, [categorySlug, subCategorySlug, urlCity, urlSearch, urlMin, urlMax, urlVerified]);

  useEffect(() => { fetchData(urlPage); }, [fetchData, urlPage]);

  // --- Event Handlers ---
  const updateURL = (newParams) => {
      const params = new URLSearchParams(searchParams);
      Object.keys(newParams).forEach(key => {
          if (newParams[key]) params.set(key, newParams[key]);
          else params.delete(key);
      });
      setSearchParams(params);
  };

  const applyFilters = () => {
      updateURL({
          city: filters.city,
          search: filters.search,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          verified: filters.isVerified ? 'true' : '',
          page: 1 
      });
      setShowMobileFilters(false);
  };

  const clearFilters = () => {
      setFilters({ city: '', search: '', minPrice: '', maxPrice: '', isVerified: false });
      setSearchParams({});
  };

  const handlePageChange = (p) => {
    if(p < 1 || p > pagination.totalPages) return;
    updateURL({ page: p });
  };

  // 🔥 NEW: Handle Jump to Page Submit
  const handleJumpSubmit = () => {
      const p = parseInt(jumpPage);
      if(!isNaN(p) && p >= 1 && p <= pagination.totalPages) {
          handlePageChange(p);
      } else {
          // Optional: Alert user if page is invalid
          // alert(`Please enter a page number between 1 and ${pagination.totalPages}`);
      }
  };

  // 🔥 NEW: Handle Enter Key for Jump
  const handleJumpKey = (e) => {
      if(e.key === 'Enter') handleJumpSubmit();
  };

  const handleProductClick = (item) => {
      const identifier = item.slug || item.id;
      const currentSubSlug = item.subcategory_slug || subCategorySlug || 'general';
      navigate(`/product-details/${currentSubSlug}/${identifier}`);
  };

  const getVisiblePages = () => {
      const { currentPage, totalPages } = pagination;
      const maxVisible = 5;
      let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
      let end = Math.min(totalPages, start + maxVisible - 1);
      if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
      const pages = [];
      for (let i = start; i <= end; i++) pages.push(i);
      return pages;
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      
      {/* --- HERO HEADER --- */}
      <div className="relative bg-[#0B0F19] text-white pt-32 pb-16 overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/20 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 relative z-10">
          <nav className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500 mb-6">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight size={12} />
            <span className="text-white border-b border-orange-500">{headerTitle}</span>
          </nav>

          <div className="flex flex-col lg:flex-row items-start justify-between gap-8">
            <div className="max-w-3xl space-y-4">
               <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight capitalize">{headerTitle}</h1>
               {headerDesc && (
                 <div className="relative bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                    <div className={`text-slate-300 text-sm leading-relaxed prose prose-invert max-w-none ${!isDescExpanded ? 'line-clamp-2' : ''}`} dangerouslySetInnerHTML={{ __html: headerDesc }}></div>
                    <button onClick={() => setIsDescExpanded(!isDescExpanded)} className="mt-2 text-[10px] font-bold text-orange-400 hover:text-white flex items-center gap-1 uppercase tracking-widest">
                        {isDescExpanded ? 'Show Less' : 'Read More'} <ChevronDown size={12} className={`transition-transform ${isDescExpanded ? 'rotate-180' : ''}`}/>
                    </button>
                 </div>
               )}
            </div>
            
            <div className="hidden lg:flex items-center gap-4 bg-white/5 backdrop-blur-sm border border-white/10 px-6 py-3 rounded-2xl">
               <div className="text-right">
                  <div className="text-2xl font-black text-white">{pagination.totalProducts}</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Products Found</div>
               </div>
               <div className="h-8 w-[1px] bg-white/20"></div>
               <ShoppingBag className="text-orange-500" size={24} />
            </div>

            <button onClick={() => setShowMobileFilters(true)} className="lg:hidden w-full flex items-center justify-center gap-2 bg-white text-black px-6 py-3 rounded-xl font-bold text-sm shadow-lg">
                <SlidersHorizontal size={18} /> Filter & Search
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 -mt-8 relative z-20 flex flex-col lg:flex-row gap-8">
        
        {/* --- SIDEBAR FILTERS (Desktop) --- */}
        <aside className="hidden lg:block w-[280px] shrink-0">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 sticky top-28 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2"><Filter size={18} /> Filters</h3>
                    <button onClick={clearFilters} className="text-[11px] font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 transition-colors bg-orange-50 px-2 py-1 rounded-md"><RotateCcw size={10} /> Reset</button>
                </div>
                
                <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Search Product</label>
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-3.5 text-slate-400"/>
                        <input type="text" placeholder="e.g. Offset Machine" value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:border-orange-500 outline-none transition-colors"/>
                    </div>
                </div>

                <FilterContent filters={filters} setFilters={setFilters} availableCities={availableCities} />
                
                <button onClick={applyFilters} className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20 active:scale-95">
                    Apply Changes
                </button>
            </div>
        </aside>

        {/* --- PRODUCT GRID --- */}
        <div className="flex-1">
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => <ProductSkeleton key={i} />)}
                </div>
            ) : products.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {products.map((item, index) => (
                            <div key={item.id} onClick={() => handleProductClick(item)} className="group bg-white rounded-2xl border border-slate-100 hover:border-orange-200 p-3 shadow-sm hover:shadow-2xl hover:shadow-orange-100/50 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col h-full">
                                <div className="relative w-full aspect-[4/3] bg-white rounded-xl overflow-hidden mb-3 border border-slate-5">
                                    {item.is_verified === 1 && (
                                        <div className="absolute top-2 left-2 z-20 bg-blue-600 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                                            <ShieldCheck size={10} /> VERIFIED
                                        </div>
                                    )}
                                    <img 
                                        src={encodeURI(getImageUrl(item.image))} 
                                        alt={item.name} 
                                        loading="lazy" 
                                        onError={(e) => { e.target.src = "https://via.placeholder.com/300?text=No+Image"; }}
                                        className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500" 
                                    />
                                </div>

                                <div className="px-1 flex flex-col flex-1">
                                    <h3 className="font-bold text-slate-800 line-clamp-2 text-sm leading-snug mb-2 group-hover:text-orange-600 transition-colors">
                                        {item.name}
                                    </h3>
                                    {item.company_name && (
                                        <p className="text-[10px] text-slate-500 font-medium mb-3 truncate">{item.company_name}</p>
                                    )}
                                    <div className="mt-auto border-t border-dashed border-slate-100 pt-3 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Price</span>
                                                <span className="text-sm font-black text-slate-900">
                                                    {item.price > 0 ? `₹${Number(item.price).toLocaleString()}` : <span className="text-orange-500 text-xs">Ask Price</span>}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">City</span>
                                                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600 truncate max-w-[100px]">
                                                    <MapPin size={10} className="text-orange-500" /> {item.city || 'India'}
                                                </div>
                                            </div>
                                    </div>
                                    <button className="w-full mt-3 py-2 rounded-lg bg-slate-50 text-slate-700 text-xs font-bold group-hover:bg-slate-900 group-hover:text-white transition-colors">
                                        View Details
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* --- PAGINATION (UPDATED) --- */}
                    {pagination.totalPages > 1 && (
                        <div className="mt-16 pb-10">
                            <div className="flex flex-col gap-6 items-center">
                                
                                {/* 1. Standard Pagination Buttons */}
                                <div className="flex flex-wrap justify-center items-center gap-2">
                                    <button disabled={pagination.currentPage === 1} onClick={() => handlePageChange(pagination.currentPage - 1)} className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-white transition-all shadow-sm">
                                        <ChevronLeft size={20}/>
                                    </button>
                                    
                                    <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-xl border border-slate-200 shadow-sm">
                                        {getVisiblePages().map((p) => (
                                            <button key={p} onClick={() => handlePageChange(p)} className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${pagination.currentPage === p ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}>
                                                {p}
                                            </button>
                                        ))}
                                    </div>

                                    <button disabled={pagination.currentPage === pagination.totalPages} onClick={() => handlePageChange(pagination.currentPage + 1)} className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-white transition-all shadow-sm">
                                        <ChevronRight size={20}/>
                                    </button>
                                </div>

                                {/* 2. Jump To Page Input (🔥 ADDED) */}
                                <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
                                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Go to page:</span>
                                    <input 
                                        type="number" 
                                        value={jumpPage} 
                                        onChange={(e) => setJumpPage(e.target.value)} 
                                        onKeyDown={handleJumpKey}
                                        placeholder={pagination.currentPage}
                                        className="w-12 h-8 text-center bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-800 focus:outline-none focus:border-slate-900"
                                    />
                                    <span className="text-sm text-slate-400 font-medium">/ {pagination.totalPages}</span>
                                    <button 
                                        onClick={handleJumpSubmit}
                                        className="ml-1 w-8 h-8 flex items-center justify-center bg-slate-900 text-white rounded-full hover:bg-orange-600 transition-colors shadow-md"
                                    >
                                        <ArrowRight size={14} />
                                    </button>
                                </div>

                            </div>
                        </div>
                    )}
                </>
            ) : (
                <div className="py-20 flex flex-col items-center justify-center bg-white rounded-2xl border border-dashed border-slate-200 text-center">
                    <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center text-orange-500 mb-4 animate-bounce">
                        <ShoppingBag size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">No Products Found</h3>
                    <p className="text-slate-500 text-sm max-w-xs mx-auto mt-2 mb-6">We couldn't find any items matching your filters.</p>
                    <button onClick={clearFilters} className="px-6 py-2.5 bg-slate-900 text-white rounded-lg font-bold text-xs hover:bg-orange-600 transition-colors shadow-lg">
                        Clear All Filters
                    </button>
                </div>
            )}
        </div>
      </main>

      {/* --- MOBILE FILTERS --- */}
      <div className={`fixed inset-0 z-[100] lg:hidden transition-all duration-300 ${showMobileFilters ? 'visible' : 'invisible pointer-events-none'}`}>
        <div className={`absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity ${showMobileFilters ? 'opacity-100' : 'opacity-0'}`} onClick={() => setShowMobileFilters(false)}></div>
        <div className={`absolute bottom-0 left-0 w-full bg-white rounded-t-3xl p-6 h-[85vh] flex flex-col shadow-2xl transition-transform duration-300 ${showMobileFilters ? 'translate-y-0' : 'translate-y-full'}`}>
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                <h3 className="text-lg font-bold flex items-center gap-2"><SlidersHorizontal size={20} className="text-orange-500"/> Filter & Search</h3>
                <button onClick={() => setShowMobileFilters(false)} className="p-2 bg-slate-50 rounded-full hover:bg-red-50 hover:text-red-500"><X size={20}/></button>
            </div>
            
            <div className="overflow-y-auto flex-1 space-y-6 pb-20 px-1">
                <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Search</label>
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-3.5 text-slate-400"/>
                        <input type="text" placeholder="Product name..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:border-orange-500 outline-none"/>
                    </div>
                </div>
                {/* 🔥 Pass availableCities here too */}
                <FilterContent filters={filters} setFilters={setFilters} availableCities={availableCities} />
            </div>
            
            <div className="absolute bottom-0 left-0 w-full p-4 bg-white border-t border-slate-100">
                <div className="flex gap-3">
                    <button onClick={clearFilters} className="flex-1 py-3.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm">Reset</button>
                    <button onClick={applyFilters} className="flex-[2] py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-lg shadow-slate-900/20">Show Results</button>
                </div>
            </div>
        </div>
      </div>

    </div>
  );
};

// --- Reusable Filter Component (UPDATED with City Dropdown) ---
const FilterContent = ({ filters, setFilters, availableCities = [] }) => (
  <>
    <div className="space-y-2">
        <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider">City</label>
        <div className="relative group">
            <MapPin size={16} className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-orange-500 transition-colors"/>
            
            {/* 🔥 UPDATE: Using Datalist for Searchable Dropdown */}
            <input 
                list="city-options" 
                type="text" 
                placeholder="Search or Select City" 
                value={filters.city} 
                onChange={(e) => setFilters({...filters, city: e.target.value})} 
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:border-orange-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
            />
            
            {/* Native Searchable List */}
            <datalist id="city-options">
                {availableCities.map((city) => (
                    <option key={city.id} value={city.name} />
                ))}
            </datalist>
        </div>
    </div>
    
    <div className="space-y-2">
        <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Price Range</label>
        <div className="flex gap-3">
            <div className="relative w-1/2">
                <span className="absolute left-3 top-3 text-slate-400 text-xs font-bold">₹</span>
                <input type="number" placeholder="Min" value={filters.minPrice} onChange={(e) => setFilters({...filters, minPrice: e.target.value})} className="w-full pl-7 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:border-orange-500 outline-none"/>
            </div>
            <div className="relative w-1/2">
                <span className="absolute left-3 top-3 text-slate-400 text-xs font-bold">₹</span>
                <input type="number" placeholder="Max" value={filters.maxPrice} onChange={(e) => setFilters({...filters, maxPrice: e.target.value})} className="w-full pl-7 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:border-orange-500 outline-none"/>
            </div>
        </div>
    </div>

    <label className="flex items-center justify-between p-4 bg-blue-50/50 border border-blue-100 rounded-xl cursor-pointer hover:bg-blue-50 transition-colors">
        <div className="flex items-center gap-3">
            <div className="p-1.5 bg-blue-100 rounded-lg text-blue-600"><ShieldCheck size={18} /></div>
            <span className="text-sm font-bold text-slate-700">Verified Only</span>
        </div>
        <div className={`w-11 h-6 rounded-full relative transition-colors duration-300 ${filters.isVerified ? 'bg-blue-600' : 'bg-slate-300'}`}>
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 shadow-sm ${filters.isVerified ? 'translate-x-6' : 'translate-x-1'}`}></div>
        </div>
        <input type="checkbox" checked={filters.isVerified} onChange={(e) => setFilters({...filters, isVerified: e.target.checked})} className="hidden"/>
    </label>
  </>
);

export default ProductListing;