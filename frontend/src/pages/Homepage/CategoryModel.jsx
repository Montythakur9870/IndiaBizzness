import React, { useState } from 'react';
import { X, Search, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Demo Data (Ensure this matches your real data structure)
const categoryData = [
  { 
    id: 'tools', 
    name: 'Tools & Hardware', 
    icon: 'https://cdn-icons-png.flaticon.com/128/2540/2540166.png',
    subCategories: [
      { name: 'Painting Tools', img: 'https://cdn-icons-png.flaticon.com/128/3565/3565576.png' },
      { name: 'Hand Tools', img: 'https://cdn-icons-png.flaticon.com/128/10476/10476085.png' },
      { name: 'Polishers', img: 'https://cdn-icons-png.flaticon.com/128/901/901693.png' },
      { name: 'Engravers', img: 'https://cdn-icons-png.flaticon.com/128/2906/2906880.png' },
      { name: 'Refrigeration', img: 'https://cdn-icons-png.flaticon.com/128/2362/2362363.png' },
      { name: 'Ammo Box', img: 'https://cdn-icons-png.flaticon.com/128/9651/9651792.png' },
      { name: 'Box Cutter', img: 'https://cdn-icons-png.flaticon.com/128/833/833633.png' },
      { name: 'Tie Machine', img: 'https://cdn-icons-png.flaticon.com/128/4062/4062916.png' },
      { name: 'Garden Tool', img: 'https://cdn-icons-png.flaticon.com/128/1518/1518965.png' },
      { name: 'Sawhorses', img: 'https://cdn-icons-png.flaticon.com/128/1669/1669371.png' },
      { name: 'Construction', img: 'https://cdn-icons-png.flaticon.com/128/3028/3028573.png' },
      { name: 'Electric Shear', img: 'https://cdn-icons-png.flaticon.com/128/2381/2381699.png' },
      { name: 'Welding', img: 'https://cdn-icons-png.flaticon.com/128/3133/3133096.png' },
      { name: 'Pumps', img: 'https://cdn-icons-png.flaticon.com/128/3419/3419082.png' },
    ]
  },
  { 
    id: 'apparel', 
    name: 'Apparel & Accessories', 
    icon: 'https://cdn-icons-png.flaticon.com/128/863/863684.png',
    subCategories: [
      { name: 'Men\'s Clothing', img: 'https://cdn-icons-png.flaticon.com/128/3531/3531849.png' },
      { name: 'Women\'s Clothing', img: 'https://cdn-icons-png.flaticon.com/128/2784/2784461.png' },
      { name: 'Sportswear', img: 'https://cdn-icons-png.flaticon.com/128/3043/3043913.png' },
      { name: 'Wedding', img: 'https://cdn-icons-png.flaticon.com/128/3656/3656845.png' },
      { name: 'Accessories', img: 'https://cdn-icons-png.flaticon.com/128/8871/8871465.png' },
    ]
  },
  { 
    id: 'electronics', 
    name: 'Consumer Electronics', 
    icon: 'https://cdn-icons-png.flaticon.com/128/2983/2983794.png',
    subCategories: [
      { name: 'Mobile Phones', img: 'https://cdn-icons-png.flaticon.com/128/644/644458.png' },
      { name: 'Laptops', img: 'https://cdn-icons-png.flaticon.com/128/428/428001.png' },
      { name: 'Cameras', img: 'https://cdn-icons-png.flaticon.com/128/2985/2985559.png' },
      { name: 'Headphones', img: 'https://cdn-icons-png.flaticon.com/128/2304/2304677.png' },
    ]
  },
  { id: 'sports', name: 'Sports & Entertainment', icon: 'https://cdn-icons-png.flaticon.com/128/252/252025.png', subCategories: [] },
  { id: 'beauty', name: 'Beauty', icon: 'https://cdn-icons-png.flaticon.com/128/3050/3050307.png', subCategories: [] },
  { id: 'jewelry', name: 'Jewelry & Watches', icon: 'https://cdn-icons-png.flaticon.com/128/873/873177.png', subCategories: [] },
  { id: 'home', name: 'Home & Garden', icon: 'https://cdn-icons-png.flaticon.com/128/2907/2907086.png', subCategories: [] },
  { id: 'shoes', name: 'Shoes & Accessories', icon: 'https://cdn-icons-png.flaticon.com/128/2742/2742674.png', subCategories: [] },
  { id: 'luggage', name: 'Luggage & Bags', icon: 'https://cdn-icons-png.flaticon.com/128/2965/2965300.png', subCategories: [] },
  { id: 'packaging', name: 'Packaging & Printing', icon: 'https://cdn-icons-png.flaticon.com/128/2946/2946187.png', subCategories: [] },
  { id: 'kids', name: 'Parents, Kids & Toys', icon: 'https://cdn-icons-png.flaticon.com/128/3081/3081329.png', subCategories: [] },
];


const CategoryModel = ({ isOpen, onClose }) => {
  const [activeCategory, setActiveCategory] = useState(categoryData[0] || {});
  const navigate = useNavigate();

  // Helper function to convert names to URL-friendly slugs
  // Example: "Tools & Hardware" -> "tools-hardware"
  const slugify = (text) => text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

  // 1. Handle Subcategory Click -> Go to Product Listing Page
  const handleSubCategoryClick = (subCatName) => {
      const mainCatSlug = slugify(activeCategory.name);
      const subCatSlug = slugify(subCatName);
      
      onClose(); // Close the drawer
      // Navigate to: /category/tools-hardware/hand-tools
      navigate(`/category/${mainCatSlug}/${subCatSlug}`);
  };

  // 2. Handle View All Click -> Go to Subcategory Listing Page
  const handleViewAllClick = (e) => {
      e.preventDefault();
      const mainCatSlug = slugify(activeCategory.name);
      
      onClose(); // Close the drawer
      // Navigate to: /category/tools-hardware
      navigate(`/category/${mainCatSlug}`);
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 z-[90] backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
        onClick={onClose}
      ></div>

      {/* Drawer Body */}
      <div className={`
          fixed top-0 left-0 h-full w-[95%] md:w-[900px] bg-white z-[100] shadow-2xl 
          transform transition-transform duration-300 ease-out flex flex-col
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 w-[70%]">
             <Search size={18} className="text-gray-500 mr-2" />
             <input 
               type="text" 
               placeholder="Search categories..." 
               className="bg-transparent outline-none text-sm w-full text-gray-700"
             />
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* === LEFT SIDEBAR (Main Categories) === */}
          <div className="w-[35%] md:w-[280px] h-full overflow-y-auto border-r border-gray-100 bg-gray-50/50 py-2 custom-scrollbar">
            {categoryData.map((cat) => (
              <div 
                key={cat.id}
                onClick={() => setActiveCategory(cat)}
                className={`
                  flex items-center justify-between px-4 py-3.5 cursor-pointer text-[13px] md:text-[14px] font-medium transition-all
                  ${activeCategory.id === cat.id 
                    ? 'bg-white border-l-4 border-[#ff6a00] text-[#ff6a00] shadow-sm' 
                    : 'text-gray-600 hover:bg-gray-100 hover:text-black'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  {/* Ensure icon exists before rendering */}
                  <img src={cat.icon} alt="" className="w-5 h-5 object-contain opacity-70" />
                  <span className="line-clamp-1">{cat.name}</span>
                </div>
                {activeCategory.id === cat.id && <ChevronRight size={16} />}
              </div>
            ))}
          </div>

          {/* === RIGHT PANEL (Subcategories Grid) === */}
          <div className="flex-1 h-full overflow-y-auto bg-white p-6 md:p-8 custom-scrollbar">
            
            {/* Title & View All Button */}
            <div className="mb-6 flex items-center justify-between">
               <h3 className="text-xl font-bold text-gray-800">{activeCategory.name}</h3>
               {/* ✅ Click 'View all' -> Redirect to Subcategory Listing */}
               <button onClick={handleViewAllClick} className="text-xs text-blue-600 hover:underline">View all</button>
            </div>

            {/* Grid */}
            {activeCategory.subCategories && activeCategory.subCategories.length > 0 ? (
               <div className="grid grid-cols-3 md:grid-cols-4 gap-y-8 gap-x-4">
                 {activeCategory.subCategories.map((sub, idx) => (
                   <div 
                     key={idx} 
                     // ✅ Click Subcategory -> Redirect to Product Listing
                     onClick={() => handleSubCategoryClick(sub.name)}
                     className="flex flex-col items-center group cursor-pointer"
                   >
                       {/* Circular Image Container */}
                       <div className="w-[70px] h-[70px] md:w-[85px] md:h-[85px] rounded-full bg-gray-50 flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-105 group-hover:shadow-md border border-transparent group-hover:border-gray-100">
                         <img src={sub.img} alt={sub.name} className="w-[45px] h-[45px] md:w-[55px] md:h-[55px] object-contain" />
                       </div>
                       {/* Text */}
                       <span className="text-[12px] md:text-[13px] text-gray-600 text-center leading-tight group-hover:text-[#ff6a00] font-medium px-2 line-clamp-2">
                         {sub.name}
                       </span>
                   </div>
                 ))}
               </div>
            ) : (
               <div className="flex flex-col items-center justify-center h-[50%] text-gray-400">
                 <span>Select a category to view items.</span>
               </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
};

export default CategoryModel;