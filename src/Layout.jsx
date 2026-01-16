import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Homepage/Header';
import PostRequirement from './pages/PostRequirement/PostRequirement';
import ScrollToTop from './components/ScrollToTop';
import Footer from './Homepage/Footer';

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50 font-sans">

      <ScrollToTop />
      <Header />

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