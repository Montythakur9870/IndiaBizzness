import React, { useState, useEffect } from 'react';
import { 
  ChevronRight, ChevronLeft, LayoutGrid, 
  ArrowRight, Loader2, Star, ImageIcon 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  getCategories, 
  getSubCategories, 
  getBannersApi, 
  SERVER_URL 
} from '../../service/api'; 

const FrequentlySearch = ({ onOpenDrawer }) => {
  const navigate = useNavigate();
  
  const [categories, setCategories] = useState([]);
  const [featuredSubcats, setFeaturedSubcats] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  const [middleIndex, setMiddleIndex] = useState(0);
  const [bannerIndex, setBannerIndex] = useState(0);
  
  const itemsPerView = 2; 
  const maxMiddleIndex = Math.ceil(featuredSubcats.length / itemsPerView) - 1;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const catRes = await getCategories();
        if (catRes.data.success) {
          setCategories(catRes.data.categories.slice(0, 8)); 
        }

        const subRes = await getSubCategories();
        if (subRes.data.success) {
          const allSubs = subRes.data.subcategories || [];
          const featured = allSubs.filter(sub => sub.is_featured === 1);
          setFeaturedSubcats(featured);
        }

        const bannerRes = await getBannersApi();
        if (bannerRes.data.success) {
           setBanners(bannerRes.data.banners.filter(b => b.status === 1));
        }

      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if(banners.length <= 1) return;
    const timer = setInterval(() => {
      setBannerIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [banners]);

  const slideMiddle = (direction) => {
    if (featuredSubcats.length <= itemsPerView) return;
    if (direction === 'next') setMiddleIndex((prev) => (prev >= maxMiddleIndex ? 0 : prev + 1));
    else setMiddleIndex((prev) => (prev <= 0 ? maxMiddleIndex : prev - 1));
  };

  const getImageUrl = (path, type) => {
    if (!path) return "https://via.placeholder.com/300x200?text=No+Image";
    
    // If full URL, return as is
    if (path.startsWith('http')) return path;

    // Clean Windows path separators
    const cleanPath = path.replace(/\\/g, '/');

    // 🔥 Special Handling for Banners
    if (type === 'banner') {
        // If path already contains 'uploads', assume it's correct
        if (cleanPath.startsWith('uploads/')) return `${SERVER_URL}/${cleanPath}`;
        // Otherwise, prepend correct folder
        return `${SERVER_URL}/uploads/homebanner/${cleanPath}`;
    }

    // Default Handling (Categories/Subcategories)
    return `${SERVER_URL}/uploads/categoryimages/${cleanPath}`;
  };

  if (loading) return <div className="h-[420px] flex items-center justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={40}/></div>;

  return (
    <div className="w-full py-6 px-0 md:px-4">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-4 h-auto lg:h-[420px]">

          <div className="hidden lg:flex flex-col w-[260px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden shrink-0">
            <div className="p-4 border-b border-gray-50 bg-gray-50/50">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <LayoutGrid size={18} className="text-[#2F3293]"/> Top Categories
                </h3>
            </div>
            
            <div className="flex-1 flex flex-col justify-center py-2 overflow-hidden">
              {categories.map((cat) => (
                <div 
                  key={cat.id} 
                  onClick={() => navigate(`/category/${cat.slug}`)}
                  className="flex items-center justify-between px-4 py-2.5 hover:bg-indigo-50 cursor-pointer group transition-colors border-l-2 border-transparent hover:border-[#2F3293]"
                >
                  <div className="flex items-center gap-3 text-gray-600 group-hover:text-[#2F3293] font-medium text-[13px]">
                    {cat.icon ? (
                        <img src={getImageUrl(cat.icon)} className="w-4 h-4 object-contain opacity-60 group-hover:opacity-100" alt={cat.name}/>
                    ) : (
                        <Star size={16} className="text-gray-400 group-hover:text-[#2F3293]"/>
                    )}
                    <span className="truncate max-w-[160px]">{cat.name}</span>
                  </div>
                  <ChevronRight size={14} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-all" />
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-gray-100 bg-white z-10">
               <button onClick={onOpenDrawer} className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl text-xs font-bold transition-all uppercase tracking-wide">
                 View All <ArrowRight size={12} />
               </button>
            </div>
          </div>

          <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-w-0">
            <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-white">
               <div>
                  <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">Frequently Searched Categories</h3>
                  <p className="text-xs text-gray-400">Most popular subcategories</p>
               </div>
               {featuredSubcats.length > itemsPerView && (
                   <div className="flex gap-2">
                      <button onClick={() => slideMiddle('prev')} className="w-8 h-8 rounded-full bg-gray-50 hover:bg-[#2F3293] hover:text-white flex items-center justify-center text-gray-600 transition shadow-sm border border-gray-200"><ChevronLeft size={16} /></button>
                      <button onClick={() => slideMiddle('next')} className="w-8 h-8 rounded-full bg-gray-50 hover:bg-[#2F3293] hover:text-white flex items-center justify-center text-gray-600 transition shadow-sm border border-gray-200"><ChevronRight size={16} /></button>
                   </div>
               )}
            </div>

            <div className="flex-1 relative p-4 bg-gray-50/30">
               <div className="w-full h-full overflow-hidden">
                 {featuredSubcats.length > 0 ? (
                     <div className="flex h-full transition-transform duration-500 ease-out" style={{ transform: `translateX(-${middleIndex * 100}%)` }}>
                        {Array.from({ length: Math.ceil(featuredSubcats.length / itemsPerView) }).map((_, grpIdx) => (
                           <div key={grpIdx} className="min-w-full h-full flex gap-4">
                              {featuredSubcats.slice(grpIdx * itemsPerView, (grpIdx * itemsPerView) + itemsPerView).map((item) => (
                                 <div 
                                    key={item.id} 
                                    onClick={() => navigate(`/product/${item.parent_slug || 'general'}/${item.slug}`)}
                                    className="flex-1 bg-white rounded-xl p-4 flex flex-col cursor-pointer hover:shadow-md transition-all border border-gray-100 hover:border-blue-200 group relative overflow-hidden h-full"
                                 >
                                    <div className="absolute top-0 right-0 bg-[#2F3293] text-white text-[9px] font-bold px-2 py-1 rounded-bl-lg opacity-0 group-hover:opacity-100 transition-opacity">POPULAR</div>
                                    
                                    <div className="mb-2">
                                       <span className="text-[10px] uppercase font-bold text-gray-400 group-hover:text-[#2F3293] transition-colors">{item.parent_category_name || "Category"}</span>
                                       <h4 className="text-md font-bold text-gray-800 mt-1 line-clamp-2 group-hover:text-[#2F3293] transition-colors">{item.name}</h4>
                                    </div>
                                    
                                    <div className="flex-1 flex items-center justify-center p-4">
                                       <img 
                                            src={getImageUrl(item.image)} 
                                            alt={item.name} 
                                            className="max-h-[160px] object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500" 
                                            onError={(e) => {e.target.src = "https://via.placeholder.com/300x200?text=No+Image"}}
                                       />
                                    </div>
                                 </div>
                              ))}
                           </div>
                        ))}
                     </div>
                 ) : (
                     <div className="flex items-center justify-center h-full text-gray-400 text-sm">No featured subcategories found.</div>
                 )}
               </div>
            </div>
          </div>

          <div className="w-full lg:w-[320px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden shrink-0 h-[420px] lg:h-auto relative group">
             {banners.length > 0 ? (
                 <div className="w-full h-full relative bg-gray-100">
                    {banners.map((banner, idx) => (
                       <div 
                            key={banner.id} 
                            className={`absolute inset-0 transition-opacity duration-700 flex items-center justify-center bg-white ${idx === bannerIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                       >
                          <img 
                            // 🔥 Pass 'banner' type to handle folder logic
                            src={getImageUrl(banner.image, 'banner')} 
                            alt="Banner" 
                            className="w-full h-full object-cover cursor-pointer hover:opacity-95 transition-opacity" 
                            onClick={() => navigate('/products')} 
                          />
                       </div>
                    ))}
                    
                    {banners.length > 1 && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                            {banners.map((_, idx) => (
                                <div key={idx} onClick={() => setBannerIndex(idx)} className={`w-2 h-2 rounded-full cursor-pointer transition-all ${idx === bannerIndex ? 'bg-white w-4' : 'bg-white/50'}`} />
                            ))}
                        </div>
                    )}
                 </div>
             ) : (
                 <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50 p-6 text-center">
                    <ImageIcon size={40} className="mb-2 opacity-30"/>
                    <p className="text-xs font-bold">No Banners</p>
                    <p className="text-[10px] mt-1">Upload 320x420px images from Admin</p>
                 </div>
             )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default FrequentlySearch;