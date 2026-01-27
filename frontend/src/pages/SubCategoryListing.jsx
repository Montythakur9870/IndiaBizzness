import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowRight, Loader2 } from 'lucide-react';
import { getCategoryById, getSubCategories, SERVER_URL } from '../service/api';

const SubCategoryListing = () => {
  const { categoryId } = useParams(); // Assuming URL is /category/:categoryId
  const navigate = useNavigate();

  const [category, setCategory] = useState(null);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper: Image URL
  const getImageUrl = (path) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `${SERVER_URL}/${path.replace(/\\/g, '/')}`;
  };

  useEffect(() => {
    fetchData();
  }, [categoryId]);

  const fetchData = async () => {
    setLoading(true);
    try {
        // 1. Fetch Category Details (Banner, Name)
        const catRes = await getCategoryById(categoryId);
        if (catRes.data.success) {
            setCategory(catRes.data.category);
        }

        // 2. Fetch Subcategories for this Category
        const subRes = await getSubCategories(1, '', categoryId);
        if (subRes.data.success) {
            setSubCategories(subRes.data.subCategories || []);
        }
    } catch (error) {
        console.error("Failed to load data", error);
    } finally {
        setLoading(false);
    }
  };

  if (loading) {
      return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={40}/></div>;
  }

  if (!category) {
      return <div className="min-h-screen flex items-center justify-center text-gray-500">Category not found</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      {/* --- Professional Hero Banner --- */}
      <div className="relative h-[240px] md:h-[300px] w-full overflow-hidden bg-slate-900">
        {category.image && (
            <img src={getImageUrl(category.image)} alt={category.name} className="w-full h-full object-cover opacity-60" />
        )}
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a1c52]/90 via-[#2F3293]/70 to-transparent flex flex-col justify-center px-6 md:px-20">
          <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="flex items-center gap-2 text-blue-100 text-xs md:text-sm font-medium mb-3">
                <span className="opacity-80 cursor-pointer" onClick={() => navigate('/')}>Home</span> 
                <ChevronRight size={14} /> 
                <span className="text-white">{category.name}</span>
             </div>
             <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-2">{category.name}</h1>
             <p className="text-blue-100 text-sm md:text-lg max-w-lg">{category.description || `Explore top suppliers for ${category.name}`}</p>
          </div>
        </div>
      </div>

      {/* --- Subcategory Grid --- */}
      <div className="max-w-[1400px] mx-auto px-4 -mt-10 relative z-10">
        <div className="bg-white rounded-xl shadow-xl border border-gray-100 p-6 md:p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                Browse Categories <div className="h-1 flex-1 bg-gray-100 ml-4 rounded-full"></div>
            </h2>

            {subCategories.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
                {subCategories.map((sub) => (
                    <div 
                    key={sub.id}
                    onClick={() => navigate(`/products?subcategory=${sub.id}`)} // Redirect to Product Listing
                    className="group flex flex-col items-center p-5 rounded-xl border border-gray-100 bg-white hover:border-blue-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 cursor-pointer relative overflow-hidden"
                    >
                        {/* Hover Decoration */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#2F3293] to-[#ff6a00] opacity-0 group-hover:opacity-100 transition-opacity"></div>

                        <div className="w-16 h-16 bg-blue-50/50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                            {sub.image ? (
                                <img src={getImageUrl(sub.image)} alt={sub.name} className="w-9 h-9 object-contain drop-shadow-sm" />
                            ) : (
                                <div className="text-2xl font-bold text-blue-200">{sub.name[0]}</div>
                            )}
                        </div>
                        <h3 className="font-bold text-slate-800 text-center group-hover:text-[#2F3293] transition-colors">{sub.name}</h3>
                        
                        <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity text-[#ff6a00] flex items-center text-xs font-bold gap-1">
                            Explore Products <ArrowRight size={12}/>
                        </div>
                    </div>
                ))}
                </div>
            ) : (
                <div className="text-center py-10 text-gray-400">No subcategories found in this category.</div>
            )}
        </div>
      </div>
    </div>
  );
};

export default SubCategoryListing;