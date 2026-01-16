import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, ChevronLeft, Star, Shirt, Headphones, Trophy, Gem, Home, Footprints, Briefcase, Printer, Baby } from 'lucide-react';

// --- DATA: Left Sidebar Categories ---
const heroCategories = [
  { id: '1', name: 'Categories for you', icon: <Star size={18} /> },
  { id: '2', name: 'Apparel & Accessories', icon: <Shirt size={18} /> },
  { id: '3', name: 'Consumer Electronics', icon: <Headphones size={18} /> },
  { id: '4', name: 'Sports & Entertainment', icon: <Trophy size={18} /> },
  { id: '5', name: 'Jewelry, Eyewear', icon: <Gem size={18} /> },
  { id: '6', name: 'Home & Garden', icon: <Home size={18} /> },
  { id: '7', name: 'Shoes & Accessories', icon: <Footprints size={18} /> },
  { id: '8', name: 'Luggage, Bags & Cases', icon: <Briefcase size={18} /> },
  { id: '9', name: 'Packaging & Printing', icon: <Printer size={18} /> },
  { id: '10', name: 'Parents, Kids & Toys', icon: <Baby size={18} /> },
];

// --- DATA: Middle Section (Frequently Searched) ---
const trendingItems = [
  {
    id: 1,
    category: "Smart Watches",
    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=400&q=80",
    bg: "bg-gray-50"
  },
  {
    id: 2,
    category: "Electric Motorcycles",
    image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=400&q=80",
    bg: "bg-gray-50"
  },
  {
    id: 3,
    category: "New Energy Vehicles",
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=400&q=80",
    bg: "bg-gray-50"
  },
  {
    id: 4,
    category: "Gaming Consoles",
    image: "https://images.unsplash.com/photo-1486401899868-0e435ed85128?auto=format&fit=crop&w=400&q=80",
    bg: "bg-gray-50"
  },
  {
    id: 5,
    category: "Industrial Machinery",
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=400&q=80",
    bg: "bg-gray-50"
  },
  {
    id: 6,
    category: "Luxury Furniture",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80",
    bg: "bg-gray-50"
  }
];

// --- DATA: Right Section (Banners) ---
const promoBanners = [
  {
    id: 1,
    title: "Super December exclusives",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
    bgColor: "bg-pink-50",
    textColor: "text-pink-900",
    btnColor: "bg-pink-700 hover:bg-pink-800"
  },
  {
    id: 2,
    title: "B2B Factory Direct",
    image: "https://images.unsplash.com/photo-1565514020176-db8b3432070e?auto=format&fit=crop&w=600&q=80",
    bgColor: "bg-blue-50",
    textColor: "text-blue-900",
    btnColor: "bg-blue-600 hover:bg-blue-700"
  },
  {
    id: 3,
    title: "Tech Week Sale",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80",
    bgColor: "bg-purple-50",
    textColor: "text-purple-900",
    btnColor: "bg-purple-600 hover:bg-purple-700"
  }
];

