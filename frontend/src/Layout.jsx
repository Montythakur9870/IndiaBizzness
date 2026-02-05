import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './components/Layout/Header';
import PostRequirement from './components/PostRequirement/PostRequirement';
import ScrollToTop from './components/ScrollToTop';
import Footer from './components/Layout/Footer';
import CurrencyWidget from './pages/CurrencyConvertor/CurrencyWidget';

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50 font-sans">

      <ScrollToTop />
      <Header />
      <CurrencyWidget/>
      {/* Main Content Area */}
      <main>
        {/* Outlet render karega child routes (Home, About, etc.) */}
        <Outlet />
      </main>
      <Footer />
      
    </div>
  );
};

export default Layout;