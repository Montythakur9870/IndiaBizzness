import React, { useEffect, useState } from 'react';
import { Grid, ChevronDown, Loader2, Image as ImageIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getSubCategories, SERVER_URL } from '../../service/api'; 

const CategorySection = ({ onOpenDrawer }) => {
  const navigate = useNavigate();
  
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- Helper: Get Full Image URL ---
  const getFullUrl = (dbPath) => {
    if (!dbPath) return null;
    const cleanPath = dbPath.replace(/\\/g, '/');
    const finalPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
    
    if (finalPath.startsWith('http')) return finalPath;
    return `${SERVER_URL}/uploads/categoryimages/${finalPath.replace(/^\//, '')}`;
  };

  // --- Fetch Data ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Optimization Note: Ideally, pass params to API to filter is_top=1 and limit=20 on server side.
        const res = await getSubCategories(1, '', '', 'all');

        if (res.data.success) {
          const allSubs = res.data.subcategories || [];

          // Client-side filtering/sorting
          const topSubs = allSubs
            .filter(item => item.is_top === 1) 
            .sort((a, b) => b.id - a.id) 
            .slice(0, 20); 

          setSubCategories(topSubs);
        }
      } catch (error) {
        console.error("Error fetching home categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // --- Navigation Handler ---
  const handleCategoryClick = (item) => {
    const parentSlug = item.parent_category_slug || 'general'; 
    const subSlug = item.slug;

    if (subSlug) {
        navigate(`/product/${parentSlug}/${subSlug}`);
    } else {
        console.error("Invalid slug for navigation:", item);
    }
  };

  return (
    <div className="relative z-0 w-full px-3 md:px-6 pb-16">
      <div className="max-w-[1440px] mx-auto">
        
        {/* --- LOADING STATE --- */}
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <Loader2 className="animate-spin text-[#ff6a00]" size={40} />
          </div>
        ) : (
          <>
            {/* --- GRID LAYOUT --- */}
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-y-10 gap-x-4 pt-12">
              
              {subCategories.length > 0 ? (
                subCategories.map((cat) => (
                  <div 
                    key={cat.id} 
                    onClick={() => handleCategoryClick(cat)}
                    className="flex flex-col items-center group cursor-pointer"
                  >
                    {/* --- IMAGE CONTAINER --- */}
                    <div className="relative overflow-hidden transition-all duration-300 ease-out 
                      w-[75px] h-[75px] md:w-[85px] md:h-[85px] 
                      rounded-[24px] bg-white 
                      border border-gray-200 
                      shadow-[0_8px_20px_rgba(0,0,0,0.04)] 
                      group-hover:shadow-[0_10px_25px_rgba(255,106,0,0.25)] 
                      group-hover:border-[#ff6a00] 
                      group-hover:-translate-y-2"
                    >
                      {cat.image ? (
                        <img 
                          src={getFullUrl(cat.image)} 
                          alt={cat.name} 
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-110" 
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/100?text=Icon'; }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-50">
                            <ImageIcon className="text-gray-300 w-8 h-8" />
                        </div>
                      )}
                      
                      {/* Optional: Subtle Overlay on Hover */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
                    </div>
                    
                    {/* --- NAME LABEL --- */}
                    <span className="mt-3 px-1 text-center font-semibold text-gray-700 
                      text-[12px] md:text-[13px] leading-tight 
                      transition-colors duration-300 group-hover:text-[#ff6a00] 
                      line-clamp-2 max-w-[90%]"
                    >
                      {cat.name}
                    </span>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center text-gray-400 py-10 font-medium">
                  No top categories found.
                </div>
              )}
            </div>

            {/* --- VIEW ALL BUTTON --- */}
            <div className="flex justify-center mt-14">
              <button 
                onClick={onOpenDrawer}
                className="flex items-center gap-3 px-8 py-3.5 
                  bg-white border border-gray-200 rounded-full 
                  shadow-sm hover:shadow-lg hover:shadow-orange-100 
                  text-sm font-bold text-gray-700 
                  hover:border-[#ff6a00] hover:text-[#ff6a00] 
                  transition-all duration-300 transform active:scale-95 group"
              >
                <Grid size={18} className="group-hover:rotate-180 transition-transform duration-500"/>
                <span>View All Categories</span>
                <ChevronDown size={16} className="group-hover:translate-y-1 transition-transform"/>
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default CategorySection;