const HeroSection = ({ onOpenDrawer }) => {
  // --- STATES ---
  // Middle Slider State
  const [middleIndex, setMiddleIndex] = useState(0);
  const itemsPerView = 2; // Show 2 items at a time in middle slider on desktop
  const maxMiddleIndex = Math.ceil(trendingItems.length / itemsPerView) - 1;

  // Right Slider State
  const [bannerIndex, setBannerIndex] = useState(0);

  // --- AUTO SLIDE LOGIC (Right Banner) ---
  useEffect(() => {
    const timer = setInterval(() => {
      setBannerIndex((prev) => (prev === promoBanners.length - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // --- HANDLERS ---
  const slideMiddle = (direction) => {
    if (direction === 'next') {
      setMiddleIndex((prev) => (prev >= maxMiddleIndex ? 0 : prev + 1));
    } else {
      setMiddleIndex((prev) => (prev <= 0 ? maxMiddleIndex : prev - 1));
    }
  };

  return (
    <div className="w-full bg-transparent py-6 px-0 md:px-4">
      <div className="max-w-[1400px] mx-auto">
        
        {/* === GRID LAYOUT: 12 Columns === */}
        {/* Mobile: Stacked | Desktop: 3 Columns (Left: 2.5, Middle: 6.5, Right: 3) */}
        <div className="flex flex-col lg:flex-row gap-4 h-auto lg:h-[420px]">

          {/* ================= 1. LEFT SIDEBAR (Categories) ================= */}
          {/* Hidden on mobile, matches Screenshot 1 */}
          <div className="hidden lg:flex flex-col w-[260px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden shrink-0">
            <div className="flex-1 overflow-y-auto py-2 no-scrollbar">
              {heroCategories.map((cat) => (
                <div 
                  key={cat.id} 
                  onClick={onOpenDrawer}
                  className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-50 cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-3 text-gray-600 group-hover:text-black font-medium text-[13px]">
                    <span className="text-gray-400 group-hover:text-[#ff6a00]">{cat.icon}</span>
                    <span className="truncate">{cat.name}</span>
                  </div>
                  <ChevronRight size={14} className="text-gray-300 group-hover:text-gray-600" />
                </div>
              ))}
            </div>
            
            {/* "View All" Button Fixed at Bottom */}
            <div className="p-2 border-t border-gray-100">
               <button 
                 onClick={onOpenDrawer}
                 className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-full text-xs font-bold transition-all"
               >
                 View all <ChevronRight size={12} />
               </button>
            </div>
          </div>


          {/* ================= 2. MIDDLE SECTION (Frequently Searched Slider) ================= */}
          {/* Matches "Frequently searched" cards in Screenshot 3 */}
          <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-w-0">
            
            {/* Header */}
            <div className="p-4 md:p-5 border-b border-gray-50 flex justify-between items-center">
               <div>
                  <h3 className="text-lg font-bold text-gray-800">Frequently searched</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Popular manufacturing leads</p>
               </div>
               {/* Custom Arrows */}
               <div className="flex gap-2">
                  <button onClick={() => slideMiddle('prev')} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition">
                     <ChevronLeft size={16} />
                  </button>
                  <button onClick={() => slideMiddle('next')} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition">
                     <ChevronRight size={16} />
                  </button>
               </div>
            </div>

            {/* Slider Content */}
            <div className="flex-1 relative p-4 group">
               <div className="w-full h-full overflow-hidden">
                  <div 
                    className="flex h-full transition-transform duration-500 ease-out"
                    style={{ transform: `translateX(-${middleIndex * 100}%)` }}
                  >
                    {/* Create groups of items based on view size */}
                    {Array.from({ length: Math.ceil(trendingItems.length / itemsPerView) }).map((_, groupIndex) => (
                       <div key={groupIndex} className="min-w-full h-full flex gap-4">
                          {trendingItems.slice(groupIndex * itemsPerView, (groupIndex * itemsPerView) + itemsPerView).map((item) => (
                             <div key={item.id} className="flex-1 bg-gray-50 rounded-xl p-4 flex flex-col cursor-pointer hover:shadow-md transition-all border border-transparent hover:border-gray-200">
                                <div className="mb-2">
                                   <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Trending</span>
                                   <h4 className="text-md md:text-lg font-bold text-gray-800 leading-tight mt-1">{item.category}</h4>
                                </div>
                                <div className="flex-1 flex items-center justify-center">
                                   <img src={item.image} alt={item.category} className="max-h-[140px] md:max-h-[180px] object-contain mix-blend-multiply hover:scale-105 transition-transform duration-500" />
                                </div>
                             </div>
                          ))}
                       </div>
                    ))}
                  </div>
               </div>
            </div>
          </div>


          {/* ================= 3. RIGHT SECTION (Promo Banners) ================= */}
          {/* Matches "Super December exclusives" pink banner in Screenshot 3 */}
          <div className="w-full lg:w-[320px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden shrink-0 h-[250px] lg:h-auto relative">
             
             {/* Slider Track */}
             <div className="w-full h-full relative">
                {promoBanners.map((banner, idx) => (
                   <div 
                     key={banner.id}
                     className={`absolute inset-0 transition-opacity duration-700 flex flex-col ${idx === bannerIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'} ${banner.bgColor}`}
                   >
                      <div className="p-6 md:p-8 flex flex-col items-start z-10">
                         <h2 className={`text-2xl md:text-3xl font-bold leading-tight mb-2 ${banner.textColor}`}>
                            {banner.title.split(' ').map((word, i) => (
                               <span key={i} className="block">{word}</span>
                            ))}
                         </h2>
                         <button className={`mt-4 px-6 py-2 rounded-full text-white text-sm font-bold shadow-lg transform hover:-translate-y-1 transition-all ${banner.btnColor}`}>
                            View more
                         </button>
                      </div>
                      
                      {/* Image Bottom Right */}
                      <img 
                        src={banner.image} 
                        alt={banner.title} 
                        className="absolute bottom-0 right-0 w-[60%] h-[60%] object-cover rounded-tl-[100px] shadow-sm z-0" 
                      />
                   </div>
                ))}
             </div>

             {/* Pagination Dots */}
             <div className="absolute bottom-4 left-6 flex gap-2 z-20">
                {promoBanners.map((_, idx) => (
                   <div 
                     key={idx}
                     onClick={() => setBannerIndex(idx)}
                     className={`w-2 h-2 rounded-full cursor-pointer transition-all ${idx === bannerIndex ? 'bg-gray-800 w-6' : 'bg-gray-400 hover:bg-gray-600'}`}
                   />
                ))}
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default HeroSection;