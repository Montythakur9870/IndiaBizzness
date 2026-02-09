import React, { useState, useEffect, useMemo } from 'react';
import { X, Search, ArrowRight, LayoutGrid, Box, ChevronLeft, ChevronRight } from 'lucide-react';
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
  
  // Mobile specific state: controls whether to show subcategories or category list
  const [showSubsOnMobile, setShowSubsOnMobile] = useState(false);

  const getImageUrl = (imageName) => {
    if (!imageName) return null;
    return imageName.startsWith('http') ? imageName : `${SERVER_URL}/uploads/categoryimages/${imageName}`;
  };

  useEffect(() => {
    if (isOpen && categories.length === 0) {
        fetchCategories();
    }
    // Reset mobile view when modal closes
    if (!isOpen) setShowSubsOnMobile(false);
  }, [isOpen]);

  const fetchCategories = async () => {
    setLoadingCats(true);
    try {
        const res = await getCategories(1, '', 'all'); 
        if (res.data.success) {
            const cats = res.data.categories || [];
            setCategories(cats);
            if (cats.length > 0 && !activeCategory) {
                setActiveCategory(cats[0]);
            }
        }
    } catch (error) { console.error("Cat Fetch Error:", error); } 
    finally { setLoadingCats(false); }
  };

  useEffect(() => {
    if (activeCategory?.id) { 
        fetchSubCats(activeCategory.id); 
    }
  }, [activeCategory]);

  const fetchSubCats = async (categoryId) => {
    setLoadingSubs(true);
    setSubCategories([]); 
    try {
        const res = await getSubCategories(1, '', categoryId, 'all');
        if (res.data.success) { 
            const subs = res.data.subcategories || res.data.data || [];
            setSubCategories(subs); 
        }
    } catch (error) { 
        console.error("SubCat Fetch Error:", error);
        setSubCategories([]); 
    } 
    finally { setLoadingSubs(false); }
  };

  const handleCategoryClick = (cat) => {
      setActiveCategory(cat);
      // On mobile, switch view to subcategories when a category is tapped
      setShowSubsOnMobile(true);
  };

  const handleSubCategoryClick = (subCat) => {
    onClose();
    if(activeCategory && subCat) {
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
      {/* Backdrop */}
      <div className={`fixed inset-0 bg-slate-950/60 z-[90] backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`} onClick={onClose}></div>

      {/* Modal Container */}
      <div className={`fixed top-0 left-0 h-full w-full lg:w-[1100px] bg-white z-[100] shadow-2xl transform transition-transform duration-500 flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* --- Header --- */}
        <div className="flex items-center justify-between px-4 py-4 md:px-6 md:py-5 border-b border-slate-100 shrink-0 bg-white relative z-10">
          <div className="flex items-center gap-3 w-full max-w-md">
             {/* Back Button (Mobile Only) */}
             {showSubsOnMobile && (
                 <button onClick={() => setShowSubsOnMobile(false)} className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                     <ChevronLeft size={24} />
                 </button>
             )}
             <div className="bg-slate-50 rounded-xl px-3 py-2 md:px-4 md:py-2.5 flex items-center w-full focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all border border-slate-200">
                <Search size={18} className="text-slate-400 mr-2 md:mr-3" />
                <input 
                    type="text" 
                    placeholder="Find a category..." 
                    className="bg-transparent outline-none text-sm w-full font-semibold text-slate-700 placeholder:text-slate-400" 
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)} 
                />
             </div>
          </div>
          <button onClick={onClose} className="p-2 ml-2 bg-slate-50 hover:bg-red-50 hover:text-red-500 rounded-full text-slate-400 transition-all active:scale-95">
              <X size={24} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden relative">
          
          {/* --- Sidebar (Categories) --- */}
          {/* Hidden on mobile when subcategories are being viewed */}
          <div className={`
              ${showSubsOnMobile ? 'hidden' : 'flex'} 
              lg:flex w-full lg:w-[280px] h-full overflow-y-auto border-r border-slate-100 bg-slate-50 py-2 shrink-0
          `}>
            {loadingCats ? (
                <div className="p-4 w-full space-y-3">
                    {[1,2,3,4,5,6,7].map(i => <div key={i} className="h-12 bg-slate-200/50 rounded-xl animate-pulse"/>)}
                </div>
            ) : (
                <div className="w-full">
                    {filteredCats.map((cat) => (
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
                        <ChevronRight size={16} className={`${activeCategory?.id === cat.id ? 'text-indigo-500' : 'text-slate-300'} lg:block`} />
                      </div>
                    ))}
                </div>
            )}
          </div>

          {/* --- Main Content (SubCategories) --- */}
          {/* Hidden on mobile unless a category is selected */}
          <div className={`
              ${showSubsOnMobile ? 'flex' : 'hidden'} 
              lg:flex flex-1 flex-col h-full overflow-y-auto bg-white p-4 md:p-8 lg:p-10 scrollbar-thin
          `}>
            
            {/* Active Category Header */}
            {activeCategory && (
                <div className="mb-6 lg:mb-8 flex items-center justify-between border-b border-slate-100 pb-5 md:pb-6">
                   <div className="flex items-center gap-3 md:gap-5">
                       <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl overflow-hidden border border-slate-100 shadow-sm bg-white shrink-0 p-1">
                          {activeCategory.image ? (
                              <img src={getImageUrl(activeCategory.image)} className="w-full h-full object-cover rounded-xl" alt="hero"/>
                          ) : (
                              <div className="w-full h-full bg-indigo-50 flex items-center justify-center rounded-xl"><Box className="text-indigo-300" size={24}/></div>
                          )}
                       </div>
                       <div>
                           <h3 className="text-lg md:text-2xl font-black text-slate-900 capitalize leading-tight">{activeCategory.name}</h3>
                           <p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">{subCategories.length} Sub-categories</p>
                       </div>
                   </div>
                   <button onClick={handleViewAllClick} className="hidden sm:flex text-[10px] md:text-[11px] font-bold uppercase tracking-widest text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 md:px-6 md:py-3 rounded-xl transition-all items-center gap-2 shadow-lg shadow-indigo-200">
                       View All <ArrowRight size={14}/>
                   </button>
                </div>
            )}

            {/* Subcategories Grid */}
            {loadingSubs ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-6">
                   {[1,2,3,4,5,6,7,8].map(i => (
                       <div key={i} className="flex flex-col items-center gap-3">
                           <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-slate-100 animate-pulse"/>
                           <div className="h-4 w-16 md:w-20 bg-slate-100 rounded-md animate-pulse"/>
                       </div>
                   ))}
                </div>
            ) : subCategories.length > 0 ? (
               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-y-8 gap-x-4 md:gap-y-10 md:gap-x-6">
                 {subCategories.map((sub) => (
                   <div key={sub.id} onClick={() => handleSubCategoryClick(sub)} className="group flex flex-col items-center cursor-pointer">
                       <div className="w-20 h-20 sm:w-20 sm:h-20 md:w-22 md:h-22 rounded-full overflow-hidden border-2 md:border-4 border-white shadow-md md:shadow-lg group-hover:border-indigo-500 group-hover:shadow-xl transition-all duration-300 bg-slate-50 mb-3 md:mb-4 relative">
                           {sub.image ? (
                               <img 
                                   src={getImageUrl(sub.image)} 
                                   alt={sub.name} 
                                   className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                               />
                           ) : (
                               <div className="w-full h-full flex items-center justify-center text-slate-300"><Box size={28}/></div>
                           )}
                       </div>
                       <span className="text-[11px] md:text-[11px] text-center font-bold text-slate-600 group-hover:text-indigo-700 line-clamp-2 leading-tight px-1 transition-colors uppercase tracking-tight">
                         {sub.name}
                       </span>
                   </div>
                 ))}
               </div>
            ) : (
                <div className="h-64 flex flex-col items-center justify-center text-slate-300">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                        <Box size={32} md:size={40} strokeWidth={1.5} className="text-slate-300"/>
                    </div>
                    <span className="text-xs md:text-sm font-bold text-slate-400">No Subcategories Found</span>
                </div>
            )}

            {/* Mobile View All Button */}
            <div className="sm:hidden mt-10 pb-6">
                <button onClick={handleViewAllClick} className="w-full text-[11px] font-bold uppercase tracking-widest text-white bg-indigo-600 px-6 py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-200">
                    View All Products <ArrowRight size={14}/>
                </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryModel;