// 🔥 FIX: Added useMemo to the import list
import React, { useState, useEffect, useMemo } from 'react';
import { X, Search, ArrowRight, LayoutGrid, Box, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCategories, getSubCategories, SERVER_URL } from '../../service/api'; 

const CategoryModel = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [loadingCats, setLoadingCats] = useState(false);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Image Helper
  const getImageUrl = (imageName) => {
    if (!imageName) return null;
    return imageName.startsWith('http') ? imageName : `${SERVER_URL}/uploads/categoryimages/${imageName}`;
  };

  // 1. Fetch Categories on Open
  useEffect(() => {
    if (isOpen && categories.length === 0) {
        fetchCategories();
    }
  }, [isOpen]);

  const fetchCategories = async () => {
    setLoadingCats(true);
    try {
        const res = await getCategories(1, '', 'all'); 
        if (res.data.success) {
            const cats = res.data.categories || [];
            setCategories(cats);
            // Default select first category if none selected
            if (cats.length > 0 && !activeCategory) {
                setActiveCategory(cats[0]);
            }
        }
    } catch (error) { console.error("Cat Fetch Error:", error); } 
    finally { setLoadingCats(false); }
  };

  // 2. Fetch SubCategories when Active Category Changes
  useEffect(() => {
    if (activeCategory?.id) { 
        fetchSubCats(activeCategory.id); 
    }
  }, [activeCategory]);

  const fetchSubCats = async (categoryId) => {
    setLoadingSubs(true);
    setSubCategories([]); // ✅ Clear previous data immediately to prevent "All Data" confusion
    try {
        // Note: Backend now accepts this ID correctly
        const res = await getSubCategories(1, '', categoryId, 'all');
        
        if (res.data.success) { 
            // Handle different API response structures
            const subs = res.data.subcategories || res.data.data || [];
            setSubCategories(subs); 
        }
    } catch (error) { 
        console.error("SubCat Fetch Error:", error);
        setSubCategories([]); 
    } 
    finally { setLoadingSubs(false); }
  };

  // Handlers
  const handleCategoryClick = (cat) => {
      if (activeCategory?.id !== cat.id) {
          setActiveCategory(cat);
      }
  };

  const handleSubCategoryClick = (subCat) => {
    onClose();
    if(activeCategory && subCat) {
        // Navigate using Slugs
        navigate(`/product/${activeCategory.slug}/${subCat.slug}`);
    }
  };

  const handleViewAllClick = () => {
      onClose();
      if(activeCategory) {
          navigate(`/category/${activeCategory.slug}`);
      }
  };

  const filteredCats = useMemo(() => {
    return categories.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [categories, searchTerm]);

  if (!isOpen) return null;

  return (
    <>
      <div className={`fixed inset-0 bg-slate-950/60 z-[90] backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`} onClick={onClose}></div>

      <div className={`fixed top-0 left-0 h-full w-full lg:w-[1100px] bg-white z-[100] shadow-2xl transform transition-transform duration-500 flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* --- Header --- */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 shrink-0 bg-white relative z-10">
          <div className="flex items-center gap-4 w-full max-w-md">
             <div className="bg-slate-50 rounded-xl px-4 py-2.5 flex items-center w-full focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all border border-slate-200">
                <Search size={18} className="text-slate-400 mr-3" />
                <input 
                    type="text" 
                    placeholder="Find a category..." 
                    className="bg-transparent outline-none text-sm w-full font-semibold text-slate-700 placeholder:text-slate-400" 
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)} 
                />
             </div>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-50 hover:bg-red-50 hover:text-red-500 rounded-full text-slate-400 transition-all active:scale-95">
              <X size={24} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          
          {/* --- Sidebar (Categories) --- */}
          <div className="w-[30%] sm:w-[280px] h-full overflow-y-auto border-r border-slate-100 bg-slate-50 py-2">
            {loadingCats ? (
                <div className="p-4 space-y-3">
                    {[1,2,3,4,5].map(i => <div key={i} className="h-12 bg-slate-200/50 rounded-xl animate-pulse"/>)}
                </div>
            ) : filteredCats.map((cat) => (
              <div 
                key={cat.id} 
                onClick={() => handleCategoryClick(cat)} 
                className={`group flex items-center justify-between mx-3 px-4 py-3.5 rounded-xl cursor-pointer transition-all mb-1 ${activeCategory?.id === cat.id ? 'bg-white shadow-sm text-indigo-700 border border-indigo-100' : 'text-slate-600 hover:bg-white hover:text-slate-900 border border-transparent'}`}
              >
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg overflow-hidden shrink-0 flex items-center justify-center ${activeCategory?.id === cat.id ? 'bg-indigo-50' : 'bg-white border border-slate-200'}`}>
                        {cat.image ? <img src={getImageUrl(cat.image)} className="w-full h-full object-cover" alt={cat.name} /> : <LayoutGrid size={14} className="opacity-50"/>}
                    </div>
                    <span className="text-[13px] font-bold line-clamp-1">{cat.name}</span>
                </div>
                {activeCategory?.id === cat.id && <ChevronRight size={16} className="text-indigo-500"/>}
              </div>
            ))}
          </div>

          {/* --- Main Content (SubCategories) --- */}
          <div className="flex-1 h-full overflow-y-auto bg-white p-6 md:p-10 scrollbar-thin">
            
            {/* Active Category Header */}
            {activeCategory && (
                <div className="mb-8 flex items-center justify-between border-b border-slate-100 pb-6">
                   <div className="flex items-center gap-5">
                       <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-100 shadow-sm bg-white shrink-0 p-1">
                          {activeCategory.image ? (
                              <img src={getImageUrl(activeCategory.image)} className="w-full h-full object-cover rounded-xl" alt="hero"/>
                          ) : (
                              <div className="w-full h-full bg-indigo-50 flex items-center justify-center rounded-xl"><Box className="text-indigo-300"/></div>
                          )}
                       </div>
                       <div>
                           <h3 className="text-2xl font-black text-slate-900 capitalize leading-tight">{activeCategory.name}</h3>
                           <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">{subCategories.length} Sub-categories Available</p>
                       </div>
                   </div>
                   <button onClick={handleViewAllClick} className="hidden sm:flex text-[11px] font-bold uppercase tracking-widest text-white bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl transition-all items-center gap-2 shadow-lg shadow-indigo-200">
                       View All <ArrowRight size={14}/>
                   </button>
                </div>
            )}

            {/* Subcategories Grid */}
            {loadingSubs ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                   {[1,2,3,4,5,6].map(i => (
                       <div key={i} className="flex flex-col items-center gap-3">
                           <div className="w-24 h-24 rounded-full bg-slate-100 animate-pulse"/>
                           <div className="h-4 w-20 bg-slate-100 rounded-md animate-pulse"/>
                       </div>
                   ))}
                </div>
            ) : subCategories.length > 0 ? (
               <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-y-10 gap-x-6">
                 {subCategories.map((sub) => (
                   <div key={sub.id} onClick={() => handleSubCategoryClick(sub)} className="group flex flex-col items-center cursor-pointer">
                       {/* Circle Image with Hover Effect */}
                       <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-lg group-hover:border-indigo-500 group-hover:shadow-2xl group-hover:shadow-indigo-500/20 transition-all duration-300 bg-slate-50 mb-4 relative">
                           {sub.image ? (
                               <img 
                                   src={getImageUrl(sub.image)} 
                                   alt={sub.name} 
                                   className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                               />
                           ) : (
                               <div className="w-full h-full flex items-center justify-center text-slate-300"><Box size={32}/></div>
                           )}
                       </div>
                       
                       {/* Text */}
                       <span className="text-[13px] text-center font-bold text-slate-600 group-hover:text-indigo-700 line-clamp-2 leading-tight px-2 transition-colors">
                         {sub.name}
                       </span>
                   </div>
                 ))}
               </div>
            ) : (
                <div className="h-64 flex flex-col items-center justify-center text-slate-300">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                        <Box size={40} strokeWidth={1.5} className="text-slate-300"/>
                    </div>
                    <span className="text-sm font-bold text-slate-400">No Subcategories Found</span>
                </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryModel;