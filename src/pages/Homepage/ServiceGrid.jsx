import React from 'react';

const servicesData = [
  {
    title: "Wedding Requisites",
    items: [
      { name: "Banquet Halls", img: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=400&q=80" },
      { name: "Bridal Requisite", img: "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=400&q=80" },
      { name: "Caterers", img: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=400&q=80" }
    ]
  },
  {
    title: "Beauty & Spa",
    items: [
      { name: "Beauty Parlours", img: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?auto=format&fit=crop&w=400&q=80" },
      { name: "Spa & Massages", img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=400&q=80" },
      { name: "Salons", img: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=400&q=80" }
    ]
  },
  {
    title: "Repairs & Services",
    items: [
      { name: "AC Service", img: "https://images.unsplash.com/photo-1621905476059-5f8df4738808?auto=format&fit=crop&w=400&q=80" },
      { name: "Car Service", img: "https://images.unsplash.com/photo-1597762470488-387751f538c6?auto=format&fit=crop&w=400&q=80" },
      { name: "Bike Service", img: "https://images.unsplash.com/photo-1517524008697-edcb43c4ef63?auto=format&fit=crop&w=400&q=80" }
    ]
  },
  {
    title: "Daily Needs",
    items: [
      { name: "Movies", img: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=400&q=80" },
      { name: "Grocery", img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80" },
      { name: "Electricians", img: "https://images.unsplash.com/photo-1621905476059-5f8df4738808?auto=format&fit=crop&w=400&q=80" }
    ]
  }
];

const ServiceGrid = () => {
  return (
    <div className="w-full bg-transparent py-4 px-4">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {servicesData.map((section, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            
            <h3 className="text-xl font-bold text-gray-800 mb-6">{section.title}</h3>

            <div className="grid grid-cols-3 gap-4">
              {section.items.map((item, itemIdx) => (
                <div key={itemIdx} className="flex flex-col items-center group cursor-pointer">
                  <div className="w-full h-[100px] md:h-[130px] rounded-xl overflow-hidden mb-3">
                    <img 
                      src={item.img} 
                      alt={item.name} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    />
                  </div>
                  <span className="text-sm md:text-[15px] font-medium text-gray-700 text-center group-hover:text-[#ff6a00] transition-colors">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>

          </div>
        ))}

      </div>
    </div>
  );
};

export default ServiceGrid;