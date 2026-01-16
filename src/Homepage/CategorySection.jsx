import React from 'react';
import { Grid, ChevronDown } from 'lucide-react';
import { categoriesData } from '../Data/Categories';

const CategorySection = ({ onOpenDrawer }) => {
  
  // Logic: 
  // 1. Filter: Data me se purane 'action' buttons (like View All card inside array) remove kiye.
  // 2. Slice: Starting ki 20 categories uthayi taaki grid pura bhara dikhe (10 cols x 2 rows).
  const displayCategories = categoriesData
    .filter(cat => !cat.isAction) 
    .slice(0, 20); 

  return (
    <div className="relative z-0 w-full px-2 md:px-4 pb-12 bg-white">
      <div className="max-w-[1400px] mx-auto">
        
        {/* --- 1. CATEGORY GRID (Exactly 20 Items) --- */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-y-8 gap-x-2 md:gap-x-6 pt-10">
          {displayCategories.map((cat, index) => (
            <div 
              key={index} 
              // Ab yahan click krne par drawer open nahi hoga, sirf niche button se hoga (unless you want individual category click too)
              className="flex flex-col items-center group cursor-pointer"
            >
              {/* Image Circle */}
              <div className="w-14 h-14 md:w-[70px] md:h-[70px] rounded-[22px] bg-white shadow-sm border border-gray-100 flex items-center justify-center mb-2 md:mb-3 transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-lg group-hover:border-[#ff6a00]">
                <img 
                  src={cat.img} 
                  alt={cat.name} 
                  className="w-[35px] h-[35px] md:w-[45px] md:h-[45px] object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110" 
                />
              </div>
              
              {/* Name Label */}
              <span className="text-[11px] md:text-[13px] font-medium text-center text-gray-600 leading-tight transition-colors px-1 group-hover:text-[#ff6a00]">
                {cat.name}
              </span>
            </div>
          ))}
        </div>

        {/* --- 2. VIEW ALL BUTTON (Below Grid - Triggers Model) --- */}
        <div className="flex justify-center mt-12">
          <button 
            onClick={onOpenDrawer}
            className="flex items-center gap-2 px-8 py-3 bg-white border border-gray-300 rounded-full shadow-sm text-sm font-bold text-gray-700 hover:border-[#ff6a00] hover:text-[#ff6a00] hover:shadow-md transition-all duration-300 transform active:scale-95"
          >
            <Grid size={18} />
            View All Categories
            <ChevronDown size={16} />
          </button>
        </div>

      </div>
    </div>
  );
};

export default CategorySection;