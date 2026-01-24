import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFeaturedCitiesApi, SERVER_URL } from '../../service/api'; 

const CitySuppliers = () => {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCities = async () => {
      try {
        // Use the API function from api.js
        const res = await getFeaturedCitiesApi();
        if (res.data.success) {
            setCities(res.data.cities);
        }
      } catch (error) {
        console.error("Error loading cities", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCities();
  }, []);

  const handleCityClick = (cityName) => {
      navigate(`/products?city=${encodeURIComponent(cityName)}`);
  };

  if (loading) return null; 
  if (cities.length === 0) return null; 

  return (
    <section className="py-8 bg-white border-b border-gray-100 relative z-10">
      <div className="container mx-auto px-2 max-w-[1600px]">
        
        {/* --- Header --- */}
        <div className="mb-6 px-2">
          <h3 className="text-xl md:text-2xl font-extrabold text-slate-800 uppercase tracking-tight border-l-4 border-[#2F3293] pl-3">
            Top Business Hubs
          </h3>
        </div>

        {/* --- DYNAMIC GRID (Max 10 Items, Single Row on Large Screens) --- */}
        {/* Mobile: 2 cols
            Tablet: 5 cols
            Desktop (xl): 10 cols (All in one row)
        */}
        <div className="grid grid-cols-2 sm:grid-cols-5 xl:grid-cols-10 gap-3">
          {cities.slice(0, 10).map((city) => (
            <div 
              key={city.id} 
              onClick={() => handleCityClick(city.name)}
              className="
                group relative
                bg-white rounded-xl p-2
                flex flex-col items-center justify-center
                border border-gray-100
                shadow-sm
                hover:-translate-y-1
                hover:shadow-md
                hover:border-[#2F3293]/30
                transition-all duration-300 ease-out cursor-pointer
                h-[140px] /* Fixed height for uniformity */
              "
            >
              
              {/* Image Circle (Always Colorful) */}
              <div className="w-16 h-16 rounded-full p-0.5 border border-gray-100 group-hover:border-[#2F3293] group-hover:scale-110 transition-all duration-300 mb-2 bg-white shadow-inner overflow-hidden">
                <img 
                  src={`${SERVER_URL}/${city.image}`} 
                  alt={city.name} 
                  onError={(e) => { e.target.src = "https://via.placeholder.com/150?text=City"; }} 
                  className="w-full h-full object-cover rounded-full" 
                />
              </div>

              {/* City Name & Indicator */}
              <div className="text-center w-full">
                  <h4 className="text-xs md:text-sm font-bold text-slate-700 group-hover:text-[#2F3293] transition-colors truncate px-1">
                    {city.name}
                  </h4>
                  <div className="mt-1.5 w-1 h-1 bg-gray-200 rounded-full mx-auto group-hover:w-6 group-hover:bg-[#2F3293] transition-all duration-300"></div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default CitySuppliers;