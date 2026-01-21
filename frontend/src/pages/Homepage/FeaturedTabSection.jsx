import React, { useState } from 'react';
import { 
  ArrowRight, ChevronRight, MapPin, Phone, 
  Factory, Briefcase, Hotel, Building2, Tractor, 
  Truck, Package, Bot, FlaskConical, Pill, Hammer, 
  FileText, Recycle, Printer, Scissors, Axe, Wrench, 
  CheckCircle2, Filter
} from 'lucide-react';

// --- DATA GENERATOR (Kept same as provided) ---
const generateProducts = (categoryName, startImg) => {
  return Array(9).fill(null).map((_, i) => ({
    id: i,
    name: `Used ${categoryName} Model ${2022 + i}`,
    price: `₹ ${2.5 + (i * 0.75)} Lakh`,
    location: i % 2 === 0 ? "New Delhi" : "Mumbai",
    image: `https://s.alicdn.com/@sc04/kf/H1bf7d315eb9c439aa1458aaec7ac95a18.jpg_350x350.jpg`,
    verified: i % 3 === 0 
  }));
};

// DATA EXPORTS
export const machineryData = [
  { label: "Agricultural", icon: <Tractor size={18}/>, products: generateProducts("Tractor", "1592982537480-a684d0926b0c") },
  { label: "Construction", icon: <Truck size={18}/>, products: generateProducts("JCB", "1581094288338-2314dddb7ece") },
  { label: "Food Processing", icon: <Package size={18}/>, products: generateProducts("Bakery Unit", "1595431665489-083984029272") },
  { label: "Robots/Automation", icon: <Bot size={18}/>, products: generateProducts("Robot", "1581091226825-a6a2a5aee158") },
  { label: "Chemical Industry", icon: <FlaskConical size={18}/>, products: generateProducts("Reactor", "1532187863454-187b923a105f") },
  { label: "Pharma Machinery", icon: <Pill size={18}/>, products: generateProducts("Tablet Press", "1584308666744-24d5c474f2ae") },
  { label: "Metal Processing", icon: <Hammer size={18}/>, products: generateProducts("Lathe", "1565439398532-39d672807da2") },
  { label: "Packaging", icon: <Package size={18}/>, products: generateProducts("Packager", "1585646197365-51366116892a") },
  { label: "Paper/Corrugated", icon: <FileText size={18}/>, products: generateProducts("Paper Cutter", "1586943107067-1647a7493b80") },
  { label: "Plastic Processing", icon: <Recycle size={18}/>, products: generateProducts("Molding", "1625841009181-792f39009761") },
  { label: "Printing", icon: <Printer size={18}/>, products: generateProducts("Offset", "1563203369-26f2e4a5ccf7") },
  { label: "Textile", icon: <Scissors size={18}/>, products: generateProducts("Loom", "1620799140408-ed5341cd2431") },
  { label: "Woodworking", icon: <Axe size={18}/>, products: generateProducts("Saw", "1534438327276-14e5300c3a48") },
  { label: "Machine Tools", icon: <Wrench size={18}/>, products: generateProducts("Drill", "1581092334651-ddf26d9a09d0") },
];

export const b2bData = [
  { label: "Industrial Plants", icon: <Factory size={18}/>, products: generateProducts("Factory", "1565514020176-a94747eb4334") },
  { label: "Business For Sale", icon: <Briefcase size={18}/>, products: generateProducts("Business", "1486406146926-c627a92ad1ab") },
  { label: "Hotels & Restaurants", icon: <Hotel size={18}/>, products: generateProducts("Hotel", "1566073771259-6a8506099945") },
  { label: "Commercial Prop", icon: <Building2 size={18}/>, products: generateProducts("Office", "1497366216548-37526070297c") },
];

