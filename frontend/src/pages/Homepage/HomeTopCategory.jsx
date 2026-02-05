import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowRight, MapPin, Send, Zap, Star, Sparkles, Loader2, ChevronRight, Layers 
} from "lucide-react";
import { SERVER_URL, getSubCategories, getAllProductsApi } from "../../service/api";

const CategoryShowcaseSection = ({ category }) => {
  const navigate = useNavigate();
  const [subCategories, setSubCategories] = useState([]);
  const [activeSubCatIdx, setActiveSubCatIdx] = useState(0);
  const [products, setProducts] = useState([]);
  const [prodLoading, setProdLoading] = useState(false);
  const [subsLoading, setSubsLoading] = useState(true);
  const [isParentMode, setIsParentMode] = useState(false);

  const PRODUCT_LIMIT = 8;

  // 🖼️ Helper: Get Image URL
  const getFullImageUrl = (imageName) => {
    if (!imageName) return "https://via.placeholder.com/400x300?text=No+Category+Image";
    return imageName.startsWith('http') ? imageName : `${SERVER_URL}/uploads/categoryimages/${imageName}`;
  };

  const getProImageUrl = (imgData) => {
    if (!imgData) return "https://via.placeholder.com/400x300?text=No+Image";
    let imageName = "";
    if (Array.isArray(imgData)) imageName = imgData[0];
    else if (typeof imgData === 'string') {
      if (imgData.startsWith('[')) {
        try { imageName = JSON.parse(imgData)[0]; } catch(e) { imageName = imgData; }
      } else { imageName = imgData; }
    }
    if (!imageName) return "https://via.placeholder.com/400x300?text=No+Image";
    if (imageName.startsWith('http')) return imageName;
    return `${SERVER_URL}/uploads/${imageName.replace(/\\/g, '/').replace(/^\//, '')}`;
  };

  // 1. Initial Fetch Logic
  useEffect(() => {
    const initData = async () => {
      const catId = category?.id || category?._id;
      if (!catId) return;

      setSubsLoading(true);
      try {
        const res = await getSubCategories(1, "", catId, "all");
        
        if (res.data.success) {
          const subs = res.data.subcategories || res.data.data || [];
          setSubCategories(subs);
          
          if (subs.length > 0) {
            // ✅ Case A: Subcategories Exist -> Load first subcategory products
            setIsParentMode(false);
            setActiveSubCatIdx(0);
            const firstSubId = subs[0].id || subs[0]._id;
            
            // 🔥 Universal Filter: Sending ALL variations to ensure backend catches it
            fetchProducts({ 
                sub_category_id: firstSubId, 
                subCategoryId: firstSubId, 
                subcategory: firstSubId 
            });
          } else {
            // ✅ Case B: No Subcategories -> Load Parent Category Products
            setIsParentMode(true);
            setActiveSubCatIdx(-1);
            fetchProducts({ 
                category_id: catId, 
                categoryId: catId, 
                category: catId 
            });
          }
        }
      } catch (err) {
        console.error("Data Init Error:", err);
      } finally {
        setSubsLoading(false);
      }
    };
    initData();
  }, [category]);

  // 2. Fetch Products
  const fetchProducts = async (filters) => {
    setProdLoading(true);
    setProducts([]); 
    try {
      const res = await getAllProductsApi(1, "", filters);
      
      if (res.data.success) {
        setProducts(res.data.products || []);
      }
    } catch (err) {
      console.error("Products Fetch Error:", err);
    } finally {
      setProdLoading(false);
    }
  };

  // 3. Handle Subcategory Click
  const handleSubClick = (index, subId) => {
    setActiveSubCatIdx(index);
    // 🔥 FIX: Sending multiple keys again on click
    fetchProducts({ 
        sub_category_id: subId, 
        subCategoryId: subId, 
        subcategory: subId 
    });
  };

  // Helper for Title
  const getCurrentSectionName = () => {
    if (isParentMode) return category?.name;
    return subCategories[activeSubCatIdx]?.name || "this section";
  };

  return (
    <section className="w-full py-6 md:py-10 bg-transparent">
      <div className="max-w-[1440px] mx-auto bg-white md:rounded-[32px] shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#2F3293]"></div>

        <div className="p-4 md:p-8">
          {/* HEADER */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-gray-50">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2F3293] flex items-center justify-center font-black text-xl shadow-sm border border-blue-100">
                {category?.name?.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
                  {category?.name}
                  <span className="bg-green-50 text-green-700 text-[10px] px-2 py-1 rounded-full border border-green-100 uppercase font-bold">Verified</span>
                </h2>
                <p className="text-[11px] text-slate-400 font-medium">
                   {isParentMode ? `Browsing all ${category?.name} products` : `Top categories in ${category?.name}`}
                </p>
              </div>
            </div>
            <button 
              onClick={() => navigate(`/category/${category.slug}`)}
              className="text-sm font-bold text-[#2F3293] hover:underline flex items-center gap-1 mt-2 md:mt-0"
            >
              See All <ArrowRight size={16} />
            </button>
          </div>

          <div className="flex flex-col lg:flex-row items-stretch gap-8">
            
            {/* --- LEFT SIDEBAR (Full Height) --- */}
            <div className="w-full lg:w-[280px] shrink-0 flex flex-col gap-4">
              
              {/* Category Image */}
              <div className="h-48 md:h-56 rounded-3xl overflow-hidden relative group shadow-md border border-slate-100 shrink-0">
                <img 
                  src={getFullImageUrl(category?.image)} 
                  alt={category?.name} 
                  className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700"
                  onError={(e) => { e.target.src = "https://via.placeholder.com/400x300?text=No+Image"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                   <p className="text-white font-bold text-lg">{category?.name}</p>
                </div>
              </div>

              {/* Subcategories Navigation (Takes remaining height) */}
              <div className="bg-slate-50 lg:rounded-[24px] border border-slate-100 p-2 flex flex-col flex-1 h-full">
                <div className="flex lg:flex-col overflow-x-auto gap-1 no-scrollbar flex-1">
                  {subsLoading ? (
                    <div className="p-4 flex justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={20}/></div>
                  ) : !isParentMode ? (
                    // ✅ Show Subcategory List
                    subCategories.slice(0, 8).map((sub, idx) => (
                      <button
                        key={sub.id || sub._id}
                        onClick={() => handleSubClick(idx, sub.id || sub._id)}
                        className={`whitespace-nowrap px-4 py-3 text-sm font-bold rounded-xl transition-all flex items-center justify-between group
                          ${activeSubCatIdx === idx 
                            ? "bg-[#2F3293] text-white shadow-md shadow-blue-900/20 lg:translate-x-1" 
                            : "text-slate-500 hover:bg-white hover:text-[#2F3293] hover:shadow-sm"}`}
                      >
                        <span className="truncate pr-2">{sub.name}</span>
                        <ChevronRight size={14} className={activeSubCatIdx === idx ? "opacity-100" : "opacity-0 lg:group-hover:opacity-100"} />
                      </button>
                    ))
                  ) : (
                    // ✅ Show 'All Products' Badge (No Subcategories)
                    <div className="flex flex-col items-center justify-center h-full min-h-[100px] text-center p-4">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-2">
                            <Layers size={20} className="text-[#2F3293]"/>
                        </div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Direct Listings</p>
                        <span className="text-[10px] text-slate-400">Showing all items in {category?.name}</span>
                    </div>
                  )}
                </div>
                
                {/* View More Button */}
                <button 
                  onClick={() => navigate(`/category/${category.slug}`)}
                  className="w-full mt-2 py-3 text-xs font-black text-[#2F3293] border-t border-slate-200 mt-auto text-center hover:bg-slate-100 uppercase tracking-wide rounded-b-xl"
                >
                  {isParentMode ? "View Category" : "View All Subcategories"}
                </button>
              </div>
            </div>

            {/* --- RIGHT PRODUCTS GRID --- */}
            <div className="flex-1 min-h-[400px]">
              {prodLoading ? (
                <div className="h-full flex flex-col items-center justify-center">
                  <Loader2 className="animate-spin text-[#2F3293]" size={32} />
                  <p className="text-xs mt-3 font-bold text-slate-400 uppercase tracking-widest">
                    Loading {getCurrentSectionName()}...
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-in fade-in zoom-in-95 duration-500 h-full content-start">
                  {products.length > 0 ? (
                    products.slice(0, PRODUCT_LIMIT).map((product) => (
                      <div 
                        key={product.id || product._id} 
                        // 🔥 Smart Link: Uses subcategory slug if available, else parent slug
                        onClick={() => navigate(`/product-details/${subCategories[activeSubCatIdx]?.slug || category?.slug || 'item'}/${product.slug}`)}
                        className="group bg-white rounded-[24px] border border-slate-100 hover:border-[#2F3293] hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden cursor-pointer h-full relative"
                      >
                        <div className="relative h-44 bg-slate-50 p-4 flex items-center justify-center overflow-hidden">
                          <img 
                            src={getProImageUrl(product.image || product.images)} 
                            alt={product.name} 
                            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-700 ease-out"
                            onError={(e) => { e.target.src = "https://via.placeholder.com/300?text=Product"; }}
                          />
                          <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                             <button className="w-full bg-[#2F3293] text-white text-[10px] font-bold py-2 rounded-xl flex items-center justify-center gap-1 shadow-lg hover:bg-[#1c1e61]">
                               <Send size={12} /> Get Quote
                             </button>
                          </div>
                        </div>

                        <div className="p-4 flex flex-col flex-1">
                          <h4 className="text-[13px] font-bold text-slate-800 line-clamp-2 mb-2 group-hover:text-[#2F3293] transition-colors leading-snug">
                            {product.name}
                          </h4>
                          <div className="flex items-center gap-1 text-slate-400 mb-3 bg-slate-50 w-fit px-2 py-0.5 rounded-md border border-slate-100">
                             <MapPin size={10} className="text-[#2F3293]" />
                             <span className="text-[10px] font-bold truncate max-w-[100px]">{product.city || "India"}</span>
                          </div>
                          <div className="mt-auto pt-3 border-t border-slate-50 flex items-center justify-between">
                            <span className="text-sm font-black text-[#2F3293]">
                              {product.price > 0 ? `₹${Number(product.price).toLocaleString()}` : "Ask Price"}
                            </span>
                            <div className="w-8 h-8 rounded-full bg-blue-50 text-[#2F3293] flex items-center justify-center">
                              <Zap size={14} className="fill-current" />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full h-full min-h-[300px] flex flex-col items-center justify-center border-2 border-dashed border-gray-100 rounded-[32px] bg-slate-50/30 px-6">
                      <Sparkles className="text-gray-200 mb-2" size={40} />
                      <p className="text-gray-400 text-sm font-bold uppercase tracking-widest text-center px-4">
                        No products listed in {getCurrentSectionName()} yet.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CategoryShowcaseSection;