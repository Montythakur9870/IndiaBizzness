import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowRight } from 'lucide-react';

// Mock Data
const categoryData = {
  id: 'electronics',
  name: 'Consumer Electronics',
  description: 'Source top-quality electronics directly from manufacturers.',
  banner: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1200&q=80',
  subCategories: [
    { id: 'mobile', name: 'Mobile Phones', img: 'https://cdn-icons-png.flaticon.com/128/644/644458.png', count: '1,200+ Suppliers' },
    { id: 'laptops', name: 'Laptops & Notebooks', img: 'https://cdn-icons-png.flaticon.com/128/428/428001.png', count: '800+ Suppliers' },
    { id: 'cameras', name: 'Digital Cameras', img: 'https://cdn-icons-png.flaticon.com/128/2985/2985559.png', count: '500+ Suppliers' },
    { id: 'headphones', name: 'Headphones & Audio', img: 'https://cdn-icons-png.flaticon.com/128/2304/2304677.png', count: '2,000+ Suppliers' },
    { id: 'smartwatch', name: 'Smart Watches', img: 'https://cdn-icons-png.flaticon.com/128/5906/5906180.png', count: '950+ Suppliers' },
  ]
};

const SubCategoryListing = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      {/* --- Professional Hero Banner --- */}
      <div className="relative h-[240px] md:h-[300px] w-full overflow-hidden">
        <img src={categoryData.banner} alt={categoryData.name} className="w-full h-full object-cover" />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a1c52]/90 via-[#2F3293]/70 to-transparent flex flex-col justify-center px-6 md:px-20">
          <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="flex items-center gap-2 text-blue-100 text-xs md:text-sm font-medium mb-3">
                <span className="opacity-80">Home</span> <ChevronRight size={14} /> <span className="text-white">{categoryData.name}</span>
             </div>
             <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-2">{categoryData.name}</h1>
             <p className="text-blue-100 text-sm md:text-lg max-w-lg">{categoryData.description}</p>
          </div>
        </div>
      </div>

      {/* --- Subcategory Grid --- */}
      <div className="max-w-[1400px] mx-auto px-4 -mt-10 relative z-10">
        <div className="bg-white rounded-xl shadow-xl border border-gray-100 p-6 md:p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                Browse Categories <div className="h-1 flex-1 bg-gray-100 ml-4 rounded-full"></div>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {categoryData.subCategories.map((sub) => (
                <div 
                key={sub.id}
                onClick={() => navigate(`/category/${categoryId}/${sub.id}`)}
                className="group flex flex-col items-center p-5 rounded-xl border border-gray-100 bg-white hover:border-blue-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 cursor-pointer relative overflow-hidden"
                >
                    {/* Hover Decoration */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#2F3293] to-[#ff6a00] opacity-0 group-hover:opacity-100 transition-opacity"></div>

                    <div className="w-16 h-16 bg-blue-50/50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                        <img src={sub.img} alt={sub.name} className="w-9 h-9 object-contain drop-shadow-sm" />
                    </div>
                    <h3 className="font-bold text-slate-800 text-center group-hover:text-[#2F3293] transition-colors">{sub.name}</h3>
                    <span className="text-xs font-medium text-slate-400 mt-1 bg-slate-50 px-2 py-0.5 rounded-full">{sub.count}</span>
                    
                    <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity text-[#ff6a00] flex items-center text-xs font-bold gap-1">
                        Explore <ArrowRight size={12}/>
                    </div>
                </div>
            ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default SubCategoryListing;