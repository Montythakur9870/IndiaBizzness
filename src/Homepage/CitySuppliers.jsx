import React from 'react';

const cities = [
  { name: 'Delhi', img: 'https://www.indiabizzness.com/images/qutab-minar.jpg' },
  { name: 'Mumbai', img: 'https://www.indiabizzness.com/images/railwasy-station-mumbai.jpg' },
  { name: 'Bangalore', img: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=200&q=80' },
  { name: 'Chennai', img: 'https://www.indiabizzness.com/images/chenni.jpg' },
  { name: 'Hyderabad', img: 'https://www.indiabizzness.com/images/haderabad.jpg' },
  { name: 'Kolkata', img: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=200&q=80' },
  { name: 'Ahmedabad', img: 'https://www.indiabizzness.com/images/ahmedabad.jpg' },
  { name: 'Pune', img: 'https://www.indiabizzness.com/images/pune.jpg' },
  { name: 'Surat', img: 'https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=200&q=80' },
  { name: 'Jaipur', img: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=200&q=80' },
];


const CitySuppliers = () => {
  return (
    <section className="py-10 bg-white border-b border-gray-100 relative z-10">
      {/* max-w-full to allow spacing for 10 items */}
      <div className="container mx-auto px-2 max-w-[1500px]">
        
        {/* --- Header --- */}
        <div className="mb-8 px-2">
          <h3 className="text-2xl font-extrabold text-slate-800 uppercase tracking-tight border-l-4 border-[#2F3293] pl-3">
            City Wise Suppliers
          </h3>
          <p className="text-slate-400 text-sm mt-1 ml-4">
            Find verified sellers in top business hubs
          </p>
        </div>

        {/* --- 10 COLS FIXED GRID --- */}
        {/* Mobile: 2 cols
            Tablet: 5 cols 
            Large Desktop (xl): 10 cols (Sab ek line me) 
        */}
        <div className="grid grid-cols-2 sm:grid-cols-5 xl:grid-cols-10 gap-3">
          {cities.map((city, idx) => (
            <div 
              key={idx} 
              className="
                group relative
                bg-white rounded-xl p-3
                flex flex-col items-center justify-center
                border border-gray-100
                /* Normal Shadow */
                shadow-[0_2px_10px_rgb(0,0,0,0.05)]
                /* Hover Effects: Lift & Blue Glow */
                hover:-translate-y-2
                hover:shadow-[0_15px_30px_-5px_rgba(72,79,214,0.25)] 
                hover:border-[#484fd6]/30
                transition-all duration-300 ease-out cursor-pointer
              "
            >
              
              {/* Image Circle (Pop Effect) */}
              <div className="w-20 h-20 rounded-full p-1 border border-gray-200 group-hover:border-[#484fd6] group-hover:scale-110 transition-all duration-300 mb-3 bg-white shadow-sm">
                <img 
                  src={city.img} 
                  alt={city.name} 
                  className="w-full h-full object-cover rounded-full grayscale group-hover:grayscale-0 transition-all duration-300" 
                />
              </div>

              {/* City Name */}
              <h4 className="text-sm font-bold text-slate-700 group-hover:text-[#484fd6] transition-colors text-center">
                {city.name}
              </h4>
              
              {/* Bottom Active Indicator Line */}
              <div className="mt-2 w-0 h-0.5 bg-[#484fd6] rounded-full group-hover:w-8 transition-all duration-300"></div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default CitySuppliers;