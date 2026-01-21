import React, { useState } from 'react';

// Components
import CategoryShowcase from './ShowCaseCategory';
import AboutTestimonial from './AboutTestimonial';
import CitySuppliers from './CitySuppliers';
import FeaturedTabSection, { machineryData, b2bData } from './FeaturedTabSection';
import Footer from '../../components/Layout/Footer';
import CategorySection from './CategorySection'; 
import TopDeals from './TopDeals';
import RankingArrivals from './RankingArrivals';
import ServiceGrid from './ServiceGrid';
import { showcaseData } from '../../Data/ShowCaseData';
import FrequentlySearch from './FrequentlySearch';
import CategoryModel from './CategoryModel';

const Home = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  return (
    <div className="bg-transparent min-h-screen">
      <CategorySection onOpenDrawer={() => setIsDrawerOpen(true)} />
      <CategoryModel isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      <FrequentlySearch onOpenDrawer={() => setIsDrawerOpen(true)} />
      <TopDeals />
      <ServiceGrid />
      <RankingArrivals />
      
      <div className="py-8">
        {showcaseData.map((categorySection) => (
            <CategoryShowcase key={categorySection.id} data={categorySection} />
        ))}
      </div>
      
      <CitySuppliers />
      
      {/* --- FEATURED SECTION 1: Used Machinery --- */}
      <FeaturedTabSection 
        title="Used Machinery for Sale" 
        items={machineryData} 
      />

      {/* --- FEATURED SECTION 2: Business for Sale --- */}
      <FeaturedTabSection 
        title="Businesses for Sale" 
        items={b2bData} 
      />
      
      <AboutTestimonial />
      {/* Note: Ensure Footer is rendered in your Layout or here if needed */}
      {/* <Footer /> */}

    </div>
  );
};

export default Home;