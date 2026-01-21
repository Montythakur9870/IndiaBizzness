import React, { useState, useEffect } from "react";
import { 
  ArrowRight, 
  ChevronRight, 
  MapPin, 
  Send, 
  Zap, 
  Star, 
  Sparkles, 
  Filter 
} from "lucide-react";

const CategoryShowcase = ({ data }) => {
  const [activeSubCat, setActiveSubCat] = useState(0);
  const [animateGrid, setAnimateGrid] = useState(false);

  // --- CONFIGURATION ---
  const PRODUCT_LIMIT = 8;
  const activeData = data.subcategories[activeSubCat];
  // Ensure we have an array to map, even if empty
  const products = activeData?.products?.slice(0, PRODUCT_LIMIT) || [];

  // Trigger animation reset on category change
  useEffect(() => {
    setAnimateGrid(true);
    const timer = setTimeout(() => setAnimateGrid(false), 500);
    return () => clearTimeout(timer);
  }, [activeSubCat]);

  return (
    <section className="w-full py-8 md:py-12 bg-gray-50/50">
      
      {/* Main Island Container */}
      <div className="max-w-[1440px] mx-auto bg-white md:rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-y md:border border-white/60 relative overflow-hidden">
        
        {/* Top Decorative Line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2F3293] via-[#484fd6] to-transparent opacity-90"></div>

        <div className="p-4 md:p-6 lg:p-8">
          
          {/* --- HEADER --- */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 md:mb-8 pb-4 border-b border-dashed border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-blue-50 text-[#2F3293] flex items-center justify-center shadow-inner shrink-0">
                <span className="text-xl md:text-2xl font-black">{data.title.charAt(0)}</span>
              </div>
              <div>
                <h2 className="text-xl md:text-3xl font-extrabold text-slate-800 tracking-tight flex flex-wrap items-center gap-2 md:gap-3">
                  {data.title}
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-bold uppercase border border-green-200">
                    <Star size={10} className="fill-current" /> Verified
                  </span>
                </h2>
                <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
                  Premium collection from verified suppliers
                </p>
              </div>
            </div>
            
            {/* Mobile: Hidden, Desktop: Visible 'View All' */}
            <button className="hidden md:flex group items-center gap-2 text-sm font-bold text-slate-600 hover:text-[#2F3293] transition-colors border border-gray-200 px-5 py-2.5 rounded-full hover:border-[#2F3293] bg-white">
              View All
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 items-stretch">
            
            {/* --- LEFT SIDEBAR (Desktop: Card, Mobile: Scrollable Tabs) --- */}
            <div className="w-full lg:w-[280px] flex-shrink-0 flex flex-col gap-4">
              
              {/* Desktop Banner Image (Hidden on Mobile to save space) */}
              <div className="hidden lg:block h-32 rounded-2xl overflow-hidden relative shadow-md group cursor-pointer">
                 <img 
                    src={activeData?.image || "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=400&q=80"} 
                    alt="Category" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2F3293]/90 via-transparent to-transparent flex items-end p-4">
                    <span className="text-white font-bold text-lg leading-none">
                      {activeData?.name}
                    </span>
                  </div>
              </div>

              {/* Navigation List */}
              <div className="bg-white lg:rounded-2xl lg:border lg:border-gray-100 lg:shadow-sm p-1 lg:p-2">
                {/* Mobile: Horizontal Scroll | Desktop: Vertical List */}
                <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-2 pb-2 lg:pb-0 no-scrollbar scroll-smooth">
                   {data.subcategories.map((sub, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveSubCat(index)}
                      className={`
                        whitespace-nowrap flex-shrink-0 px-4 py-2.5 lg:py-3 text-[13px] font-bold rounded-full lg:rounded-xl transition-all duration-300 flex items-center justify-between group relative overflow-hidden
                        ${activeSubCat === index 
                          ? "bg-[#2F3293] text-white shadow-lg shadow-blue-900/20 lg:translate-x-1" 
                          : "bg-gray-50 lg:bg-transparent text-slate-500 hover:bg-blue-50 hover:text-[#2F3293]"
                        }
                      `}
                    >
                      <span className="relative z-10">{sub.name}</span>
                      {/* Active Indicator Dot (Desktop Only) */}
                      {activeSubCat === index && (
                        <div className="hidden lg:block w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* --- RIGHT GRID (Products) --- */}
            <div className="flex-1 flex flex-col h-full min-h-[400px]">
              
              {/* Product Grid with Key-based Animation */}
              <div 
                key={activeSubCat} // CRITICAL: Forces React to re-trigger animation on change
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 animate-fade-in-up"
              >
                {products.map((product, idx) => (
                  <div 
                    key={idx} 
                    className="group bg-white rounded-xl md:rounded-2xl border border-gray-100 hover:border-[#2F3293] hover:shadow-[0_8px_25px_-5px_rgba(47,50,147,0.15)] transition-all duration-300 flex flex-col overflow-hidden relative z-10 h-full"
                    style={{ animationDelay: `${idx * 50}ms` }} // Staggered animation effect
                  >
                    
                    {/* Image Area */}
                    <div className="relative h-32 md:h-44 bg-gray-50 p-3 md:p-5 overflow-hidden flex items-center justify-center">
                      <img 
                        src={product.img} 
                        alt={product.name} 
                        className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
                      />
                      
                      {/* Desktop Hover Button / Mobile Always Visible Action */}
                      <div className="absolute inset-x-0 bottom-0 p-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                        <button className="w-full bg-[#2F3293] text-white text-[10px] md:text-xs font-bold py-2 rounded-lg shadow-lg flex items-center justify-center gap-1.5 hover:bg-[#1e2066]">
                          <Send size={12} /> <span className="hidden md:inline">Get Quote</span> <span className="md:hidden">Quote</span>
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-3 md:p-4 flex flex-col flex-1">
                      <h4 className="text-xs md:text-[13px] font-bold text-slate-800 leading-snug line-clamp-2 mb-1 group-hover:text-[#2F3293] transition-colors">
                        {product.name}
                      </h4>
                      
                      <div className="flex items-center gap-1 mb-2">
                        <MapPin size={10} className="text-slate-400" />
                        <span className="text-[10px] text-slate-400 font-medium truncate">New Delhi</span>
                      </div>

                      {/* Spacer */}
                      <div className="flex-1"></div>

                      <div className="pt-2 md:pt-3 border-t border-gray-50 flex items-center justify-between mt-auto">
                        <span className="text-xs md:text-sm font-extrabold text-slate-900">{product.price}</span>
                        <div className="w-6 h-6 md:w-7 md:h-7 rounded-full bg-blue-50 text-[#2F3293] flex items-center justify-center opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                            <Zap size={12} className="fill-current" />
                        </div>
                      </div>
                    </div>

                  </div>
                ))}

                {/* Coming Soon Fillers (If less than 8 products) */}
                {products.length < PRODUCT_LIMIT && Array.from({ length: PRODUCT_LIMIT - products.length }).map((_, i) => (
                   <div key={`empty-${i}`} className="hidden md:flex rounded-2xl border border-dashed border-gray-200 flex-col items-center justify-center h-full bg-gray-50/30 min-h-[200px]">
                      <span className="text-gray-300 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                        <Sparkles size={14} /> Soon
                      </span>
                   </div>
                ))}
              </div>
              
              {/* Mobile Only View All Button (At bottom) */}
              <button className="md:hidden w-full mt-6 py-3 text-sm font-bold text-[#2F3293] bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center gap-2">
                View All Products <ArrowRight size={16} />
              </button>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CategoryShowcase;