import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// --- CONTEXT ---
import { AuthProvider, useAuth } from './context/AuthContext';

// --- UTILS & HELPERS ---
import AnalyticsTracker from './components/AnalyticsTracker'; 

// --- PUBLIC COMPONENTS ---
import Layout from './Layout';
import Home from './pages/Homepage/Home';
import ForBuyers from './pages/ForBuyers';
import ForSellers from './pages/ForSellers';
import PostRequirement from './components/PostRequirement/PostRequirement';
import SubCategoryListing from './pages/SubCategoryListing'; // Shows list of subcats
import ProductListing from './pages/ProductListing';         // Shows list of products (Grid)
import ProductDetails from './pages/ProductDetails';         // Single Product Page
import MembershipPage from './pages/Membership/Membership';
import AuthPage from './components/AuthModal'; 
import NotFound from './components/404Page/NotFound';
import PrivacyPolicy from './pages/FooterLinks/PrivacyPolicy';
import ReturnRefundPolicy from './pages/FooterLinks/ReturnPolicy';

// --- ADMIN DASHBOARD COMPONENTS ---
import AdminLayout from './Dashboard/Admin/AdminLayout';
import AdminOverview from './Dashboard/Admin/pages/DashboardOverview'; 
import CategoryManager from './Dashboard/Admin/pages/Category/CategoryManager';
import SubCategoryManager from './Dashboard/Admin/pages/Category/SubCategoryManager';
import AdminProductManager from './Dashboard/Admin/pages/Product/ProductManager';
import UserManagement from './Dashboard/Admin/pages/UserManagement';
import PlanManager from './Dashboard/Admin/pages/Membership/PlanManager';
import CityManager from './Dashboard/Admin/pages/HomeCityManager/CityManager';

// --- USER DASHBOARD COMPONENTS ---
import UserLayout from './Dashboard/User/UserLayout';
import UserProfile from './Dashboard/User/pages/UserProfile';
import ProductList from './Dashboard/User/pages/Product/TotalProducts';
import AddProduct from './Dashboard/User/pages/Product/AddProduct';
import Inquiries from './Dashboard/User/pages/Inquiries';
import DashboardPostRequirement from './Dashboard/User/pages/DashboardPostRequirement'; 
import UserMembership from './Dashboard/User/pages/UserMembership';
import AdvertiseWithUsPage from './pages/FooterLinks/AdvertiseWithUs';
import TermsAndConditionsPage from './pages/FooterLinks/TermAndConditionPage';
import ShippingandDeliveryPage from './pages/FooterLinks/ShippingAndDeliveryPage';
import CustomerReviews from './pages/FooterLinks/CustomerReviews';
import UsefulLinksManager from './Dashboard/Admin/pages/UsefulLinksManager/UsefulLinksManager';
import Complaint from './pages/FooterLinks/Complaints';

// --- PLACEHOLDER COMPONENTS ---
const UserOverview = () => <div className="p-6"><h1>User Dashboard</h1><p>Welcome to your control panel.</p></div>;

// --- ROUTE GUARDS ---

// 1. Basic Protection (Must be Logged In)
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth(); 
  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// 2. Admin Only Guard
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth(); 
  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-600"></div></div>;
  
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />; 
  
  return children;
};

// 3. User Only Guard (Redirects Admin to Admin Panel)
const UserRoute = ({ children }) => {
  const { user, loading } = useAuth(); 
  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600"></div></div>;
  
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />; 
  
  return children;
};

// --- ROUTER CONFIGURATION ---
const router = createBrowserRouter([
  // 1. PUBLIC ROUTES
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      
      // Static Pages
      { path: "/for-buyers", element: <ForBuyers /> },
      { path: "/for-sellers", element: <ForSellers /> },
      { path: "/post-your-requirement", element: <PostRequirement /> },
      { path: "/membership", element: <MembershipPage /> },
      { path: "/products", element: <ProductListing /> }, 
      { path: "/category/:categoryId", element: <SubCategoryListing /> },
      { path: "/product/:productId", element: <ProductDetails /> },
      { path: "/privacy-policy", element: <PrivacyPolicy /> },
      { path: "/return-and-refund-policy", element: <ReturnRefundPolicy /> },
      { path: "/advertise-with-us", element: <AdvertiseWithUsPage /> },
      { path: "/terms-and-conditions", element: <TermsAndConditionsPage /> },
      { path: "/shipping-and-delivery/", element: <ShippingandDeliveryPage /> },
      { path: "/customers-reviews", element: <CustomerReviews />},
      { path: "/complaints", element: <Complaint />},

      { path: "*", element: <NotFound /> } 
    ],
  },

  // 2. AUTHENTICATION ROUTES
  { path: "/login", element: <AuthPage /> },
  { path: "/signup", element: <AuthPage /> },
  { path: "/forgot-password", element: <AuthPage /> },
  
  // 3. USER DASHBOARD (Protected)
  {
    path: "/dashboard",
    element: <ProtectedRoute><UserRoute><UserLayout /></UserRoute></ProtectedRoute>,
    children: [
      { index: true, element: <UserOverview /> },
      { path: "profile", element: <UserProfile /> },
      { path: "products", element: <ProductList /> }, 
      { path: "add-product", element: <AddProduct /> },
      { path: "edit-product/:id", element: <AddProduct /> },
      { path: "post-requirement", element: <DashboardPostRequirement /> },
      { path: "inquiries", element: <Inquiries /> },
      { path: "membership", element: <UserMembership /> }
    ]
  },

  // 4. ADMIN DASHBOARD (Protected + Admin Only)
  {
    path: "/admin",
    element: <ProtectedRoute><AdminRoute><AdminLayout /></AdminRoute></ProtectedRoute>,
    children: [
      { index: true, element: <AdminOverview /> },
      { path: "categories", element: <CategoryManager /> },
      { path: "subcategories", element: <SubCategoryManager /> },
      { path: "products", element: <AdminProductManager/> },
      { path: "users", element: <UserManagement /> },
      { path: "featured-cities", element: <CityManager /> },
      { path: "footer-links", element: <UsefulLinksManager /> },
      { path: "plans", element: <PlanManager /> },
      { path: "approvals", element: <div>Product Approvals Table</div> },
      { path: "settings", element: <div>Site Settings</div> },
    ]
  }
]);

// --- MAIN APP ---
function App() {
  return (
    <AuthProvider>
      <AnalyticsTracker />
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

export default App;