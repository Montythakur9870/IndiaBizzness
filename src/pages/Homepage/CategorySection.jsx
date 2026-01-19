import React from 'react';
import { Grid, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { categoriesData } from '../../Data/Categories'; // Ensure path is correct

const CategorySection = ({ onOpenDrawer }) => {
  const navigate = useNavigate();

  // Helper to create URL friendly strings
  const slugify = (text) => text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

  // Filter & Slice data (Taking first 20 items)
  const displayCategories = categoriesData.slice(0, 20); 

  return (
    <div className="relative z-0 w-full px-2 md:px-4 pb-12 ">
      <div className="max-w-[1400px] mx-auto">
        
        {/* --- GRID --- */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-y-8 gap-x-2 md:gap-x-6 pt-10">
          {displayCategories.map((cat, index) => (
            <div 
              key={index} 
              onClick={() => navigate(`/category/${cat.mainCategory}/${slugify(cat.name)}`)}
              className="flex flex-col items-center group cursor-pointer"
            >
              {/* Image Circle - SIZES INCREASED */}
              <div className="w-[73px] h-[73px] md:w-[94px] md:h-[94px] rounded-[26px] bg-white shadow-sm border border-gray-100 flex items-center justify-center mb-2 md:mb-3 transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-lg group-hover:border-[#ff6a00]">
                <img 
                  src={cat.img} 
                  alt={cat.name} 
                  // Icons sized up proportionally
                  className="w-[55px] h-[55px] md:w-[65px] md:h-[65px] object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110" 
                />
              </div>
              
              {/* Name Label - TEXT SIZE ADJUSTED */}
              <span className="text-[12px] md:text-[14px] font-medium text-center text-gray-600 leading-tight transition-colors px-1 group-hover:text-[#ff6a00]">
                {cat.name}
              </span>
            </div>
          ))}
        </div>

        {/* --- VIEW ALL BUTTON --- */}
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