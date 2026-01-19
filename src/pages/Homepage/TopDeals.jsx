import React from 'react';
import { ChevronLeft, ChevronRight, Zap, ArrowDown } from 'lucide-react';

const dealsData = [
  { id: 1, img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=300&q=80', price: '₹5,796.26', oldPrice: '₹6,440.28', moq: '1', isFlash: true, name: 'Labeling Machine' },
  { id: 2, img: 'https://images.unsplash.com/photo-1587829741301-dc798b91add4?auto=format&fit=crop&w=300&q=80', price: '₹625.63', oldPrice: '', moq: '1', isFlash: false, name: 'RGB Keyboard' },
  { id: 3, img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=300&q=80', price: '₹253.02', oldPrice: '', moq: '10', isFlash: false, name: 'Fashion Handbag' },
  { id: 4, img: 'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=300&q=80', price: '₹31.29', oldPrice: '', moq: '60', isFlash: false, name: 'Cotton Towels' },
  { id: 5, img: 'https://images.unsplash.com/photo-1605333144185-3c13876e987c?auto=format&fit=crop&w=300&q=80', price: '₹59.81', oldPrice: '', moq: '300', isFlash: false, name: 'Industrial Zipper' },
  { id: 6, img: 'https://images.unsplash.com/photo-1585863261763-8a39e80a014a?auto=format&fit=crop&w=300&q=80', price: '₹5,52,024', oldPrice: '', moq: '1', isFlash: false, name: 'Vending Machine' },
  { id: 7, img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80', price: '₹1,200.00', oldPrice: '₹1,500.00', moq: '5', isFlash: false, name: 'Headphones' },
  { id: 8, img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80', price: '₹3,400.00', oldPrice: '₹4,000.00', moq: '2', isFlash: true, name: 'Sneakers' },
  { id: 9, img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80', price: '₹4,500.00', oldPrice: '₹5,000.00', moq: '1', isFlash: false, name: 'Watch' },
];

const TopDeals = () => {
  
  const slide = (direction) => {
    const container = document.getElementById('deals-container');
    if(container) {
        // Calculate scroll amount based on container width to scroll one full "screen" or item
        const scrollAmount = direction === 'next' ? 300 : -300;
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-transparent py-4 px-0 md:px-4">
      <div className="max-w-[1400px] mx-auto bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative group">
        
        {/* Header Section */}
        <div className="flex justify-between items-end mb-6 border-b border-gray-50 pb-2">
           <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-800">Top Deals</h2>
              <p className="text-gray-500 text-xs md:text-sm mt-1">Score the lowest prices on professional equipment</p>
           </div>
           <a href="#" className="text-sm text-gray-700 font-semibold hover:text-[#ff6a00] flex items-center transition-colors">
              View more <ChevronRight size={16} />
           </a>
        </div>

        {/* SLIDER CONTAINER 
            gap-4 = 1rem (16px).
        */}
        <div id="deals-container" className="flex overflow-x-auto gap-4 scroll-smooth no-scrollbar pb-4">
            {dealsData.map((item) => (
            <div 
                key={item.id} 
                className="
                    flex-shrink-0 
                    w-[160px]                 /* Mobile Fixed Width */
                    md:w-[calc(16.666%-14px)] /* Desktop: Exactly 6 items (100% / 6 minus gap) */
                    flex flex-col gap-3 cursor-pointer group/card
                "
            >
                {/* IMAGE CONTAINER - Fixed Height & Width 
                    overflow-hidden ensures large images don't break layout
                */}
                <div className="h-[185px] w-full bg-gray-50 rounded-xl relative overflow-hidden border border-gray-100 group-hover/card:border-gray-300 transition-all">
                    <img 
                        src={item.img} 
                        alt={item.name} 
                        className="h-full w-full object-contain mix-blend-multiply group-hover/card:scale-105 transition-transform duration-500" 
                    />
                    
                    {/* Flash Deal Tag */}
                    {item.isFlash && (
                    <div className="absolute top-0 left-0 bg-[#ff6a00] text-white text-[10px] font-bold px-2 py-1 rounded-br-lg flex items-center gap-1 z-10 shadow-sm">
                        <Zap size={10} fill="white" /> Flash Deal
                    </div>
                    )}
                </div>
                
                {/* Product Details */}
                <div className="px-1">
                    {/* Price Section */}
                    <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-red-600 font-bold text-lg leading-none">{item.price}</span>
                        {item.oldPrice && (
                             <span className="bg-red-50 text-red-600 text-[10px] font-bold px-1 rounded flex items-center">
                                <ArrowDown size={8} strokeWidth={4} />
                             </span>
                        )}
                    </div>
                    
                    {/* Old Price */}
                    <div className="h-4"> {/* Fixed height to prevent jumping if no old price */}
                        {item.oldPrice ? (
                            <span className="text-gray-400 text-xs line-through">{item.oldPrice}</span>
                        ) : (
                            <span className="text-transparent text-xs">.</span>
                        )}
                    </div>

                    <p className="text-[11px] text-gray-500 font-medium mt-1">MOQ: {item.moq} Piece</p>
                </div>
            </div>
            ))}
        </div>

        {/* Navigation Arrows (Desktop) */}
        <button onClick={() => slide('prev')} className="absolute left-2 top-[55%] -translate-y-1/2 bg-white shadow-lg border border-gray-100 rounded-full p-2.5 text-gray-600 opacity-0 group-hover:opacity-100 transition-all hover:bg-gray-50 hover:text-[#ff6a00] z-20 hidden md:block">
            <ChevronLeft size={20} strokeWidth={2.5} />
        </button>
        <button onClick={() => slide('next')} className="absolute right-2 top-[55%] -translate-y-1/2 bg-white shadow-lg border border-gray-100 rounded-full p-2.5 text-gray-600 opacity-0 group-hover:opacity-100 transition-all hover:bg-gray-50 hover:text-[#ff6a00] z-20 hidden md:block">
            <ChevronRight size={20} strokeWidth={2.5} />
        </button>

      </div>
    </div>
  );
};

export default TopDeals;