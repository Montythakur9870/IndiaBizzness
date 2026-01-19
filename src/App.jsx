import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './Layout';
import Home from './Homepage/Home';
import ForBuyers from './pages/ForBuyers';    
import ForSellers from './pages/ForSellers'; 
import PostRequirement from './pages/PostRequirement/PostRequirement';
import SubCategoryListing from './pages/SubCategoryListing';
import ProductListing from './pages/ProductListing';
import ProductDetails from './pages/ProductDetails';

import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";
import AuthModal from './components/AuthModal';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/for-buyers", element: <ForBuyers /> },
      { path: "/login", element: <AuthModal /> },
      { path: "/register", element: <AuthModal /> },
      { path: "/for-sellers", element: <ForSellers /> },
      { path: "/post-your-requirement", element: <PostRequirement /> },
      { path: "/category/:categoryId", element: <SubCategoryListing /> },
      { path: "/category/:categoryId/:subCategoryId", element: <ProductListing /> },
      { path: "/product/:productId", element: <ProductDetails /> }
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;