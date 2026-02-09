import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Zap, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // ✅ For Navigation
import { getTopDealsApi, SERVER_URL } from '../../service/api';

const TopDeals = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);
  const navigate = useNavigate(); // ✅ Hook for navigation

  useEffect(() => {
    const fetchTopDeals = async () => {
      try {
        setLoading(true);
        const res = await getTopDealsApi();
        if (res.data.success) {
          setProducts(res.data.products);
        }
      } catch (error) {
        console.error("Failed to fetch top deals", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTopDeals();
  }, []);

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/300?text=No+Image";
    return path.startsWith('http') ? path : `${SERVER_URL}/uploads/${path}`;
  };

  const slide = (direction) => {
    if (containerRef.current) {
      const scrollAmount = direction === 'next' ? 320 : -320;
      containerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

const handleProductClick = (item) => {
    // अगर sub_category_slug null आयेगा, तो यह 'general' पर गिरेगा।
    // Backend fix होने के बाद अब null नहीं आएगा।
    const subCat = item.sub_category_slug || 'general'; 
    const slug = item.slug || item.id;
    
    navigate(`/product-details/${subCat}/${slug}`);
  };

  return (
    <div className="w-full bg-slate-50/50 py-8 px-0 md:px-4">
      <div className="max-w-[1400px] mx-auto bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 relative group">
        
        {/* Header */}
        <div className="flex justify-between items-end mb-8 border-b border-gray-100 pb-4">
           <div>
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 flex items-center gap-2 tracking-tight">
                Top Deals <Zap className="text-orange-500 fill-orange-500 animate-pulse" size={24}/>
              </h2>
              <p className="text-gray-500 text-sm mt-1.5 font-medium">Grab the best offers on premium equipment today.</p>
           </div>
           <a href="/products?is_top_deal=1" className="text-sm font-bold text-[#2F3293] hover:text-orange-600 flex items-center gap-1 transition-colors px-4 py-2 bg-slate-50 rounded-full hover:bg-orange-50">
              View All <ChevronRight size={16} strokeWidth={3} />
           </a>
        </div>

        {/* Slider Container */}
        <div ref={containerRef} className="flex overflow-x-auto gap-5 pb-6 scroll-smooth no-scrollbar -mx-2 px-2">
            
            {loading ? (
                Array(6).fill(0).map((_, i) => (
                    <div key={i} className="flex-shrink-0 w-[180px] md:w-[220px] flex flex-col gap-3 animate-pulse">
                        <div className="aspect-[4/3] w-full bg-gray-200 rounded-2xl"></div>
                        <div className="h-4 bg-gray-200 rounded w-3/4 mt-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                ))
            ) : products.length === 0 ? (
                <div className="w-full text-center py-12 text-gray-400 font-medium">No Top Deals Available Today.</div>
            ) : (
                products.map((item) => (
                    <div 
                        key={item.id} 
                        onClick={() => handleProductClick(item)} // ✅ Click Logic Added Here
                        className="
                            flex-shrink-0 
                            w-[180px] md:w-[220px] 
                            bg-white rounded-2xl 
                            border border-gray-100 
                            shadow-[0_2px_8px_rgba(0,0,0,0.04)] 
                            hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)] 
                            hover:-translate-y-1 
                            transition-all duration-300 
                            cursor-pointer 
                            overflow-hidden
                            group/card
                        "
                    >
                        {/* Image Container */}
                        <div className="relative aspect-[4/3] w-full bg-gray-50 overflow-hidden">
                            <img 
                                src={getImageUrl(item.image)} 
                                alt={item.name} 
                                loading="lazy"
                                className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700 ease-in-out" 
                            />
                            
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300"></div>

                            {/* Badge */}
                            <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg backdrop-blur-md bg-opacity-90">
                                <Zap size={10} fill="white" /> HOT
                            </div>
                        </div>
                        
                        {/* Info Section */}
                        <div className="p-4 flex flex-col gap-1.5">
                            {/* Price */}
                            <div className="flex items-center gap-2">
                                <span className="text-gray-900 font-black text-lg">
                                    ₹{Number(item.price).toLocaleString()}
                                </span>
                                <span className="text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded border border-green-100">
                                    Deal
                                </span>
                            </div>

                            {/* Name */}
                            <h3 className="text-sm font-bold text-gray-700 line-clamp-2 leading-snug h-10 group-hover/card:text-[#2F3293] transition-colors" title={item.name}>
                                {item.name}
                            </h3>

                            {/* Location */}
                            <div className="flex items-center gap-1 mt-1 text-gray-400 text-xs font-medium">
                                <MapPin size={12} />
                                <span className="truncate">{item.city || 'India'}</span>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>

        {/* Navigation Arrows */}
        <button onClick={() => slide('prev')} className="absolute -left-5 top-1/2 -translate-y-1/2 w-12 h-12 bg-white shadow-xl border border-gray-100 rounded-full flex items-center justify-center text-gray-700 opacity-0 group-hover:opacity-100 transition-all hover:bg-[#2F3293] hover:text-white hover:scale-110 z-20 hidden md:flex">
            <ChevronLeft size={24} strokeWidth={2.5} />
        </button>
        <button onClick={() => slide('next')} className="absolute -right-5 top-1/2 -translate-y-1/2 w-12 h-12 bg-white shadow-xl border border-gray-100 rounded-full flex items-center justify-center text-gray-700 opacity-0 group-hover:opacity-100 transition-all hover:bg-[#2F3293] hover:text-white hover:scale-110 z-20 hidden md:flex">
            <ChevronRight size={24} strokeWidth={2.5} />
        </button>

      </div>
    </div>
  );
};

export default TopDeals;