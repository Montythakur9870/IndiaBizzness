import React, { useState, useEffect, useMemo } from 'react'; // useMemo add kiya
import { ArrowRight, ChevronRight, MapPin, Phone, Loader2, PackageX, ExternalLink, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  getCategoryById, 
  getSubCategories, 
  getAllProductsApi, 
  SERVER_URL 
} from '../../service/api';

// --- HELPER: Image URL Formatter ---
// Image URL optimize karne ke liye chota logic
const getImageUrl = (path, folder) => {
  if (!path) return "https://via.placeholder.com/300x200?text=No+Image";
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

  const subCategories = categoryData.subCategories || [];
  const visibleSubCats = subCategories.slice(0, 8);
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
  }, [activeSubCat]); 

  if (subCategories.length === 0) return null;

  return (
    <div className="mb-16 content-visibility-auto contain-content"> 
      {/* 'content-visibility-auto' browser ko help krta hai rendering mein */}
      
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-5 px-1">
        <div className="relative pl-3 border-l-4 border-[#2F3293]">
          <span className="text-slate-500 font-bold text-[10px] tracking-[0.2em] uppercase mb-0.5 block">
            Exclusive Collection
          </span>
          <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-none">
            {categoryData.category.name}
          </h3>
        </div>
        <button 
            onClick={() => navigate(`/category/${categoryData.category.slug}`)}
            className="hidden md:flex items-center gap-1 text-xs font-bold text-[#2F3293] hover:underline"
        >
            View All Categories <ArrowRight size={12}/>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row bg-white rounded-2xl shadow-xl shadow-slate-200 border border-slate-100 overflow-hidden lg:h-[580px]">
        
        {/* --- SIDEBAR --- */}
        <div className="w-full lg:w-[260px] shrink-0 bg-white flex flex-col z-10 relative border-b lg:border-b-0 lg:border-r border-slate-100 h-full">
          <div className="lg:hidden w-full overflow-x-auto no-scrollbar flex items-center gap-2 p-3 bg-gray-50 border-b">
             {subCategories.map((sub, index) => (
               <button
                 key={sub._id || sub.id}
                 onClick={() => setActiveSubIndex(index)}
                 className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                   activeSubIndex === index ? "bg-[#2F3293] text-white" : "bg-white text-slate-600 border border-slate-200"
                 }`}
               >
                 {sub.name}
               </button>
             ))}
          </div>

          <div className="hidden lg:flex flex-col p-4 h-full">
            <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-3 ml-2">Categories</h4>
            <div className="flex-1 flex flex-col justify-start gap-1"> 
              {visibleSubCats.map((sub, index) => (
                <button
                  key={sub._id || sub.id}
                  onClick={() => setActiveSubIndex(index)}
                  className={`w-full group flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 ${
                    activeSubIndex === index ? 'bg-[#2F3293] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                   <div className="flex items-center gap-3">
                     <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                        activeSubIndex === index ? 'bg-white/20' : 'bg-slate-100 group-hover:bg-white'
                     }`}>
                        {/* ICON OPTIMIZATION: Fixed width/height */}
                        <img 
                           src={getImageUrl(sub.icon || sub.image, 'categoryimages')} 
                           className={`w-3.5 h-3.5 object-contain ${activeSubIndex === index ? 'brightness-0 invert' : 'opacity-60'}`}
                           loading="lazy" 
                           width="14" 
                           height="14"
                           alt={sub.name}
                        />
                     </div>
                     <span className="font-bold text-[12px] truncate max-w-[130px]">{sub.name}</span>
                   </div>
                   {activeSubIndex === index && <ChevronRight size={14} className="text-white/90" />}
                </button>
              ))}
            </div>
             <div className="mt-auto pt-3 border-t border-slate-50">
                <button onClick={() => navigate(`/category/${categoryData.category.slug}`)} className="w-full flex items-center justify-center gap-2 py-3 text-[11px] font-bold uppercase tracking-wider text-[#2F3293] bg-blue-50 hover:bg-[#2F3293] hover:text-white rounded-lg transition-all duration-300">
                  Explore All <ExternalLink size={12} />
                </button>
            </div>
          </div>
        </div>

        {/* --- PRODUCTS --- */}
        <div className="flex-1 bg-[#F8F9FB] p-5 lg:p-6 flex flex-col h-full overflow-hidden">
           <div className="flex justify-between items-center mb-4 shrink-0 h-[24px]">
              <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-[#2F3293]"></span> {activeSubCat?.name}
              </h4>
              <span className="text-[9px] font-bold bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-400">TOP PICKS</span>
           </div>

           <div className="flex-1 h-full">
             {loadingProds ? (
               <div className="h-full flex flex-col items-center justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={40} /></div>
             ) : products.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full content-start">
                  {products.map((product, idx) => (
                     <div 
                        key={product._id || idx} 
                        onClick={() => navigate(`/product-details/${activeSubCat?.slug}/${product.slug}`)}
                        className="group bg-white rounded-xl p-2 shadow-sm border border-slate-100 hover:shadow-lg hover:border-blue-100 transition-all cursor-pointer flex flex-col h-full max-h-[145px]"
                     >
                        <div className="flex h-full gap-2">
                            <div className="w-[100px] h-full shrink-0 relative rounded-lg overflow-hidden bg-gray-100">
                                {/* 🔥 IMAGE OPTIMIZATION IS HERE */}
                                <img 
                                    src={getImageUrl(product.images?.[0] || product.image, 'product')} 
                                    alt={product.name}
                                    loading="lazy"      // Lazy load enables
                                    decoding="async"    // Prevents main thread blocking
                                    width="100"         // Explicit width helps CLS
                                    height="100"        // Explicit height helps CLS
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                                {product.is_verified && (
                                    <div className="absolute top-0 left-0 bg-green-500 text-white text-[7px] font-bold px-1.5 py-0.5 rounded-br-md">VERIFIED</div>
                                )}
                            </div>
                            <div className="flex-1 py-1 flex flex-col justify-between">
                                <div>
                                    <h4 className="text-[12px] font-bold text-slate-800 leading-snug line-clamp-2 group-hover:text-[#2F3293] transition-colors mb-1">{product.name}</h4>
                                    <div className="flex items-center gap-1 text-[9px] text-slate-400 font-medium">
                                        <MapPin size={9}/> <span className="truncate">{product.city || "India"}</span>
                                    </div>
                                </div>
                                <div className="flex items-end justify-between border-t border-dashed border-slate-100 pt-1.5">
                                    <span className="text-sm font-extrabold text-[#2F3293]">{product.price ? `₹${product.price}` : 'Contact'}</span>
                                    <div className="w-6 h-6 rounded-full bg-blue-50 text-[#2F3293] flex items-center justify-center group-hover:bg-[#2F3293] group-hover:text-white transition-all"><Phone size={10}/></div>
                                </div>
                            </div>
                        </div>
                     </div>
                  ))}
               </div>
             ) : (
               <div className="h-full flex flex-col items-center justify-center bg-white/40 rounded-xl border-2 border-dashed border-slate-200 text-slate-400">
                  <PackageX size={32} className="opacity-20 mb-2"/><p className="text-xs font-bold">No Products Available</p>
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

  if (loading) return <div className="py-20 bg-[#F3F5F7] flex justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={40} /></div>;
  if (sections.length === 0) return null;

  return (
    <div className="py-16 bg-[#F3F5F7]">
      <div className="container mx-auto px-4 max-w-[1440px]">
         {sections.map((sectionData, index) => (
            <CategoryBlock key={index} categoryData={sectionData} />
         ))}
      </div>
    </div>
  );
};

export default Featured2CAt;