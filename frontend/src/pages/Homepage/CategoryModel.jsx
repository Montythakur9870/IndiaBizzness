import React, { useState, useEffect } from 'react';
import { X, Search, ChevronRight, ShoppingBag, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
    getCategories, 
    getSubCategories, 
    SERVER_URL 
} from '../../service/api'; 

const CategoryModel = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [loadingCats, setLoadingCats] = useState(false);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const getImageUrl = (path) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `${SERVER_URL}/${path.replace(/\\/g, '/')}`;
  };

  // 1. FETCH MAIN CATEGORIES
  useEffect(() => {
    if (isOpen) fetchCategories();
  }, [isOpen]);

  const fetchCategories = async () => {
    setLoadingCats(true);
    try {
        const res = await getCategories(1, '', 'all'); 
        if (res.data.success) {
            const cats = res.data.categories || [];
            setCategories(cats);
            if (cats.length > 0 && !activeCategory) setActiveCategory(cats[0]);
        }
    } catch (error) {
        console.error("Failed to load categories", error);
    } finally {
        setLoadingCats(false);
    }
  };

  // 2. FETCH SUB-CATEGORIES (Fixed Mapping)
  useEffect(() => {
    if (activeCategory?.id) {
        fetchSubCats(activeCategory.id);
    }
  }, [activeCategory]);

  const fetchSubCats = async (parentId) => {
    setLoadingSubs(true);
    try {
        // 'all' limit bhejna zaroori hai taki koi miss na ho
        const res = await getSubCategories(1, '', parentId, 'all');
        if (res.data.success) {
            // ✅ Fix: Back-end can return 'subcategories' or 'subCategories'
            const subData = res.data.subcategories || res.data.subCategories || [];
            setSubCategories(subData);
        }
    } catch (error) {
        console.error("Failed to load subcategories", error);
        setSubCategories([]);
    } finally {
        setLoadingSubs(false);
    }
  };

// CategoryModel.jsx के अंदर इस फंक्शन को अपडेट करें
const handleSubCategoryClick = (subCat) => {
    onClose();
    // subCat.id की जगह चेक करें क्या आपके डेटा में 'id' ही है
    const subId = subCat.id || subCat._id; 
    navigate(`/products?subcategory=${subId}`);
};
  const handleViewAllClick = (e) => {
      e.preventDefault();
      onClose();
      if(activeCategory) navigate(`/products?category=${activeCategory.id}`);
  };

  if (!isOpen) return null;

  // Filter categories based on search
  const filteredCats = categories.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className={`fixed inset-0 bg-black/60 z-[90] backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`} onClick={onClose}></div>

      <div className={`fixed top-0 left-0 h-full w-[95%] md:w-[900px] bg-white z-[100] shadow-2xl transform transition-transform duration-300 ease-out flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Search Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 w-[70%]">
             <Search size={18} className="text-gray-500 mr-2" />
             <input 
               type="text" 
               placeholder="Search categories..." 
               className="bg-transparent outline-none text-sm w-full text-gray-700"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition"><X size={24} /></button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left Sidebar */}
          <div className="w-[35%] md:w-[280px] h-full overflow-y-auto border-r border-gray-100 bg-gray-50/50 py-2">
            {loadingCats ? (
                <div className="flex justify-center p-10"><Loader2 className="animate-spin text-gray-400"/></div>
            ) : filteredCats.map((cat) => (
              <div 
                key={cat.id}
                onClick={() => setActiveCategory(cat)}
                className={`flex items-center justify-between px-4 py-3.5 cursor-pointer text-[13px] md:text-[14px] font-medium transition-all ${activeCategory?.id === cat.id ? 'bg-white border-l-4 border-[#ff6a00] text-[#ff6a00] shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-black'}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 flex items-center justify-center">
                      {cat.image ? <img src={getImageUrl(cat.image)} alt="" className="w-full h-full object-contain opacity-80" /> : <ShoppingBag size={16} className="text-gray-400"/>}
                  </div>
                  <span className="line-clamp-1">{cat.name}</span>
                </div>
                {activeCategory?.id === cat.id && <ChevronRight size={16} />}
              </div>
            ))}
          </div>

          {/* Right Panel */}
          <div className="flex-1 h-full overflow-y-auto bg-white p-6 md:p-8">
            <div className="mb-6 flex items-center justify-between">
               <h3 className="text-xl font-bold text-gray-800">{activeCategory?.name || 'Loading...'}</h3>
               <button onClick={handleViewAllClick} className="text-xs text-blue-600 hover:underline">View all</button>
            </div>

            {loadingSubs ? (
                <div className="flex justify-center h-40 items-center"><Loader2 className="animate-spin text-orange-500" size={32}/></div>
            ) : subCategories.length > 0 ? (
               <div className="grid grid-cols-3 md:grid-cols-4 gap-y-8 gap-x-4">
                 {subCategories.map((sub) => (
                   <div key={sub.id} onClick={() => handleSubCategoryClick(sub)} className="flex flex-col items-center group cursor-pointer">
                       <div className="w-[70px] h-[70px] md:w-[85px] md:h-[85px] rounded-full bg-gray-50 flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-105 group-hover:shadow-md border border-transparent group-hover:border-gray-100 overflow-hidden">
                         {sub.image ? <img src={getImageUrl(sub.image)} alt={sub.name} className="w-[45px] h-[45px] md:w-[55px] md:h-[55px] object-contain" /> : <ShoppingBag className="text-gray-300" size={24}/>}
                       </div>
                       <span className="text-[11px] md:text-[13px] text-gray-600 text-center leading-tight group-hover:text-[#ff6a00] font-medium px-1 line-clamp-2">{sub.name}</span>
                   </div>
                 ))}
               </div>
            ) : (
               <div className="flex flex-col items-center justify-center h-[50%] text-gray-400">
                 <ShoppingBag size={48} className="mb-3 opacity-20"/>
                 <span>No subcategories found for this category.</span>
               </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryModel;