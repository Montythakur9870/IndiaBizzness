import React, { useState } from "react";
import { ArrowRight, ChevronRight, MapPin, Send, Zap, Star, Sparkles } from "lucide-react";

const CategoryShowcase = ({ data }) => {
  const [activeSubCat, setActiveSubCat] = useState(0);

  // --- CONFIGURATION ---
  const PRODUCT_LIMIT = 8; // 4 Columns x 2 Rows
  const SIDEBAR_LIMIT = 9; // Show only 9 items initially to match grid height
  
  const activeData = data.subcategories[activeSubCat];
  const products = activeData?.products?.slice(0, PRODUCT_LIMIT) || [];

  return (
    <section className="w-full py-10 bg-gray-50/50">
      
      {/* Main Island Container */}
      <div className="max-w-[1440px] mx-auto bg-white rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 relative overflow-hidden">
        
        {/* Top Decorative Line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary to-transparent opacity-90"></div>

        <div className="p-6 lg:p-8">
          
          {/* --- HEADER --- */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-dashed border-gray-100">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-orange-50 text-[#ff6a00] flex items-center justify-center shadow-inner">
                <span className="text-2xl font-black">{data.title.charAt(0)}</span>
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
                  {data.title}
                  <span className="hidden sm:flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-bold uppercase border border-green-200">
                    <Star size={10} className="fill-current" /> Verified
                  </span>
                </h2>
                <p className="text-sm text-slate-500 font-medium mt-1">
                  Premium collection from verified suppliers
                </p>
              </div>
            </div>
            <button className="mt-4 md:mt-0 group flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-[#ff6a00] transition-colors border border-gray-200 px-5 py-2.5 rounded-full hover:border-[#ff6a00] bg-white">
              View All
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="flex flex-col lg:flex-row gap-6 items-stretch">
            <div className="w-full lg:w-[280px] flex-shrink-0 flex flex-col">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] h-full flex flex-col overflow-hidden relative z-10">
                
                {/* Banner Image */}
                <div className="h-32 m-2 rounded-xl overflow-hidden relative shadow-sm group cursor-pointer flex-shrink-0">
                  <img 
                    src={activeData?.image || "https://via.placeholder.com/300"} 
                    alt="Category" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent flex items-end p-3">
                    <span className="text-white font-bold text-lg leading-none shadow-black drop-shadow-md">
                      {activeData?.name}
                    </span>
                  </div>
                </div>

                {/* List Container (Flex-1 fills remaining height) */}
                <div className="p-2 flex-1 flex flex-col gap-1">
                  {data.subcategories.slice(0, SIDEBAR_LIMIT).map((sub, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveSubCat(index)}
                      className={`
                        w-full text-left px-4 py-3 text-[13px] font-bold rounded-xl flex items-center justify-between transition-all duration-200
                        ${activeSubCat === index 
                          ? "bg-orange-50 text-[#ff6a00] border border-orange-100 shadow-sm translate-x-1" 
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 border border-transparent"
                        }
                      `}
                    >
                      <span className="truncate">{sub.name}</span>
                      {activeSubCat === index && (
                        <div className="w-1.5 h-1.5 rounded-full bg-[#ff6a00]"></div>
                      )}
                    </button>
                  ))}

                  {/* Empty Space Filler (Pushes 'View All' to bottom if list is short) */}
                  <div className="flex-1"></div>

                  {/* View More Button (Only if items > limit) */}
                  {data.subcategories.length > SIDEBAR_LIMIT && (
                    <div className="pt-2 mt-2 border-t border-dashed border-gray-100">
                        <button className="w-full py-2 text-xs font-bold text-slate-400 hover:text-[#ff6a00] hover:bg-orange-50 rounded-lg transition-colors flex items-center justify-center gap-1 uppercase tracking-wide">
                            View All Categories <ChevronRight size={12} />
                        </button>
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* --- 2. RIGHT GRID (Equal Height) --- */}
            <div className="flex-1 flex flex-col h-full">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 h-full">
                {products.map((product, idx) => (
                  <div 
                    key={idx} 
                    className="group bg-white rounded-2xl border border-gray-100 hover:border-primary hover:shadow-[0_8px_25px_-5px_rgba(255,106,0,0.15)] transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1 relative z-10 h-full"
                  >
                    
                    {/* Image */}
                    <div className="relative h-40 bg-gray-50 p-4 overflow-hidden">
                      <img 
                        src={product.img} 
                        alt={product.name} 
                        className="w-full h-full object-fit mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
                      />
                      {/* Hover Button */}
                      <div className="absolute inset-x-0 bottom-3 flex justify-center translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                        <button className="bg-primary hover:bg-[#484fd6] text-white text-[10px] font-bold py-2 px-4 rounded-full shadow-lg flex items-center gap-1">
                          <Send size={10} /> Get Quote
                        </button>
                      </div>
                    </div>

                    {/* Content (Flex-1 ensures footer stays at bottom) */}
                    <div className="p-4 flex flex-col flex-1">
                      <h4 className="text-[13px] font-bold text-slate-800 leading-snug line-clamp-2 mb-1 group-hover:text-primary transition-colors">
                        {product.name}
                      </h4>
                      <div className="flex items-center gap-1 mb-2">
                        <MapPin size={10} className="text-slate-400" />
                        <span className="text-[10px] text-slate-400 font-medium truncate">New Delhi</span>
                      </div>

                      {/* Spacer to push price down */}
                      <div className="flex-1"></div>

                      <div className="pt-3 border-t border-gray-50 flex items-center justify-between mt-auto">
                        <span className="text-sm font-extrabold text-slate-900">{product.price}</span>
                        <div className="w-7 h-7 rounded-full bg-orange-50 text-[#ff6a00] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Zap size={12} className="fill-current" />
                        </div>
                      </div>
                    </div>

                  </div>
                ))}

                {/* Fillers to maintain height if products < 8 */}
                {products.length < PRODUCT_LIMIT && Array.from({ length: PRODUCT_LIMIT - products.length }).map((_, i) => (
                   <div key={`empty-${i}`} className="rounded-2xl border border-dashed border-gray-200 flex flex-col items-center justify-center h-full bg-gray-50/30 min-h-[260px]">
                      <span className="text-gray-300 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                        <Sparkles size={14} /> Coming Soon
                      </span>
                   </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default CategoryShowcase;