const FeaturedTabSection = ({ title, items }) => {
  const [activeTab, setActiveTab] = useState(0);

  // Logic: Max 6 items for Desktop sidebar, but Mobile can scroll all
  const desktopCategories = items.length > 6 ? items.slice(0, 6) : items;

  return (
    <div className="py-8 md:py-12 bg-[#F3F5F7]">
      <div className="container mx-auto px-4 max-w-[1440px]">
        
        {/* --- Modern Header --- */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-6 md:mb-8 gap-4">
            <div className="relative">
                <span className="text-[#2F3293] font-bold text-[10px] md:text-xs tracking-[0.2em] uppercase mb-1 md:mb-2 block">Premium Listings</span>
                <h3 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight">
                    {title}
                </h3>
                {/* Decorative underline */}
                <div className="h-1 w-16 md:w-20 bg-[#2F3293] mt-2 rounded-full"></div>
            </div>
            
            {/* Desktop View All */}
            <button className="hidden md:flex group items-center gap-2 text-sm font-bold text-[#2F3293] bg-white px-5 py-2.5 rounded-full shadow-sm hover:shadow-md transition-all border border-blue-50">
                View All <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform"/>
            </button>
        </div>

        {/* --- Main Content Container (Glassy/Clean) --- */}
        <div className="flex flex-col lg:flex-row bg-white rounded-2xl shadow-xl shadow-slate-200/60 ring-1 ring-slate-100 overflow-hidden">
          
          {/* --- LEFT SIDEBAR (Desktop) / TOP TABS (Mobile) --- */}
          <div className="w-full lg:w-[22%] border-b lg:border-b-0 lg:border-r border-slate-100 bg-white flex flex-col">
            
            {/* 1. Mobile Horizontal Scroll Tabs */}
            <div className="lg:hidden w-full overflow-x-auto no-scrollbar flex items-center gap-2 p-3 bg-gray-50/50">
               {items.map((item, index) => (
                 <button
                   key={index}
                   onClick={() => setActiveTab(index)}
                   className={`
                     whitespace-nowrap flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all
                     ${activeTab === index 
                       ? "bg-[#2F3293] text-white shadow-md" 
                       : "bg-white border border-gray-200 text-slate-600 hover:bg-blue-50"
                     }
                   `}
                 >
                   {item.icon}
                   <span>{item.label}</span>
                 </button>
               ))}
            </div>

            {/* 2. Desktop Vertical Sidebar */}
            <div className="hidden lg:flex flex-col py-4 px-3 gap-1 h-full">
              {desktopCategories.map((item, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTab(index)}
                  className={`w-full text-left px-4 py-3.5 flex items-center justify-between rounded-xl transition-all duration-300 group relative overflow-hidden
                  ${activeTab === index 
                    ? 'text-[#2F3293] font-bold bg-blue-50/60' 
                    : 'text-slate-500 font-medium hover:bg-slate-50 hover:text-slate-700'}
                  `}
                >
                  {/* Active Indicator Bar */}
                  {activeTab === index && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#2F3293] rounded-r-full"></div>
                  )}

                  <div className="flex items-center gap-3 pl-2">
                    <span className={`transition-colors duration-300 ${activeTab === index ? 'text-[#2F3293]' : 'text-slate-400 group-hover:text-slate-500'}`}>
                      {item.icon}
                    </span>
                    <span className="text-sm truncate">{item.label}</span>
                  </div>
                  {activeTab === index && <ChevronRight size={16} className="text-[#2F3293]" />}
                </button>
              ))}

              {/* View All Button (Desktop Sidebar Bottom) */}
              {items.length > 6 && (
                <div className="px-2 mt-auto pt-4">
                    <button className="w-full py-3 text-[11px] font-bold uppercase tracking-wider text-[#2F3293] bg-blue-50/50 hover:bg-[#2F3293] hover:text-white rounded-lg transition-all duration-300 border border-blue-100 hover:border-[#2F3293]">
                        View All Categories
                    </button>
                </div>
              )}
            </div>
          </div>

          {/* --- RIGHT CONTENT (Premium Grid) --- */}
          <div className="w-full lg:w-[78%] p-4 md:p-6 bg-[#fafafa] min-h-[400px]">
             
             {/* Animation Wrapper */}
             <div 
               key={activeTab} // Triggers animation on switch
               className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in-up"
             >
                {items[activeTab].products.map((product, idx) => (
                    
                    /* --- PRO CARD DESIGN --- */
                    <div 
                      key={idx} 
                      className="flex bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg hover:shadow-blue-900/5 hover:-translate-y-1 hover:border-blue-100 transition-all duration-300 cursor-pointer group h-[110px] relative"
                      style={{ animationDelay: `${idx * 50}ms`, opacity: 0, animationFillMode: 'forwards' }} // Waterfall Delay
                    >
                        
                        {/* Image Section (Zoom Effect) */}
                        <div className="w-[110px] md:w-[120px] h-full shrink-0 relative overflow-hidden bg-gray-100">
                            <img 
                                src={product.image} 
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out mix-blend-multiply"
                            />
                            {/* Verified Badge Overlay on Image */}
                            {product.verified && (
                                <div className="absolute top-0 left-0 bg-green-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-br-lg z-10">
                                  VERIFIED
                                </div>
                            )}
                        </div>

                        {/* Details Section */}
                        <div className="flex-1 p-3 flex flex-col justify-between relative">
                            <div>
                                <div className="flex justify-between items-start gap-2">
                                    <h5 className="text-[13px] font-bold text-slate-800 leading-snug line-clamp-2 group-hover:text-[#2F3293] transition-colors">
                                        {product.name}
                                    </h5>
                                </div>
                                
                                <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mt-1.5 font-medium">
                                    <MapPin size={11} className="text-slate-300" /> 
                                    <span className="truncate max-w-[100px]">{product.location}</span>
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-end pt-2 border-t border-dashed border-slate-100 mt-1">
                                <span className="text-sm md:text-[15px] font-extrabold text-[#2F3293]">
                                    {product.price}
                                </span>
                                
                                {/* Action Button */}
                                <button className="w-7 h-7 flex items-center justify-center rounded-full bg-blue-50 text-[#2F3293] group-hover:bg-[#2F3293] group-hover:text-white transition-all duration-300 shadow-sm">
                                    <Phone size={12} />
                                </button>
                            </div>
                        </div>
                    </div>

                ))}
             </div>
             
             {/* Mobile View All (Bottom) */}
             <button className="md:hidden w-full mt-6 py-3 text-sm font-bold text-[#2F3293] bg-white border border-blue-100 rounded-xl shadow-sm flex items-center justify-center gap-2">
                View All Listings <ArrowRight size={16} />
             </button>

          </div>

        </div>
      </div>
    </div>
  );
};

export default FeaturedTabSection;