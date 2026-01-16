import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './Layout';
import Home from './Homepage/Home';
import ForBuyers from './pages/ForBuyers';   
import ForSellers from './pages/ForSellers'; 
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";
import PostRequirement from './pages/PostRequirement/PostRequirement';
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/for-buyers", element: <ForBuyers /> },
      { path: "/for-sellers", element: <ForSellers /> },
      { path: "/post-your-requirement", element: <PostRequirement /> }
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;