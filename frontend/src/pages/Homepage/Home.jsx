import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import CategorySection from './CategorySection'; 
import TopDeals from './TopDeals';
import ServiceGrid from './ServiceGrid';
import FrequentlySearch from './FrequentlySearch';
import CategoryModel from './CategoryModel';
import { getCategories } from '../../service/api'; 

// Lazy Load Components
const ShowCaseCategory = lazy(() => import('./HomeTopCategory'));
const AboutTestimonial = lazy(() => import('./AboutTestimonial'));
const CitySuppliers = lazy(() => import('./CitySuppliers'));
const RankingArrivals = lazy(() => import('./RankingArrivals'));
const Featured2CAt = lazy(() => import('./Featured2cat'));

const Home = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [homeCategories, setHomeCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        const res = await getCategories(1, "", 1000); 

        if (res.data.success) {
          const allCategories = res.data.categories || [];
        
          const filtered = allCategories.filter(
            cat => Number(cat.show_on_home) === 1
          );
          setHomeCategories(filtered);
        }
      } catch (err) {
        console.error("Home Data Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  return (
    <div className="bg-transparent min-h-screen">
      <CategorySection onOpenDrawer={() => setIsDrawerOpen(true)} />
      <CategoryModel isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      <FrequentlySearch onOpenDrawer={() => setIsDrawerOpen(true)} />
      <TopDeals />
      <ServiceGrid />
      
      <Suspense fallback={
        <div className="h-40 flex flex-col items-center justify-center gap-3">
          <Loader2 className="animate-spin text-[#2F3293]" size={40} />
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Loading Components...</p>
        </div>
      }>
        <RankingArrivals />

        {/* --- CATEGORY SHOWCASE SECTIONS --- */}
        <div className="py-4 min-h-[100px]">
          {loading ? (
            <div className="w-full py-20 flex flex-col items-center justify-center gap-3">
              <Loader2 className="animate-spin text-[#2F3293]" size={48} />
              <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em]">Building Showcase...</p>
            </div>
          ) : homeCategories.length > 0 ? (
            homeCategories.map((category) => (
              <ShowCaseCategory key={category.id} category={category} />
            ))
          ) : (
            <div className="text-center py-20 text-slate-300 font-medium italic border-2 border-dashed border-slate-100 rounded-[40px] mx-4">
               No categories are currently marked as 'Show on Home'.
            </div>
          )}
        </div>
        <Featured2CAt fallback={<div>Loading...</div>}/>

        <CitySuppliers />
        <AboutTestimonial />
      </Suspense>
    </div>
  );
};

export default Home;