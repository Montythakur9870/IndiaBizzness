import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';

// --- Context & Protection ---
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// --- Public Layouts & Pages ---
import Layout from './Layout';
import Home from './pages/Homepage/Home';
import ForBuyers from './pages/ForBuyers';    
import ForSellers from './pages/ForSellers'; 
import PostRequirement from './components/PostRequirement/PostRequirement';
import SubCategoryListing from './pages/SubCategoryListing';
import ProductListing from './pages/ProductListing';
import ProductDetails from './pages/ProductDetails';
import AuthPage from './components/AuthModal'; // UPDATED: Points to your new full page component
import NotFound from './components/404Page/NotFound';


// --- Styles ---
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";
import CategoryManager from './Dashboard/pages/CategoryManager';
import DashboardLayout from './Dashboard/DashboardLayout';
import DashboardOverview from './Dashboard/pages/DashboardOverview';

const router = createBrowserRouter([
  // 1. PUBLIC ROUTES (Accessible to everyone)
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/for-buyers", element: <ForBuyers /> },
      { path: "/for-sellers", element: <ForSellers /> },
      { path: "/post-your-requirement", element: <PostRequirement /> },
      { path: "/category/:categoryId", element: <SubCategoryListing /> },
      { path: "/category/:categoryId/:subCategoryId", element: <ProductListing /> },
      { path: "/product/:productId", element: <ProductDetails /> },
      { path: "*", element: <NotFound /> } 
    ],
  },
  { path: "/login", element: <AuthPage /> },
  {
    path: "/dashboard",
    
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardOverview /> },
      { path: "categories", element: <CategoryManager /> },
      
      // Placeholders for other sidebar links
      { path: "products", element: <div className="p-10 text-gray-500">Products Module Coming Soon</div> },
      { path: "inquiries", element: <div className="p-10 text-gray-500">Inquiries Module Coming Soon</div> },
      { path: "settings", element: <div className="p-10 text-gray-500">Settings Module Coming Soon</div> },
    ]
  }
]);

function App() {
  return (
    // Wrap entire app in AuthProvider so 'useAuth' works everywhere
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

export default App;