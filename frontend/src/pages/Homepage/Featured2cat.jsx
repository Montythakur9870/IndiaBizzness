import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowRight, MapPin, Phone, Loader2, 
  PackageX, ExternalLink, Send, Grid, Layers, ShieldCheck 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  getCategoryById, 
  getSubCategories, 
  getAllProductsApi, 
  SERVER_URL 
} from '../../service/api';

// --- HELPER: Image URL Formatter ---
const getImageUrl = (path, folder) => {
  if (!path) return "https://via.placeholder.com/300x300?text=No+Image";
  if (path.startsWith('http')) return path;
  let cleanPath = path.replace(/\\/g, '/');
  if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
  if (cleanPath.startsWith('uploads/')) return `${SERVER_URL}/${cleanPath}`;
  if (cleanPath.startsWith(`${folder}/`)) return `${SERVER_URL}/uploads/${cleanPath}`;
  return `${SERVER_URL}/uploads/${folder}/${cleanPath}`;
};

const CategoryBlock = ({ categoryData }) => {
  const navigate = useNavigate();
  const [activeSubIndex, setActiveSubIndex] = useState(0);
  const [products, setProducts] = useState([]);
  const [loadingProds, setLoadingProds] = useState(false);
  const [productCache, setProductCache] = useState({});

  const subCategories = useMemo(() => categoryData.subCategories || [], [categoryData]);
  const visibleSubCats = subCategories.slice(0, 9);
  const activeSubCat = subCategories[activeSubIndex];

  useEffect(() => {
    if (!activeSubCat) return;
    const subId = activeSubCat._id || activeSubCat.id;

    if (productCache[subId]) {
        setProducts(productCache[subId]);
        return;
    }

    const fetchProducts = async () => {
      setLoadingProds(true);
      try {
        // 🔥 Limit updated to 9 for 3x3 Grid
        const filterQuery = { subcategory: subId, limit: 9 };
        const res = await getAllProductsApi(1, '', filterQuery);
        
        if (res.data.success) {
          const fetchedProducts = res.data.products.slice(0, 9);
          setProducts(fetchedProducts);
          setProductCache(prev => ({ ...prev, [subId]: fetchedProducts }));
        } else {
          setProducts([]);
        }
      } catch (error) {
        setProducts([]);
      } finally {
        setLoadingProds(false);
      }
    };

    fetchProducts();
  }, [activeSubCat, productCache]); 

  if (subCategories.length === 0) return null;

  return (
    <div className="mb-8 container-query"> 
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-3 px-2 gap-2">
        <div className="flex items-center gap-2">
           <div className="h-6 w-1 bg-[#2F3293] rounded-full"></div>
           <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">
             {categoryData.category.name}
           </h3>
        </div>
        <button 
            onClick={() => navigate(`/category/${categoryData.category.slug}`)}
            className="hidden md:flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-[#2F3293] transition-colors"
        >
            View All <ArrowRight size={10}/>
        </button>
      </div>

      {/* --- MAIN CONTAINER --- */}
      <div className="flex flex-col lg:flex-row bg-white rounded-[16px] overflow-hidden shadow-lg shadow-slate-200/40 border border-slate-100 min-h-[380px]">
        
        {/* --- LEFT SIDEBAR --- */}
        <div className="w-full lg:w-[220px] shrink-0 bg-[#2F3293] text-white flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
          
          {/* Mobile Scroll */}
          <div className="lg:hidden w-full overflow-x-auto no-scrollbar flex items-center gap-2 p-2 bg-[#26297a] border-b border-white/10 sticky top-0 z-20">
             {subCategories.map((sub, index) => (
               <button
                 key={sub._id || sub.id}
                 onClick={() => setActiveSubIndex(index)}
                 className={`whitespace-nowrap px-3 py-1 rounded-full text-[10px] font-bold transition-all border ${
                   activeSubIndex === index 
                   ? "bg-white text-[#2F3293] border-white shadow-sm" 
                   : "bg-white/10 text-white/80 border-transparent"
                 }`}
               >
                 {sub.name}
               </button>
             ))}
          </div>

          {/* Desktop Sidebar List */}
          <div className="hidden lg:flex flex-col p-3 h-full relative z-10">
            <div className="flex items-center gap-1.5 mb-3 opacity-60">
                <Grid size={10} />
                <h4 className="text-[9px] font-bold uppercase tracking-widest">Categories</h4>
            </div>
            
            <div className="flex-1 flex flex-col gap-0.5"> 
              {visibleSubCats.map((sub, index) => (
                <button
                  key={sub._id || sub.id}
                  onClick={() => setActiveSubIndex(index)}
                  className={`w-full text-left px-3 py-2 rounded-md text-[11px] font-bold transition-all duration-200 flex items-center justify-between group ${
                    activeSubIndex === index 
                    ? 'bg-white text-[#2F3293] shadow-sm translate-x-1' 
                    : 'text-blue-100 hover:bg-white/10 hover:translate-x-1'
                  }`}
                >
                   <span className="truncate">{sub.name}</span>
                   {activeSubIndex === index && <div className="w-1 h-1 rounded-full bg-[#2F3293]"></div>}
                </button>
              ))}
            </div>
            
            <div className="mt-auto pt-3 border-t border-white/10">
                <button onClick={() => navigate(`/category/${categoryData.category.slug}`)} className="w-full py-2 text-[10px] font-bold text-center text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-md transition-all flex items-center justify-center gap-1">
                   View All <ExternalLink size={10}/>
                </button>
            </div>
          </div>
        </div>

        {/* --- PRODUCT GRID (Right Panel) --- */}
        <div className="flex-1 bg-[#F8F9FB] p-3 lg:p-4 flex flex-col relative">
           
           {/* Grid Header */}
           <div className="flex justify-between items-center mb-3 pb-1.5 border-b border-slate-200/60">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                 <Layers size={12} className="text-[#2F3293]"/> {activeSubCat?.name}
              </h4>
              <span className="text-[8px] font-bold bg-white text-slate-400 px-1.5 py-0.5 rounded border border-slate-200">
                  TOP PICKS
              </span>
           </div>

           <div className="flex-1 min-h-[280px]">
             {loadingProds ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-1">
                   <Loader2 className="animate-spin text-[#2F3293]" size={24} />
                   <p className="text-[9px] font-bold tracking-widest uppercase">Loading...</p>
               </div>
             ) : products.length > 0 ? (
               // 🔥 3 COLUMNS GRID (3x3 Layout)
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 animate-in fade-in zoom-in-95 duration-500">
                  {products.map((product, idx) => (
                      <div 
                        key={product._id || idx} 
                        onClick={() => navigate(`/product-details/${activeSubCat?.slug}/${product.slug}`)}
                        // 🔥 Horizontal Layout: flex-row
                        className="group bg-white rounded-lg border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all duration-200 cursor-pointer flex flex-row overflow-hidden h-24"
                      >
                        {/* LEFT: Image Area (Fixed Width) */}
                        <div className="relative w-24 h-full shrink-0 bg-white p-1 border-r border-slate-50">
                            <img 
                                src={getImageUrl(product.images?.[0] || product.image, 'product')} 
                                alt={product.name}
                                loading="lazy"
                                className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                            />
                            {/* Verification Dot */}
                            {product.is_verified && (
                                <div className="absolute top-1 left-1 text-green-500 bg-green-50 p-0.5 rounded-full z-10" title="Verified">
                                    <ShieldCheck size={8} strokeWidth={3} />
                                </div>
                            )}
                        </div>

                        {/* RIGHT: Content Area */}
                        <div className="flex-1 p-2 flex flex-col justify-between min-w-0">
                            <div>
                                <h4 className="text-[11px] font-bold text-slate-800 leading-tight line-clamp-2 mb-1 group-hover:text-[#2F3293] transition-colors">
                                    {product.name}
                                </h4>
                                <div className="flex items-center gap-1 text-[8px] text-slate-400 font-medium">
                                    <MapPin size={8} className="text-slate-400"/> 
                                    <span className="truncate">{product.city || "India"}</span>
                                </div>
                            </div>

                            <div className="flex items-end justify-between border-t border-slate-50 pt-1.5 mt-auto">
                                <div className="flex flex-col">
                                    <span className="text-[8px] text-slate-400 font-medium">Price</span>
                                    <span className="text-[11px] font-black text-[#2F3293] leading-none">
                                        {product.price ? `₹${Number(product.price).toLocaleString()}` : "Ask Price"}
                                    </span>
                                </div>
                                
                                {/* Hover Action Button */}
                                <button className="w-6 h-6 rounded-full bg-slate-50 text-slate-400 group-hover:bg-[#2F3293] group-hover:text-white flex items-center justify-center transition-all shadow-sm">
                                    <Phone size={10}/>
                                </button>
                            </div>
                        </div>
                      </div>
                  ))}
               </div>
             ) : (
               <div className="h-full flex flex-col items-center justify-center bg-white/50 rounded-lg border-2 border-dashed border-slate-200 text-slate-400 py-8">
                  <PackageX size={24} className="opacity-30 mb-1"/>
                  <p className="text-[10px] font-bold">No Products</p>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---
const Featured2CAt = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const targetCategoryIds = ['486', '495']; 

  useEffect(() => {
    const fetchSectionsData = async () => {
      setLoading(true);
      try {
        const promises = targetCategoryIds.map(async (id) => {
            try {
                const [catRes, subRes] = await Promise.all([
                    getCategoryById(id),
                    getSubCategories(1, '', id, 'all')
                ]);
                if (!catRes.data.success) return null;
                return {
                    category: catRes.data.category,
                    subCategories: subRes.data.success ? subRes.data.subcategories : []
                };
            } catch (err) {
                return null;
            }
        });
        const results = await Promise.all(promises);
        setSections(results.filter(item => item !== null));
      } catch (error) {
        console.error("Error", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSectionsData();
  }, []);

  if (loading) return (
    <div className="py-12 bg-[#F8F9FB] flex flex-col items-center justify-center gap-2">
        <Loader2 className="animate-spin text-[#2F3293]" size={24} />
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest animate-pulse">Loading...</span>
    </div>
  );
  
  if (sections.length === 0) return null;

  return (
    <div className="py-8 bg-[#F8F9FB]">
      <div className="container mx-auto px-2 max-w-[1440px]">
         {sections.map((sectionData, index) => (
            <CategoryBlock key={index} categoryData={sectionData} />
         ))}
      </div>
    </div>
  );
};

export default Featured2CAt;