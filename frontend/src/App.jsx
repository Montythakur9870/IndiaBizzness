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
import SubCategoryListing from './pages/SubCategoryListing';
import ProductListing from './pages/ProductListing';
import ProductDetails from './pages/ProductDetails';
import NotFound from './components/404Page/NotFound';
import AuthPage from './components/AuthModal'; 

// --- ADMIN DASHBOARD COMPONENTS ---
import AdminLayout from './Dashboard/Admin/AdminLayout';
import CategoryManager from './Dashboard/Admin/pages/Category/CategoryManager';
import AdminOverview from './Dashboard/Admin/pages/DashboardOverview'; 
import SubCategoryManager from './Dashboard/Admin/pages/Category/SubCategoryManager';
import UserManagement from './Dashboard/Admin/pages/UserManagement';
import PlanManager from './Dashboard/Admin/pages/Membership/PlanManager';

// --- USER DASHBOARD COMPONENTS ---
import UserLayout from './Dashboard/User/UserLayout';
import UserProfile from './Dashboard/User/pages/UserProfile';
import ProductManager from './Dashboard/User/pages/ProductManager';
import Inquiries from './Dashboard/User/pages/Inquiries';
import DashboardPostRequirement from './Dashboard/User/pages/DashboardPostRequirement'; 
import UserMembership from './Dashboard/User/pages/UserMembership';
import MembershipPage from './pages/Membership/Membership';
import CityManager from './Dashboard/Admin/pages/HomeCityManager/CityManager';
import PrivacyPolicy from './pages/FooterLinks/PrivacyPolicy';
import ReturnRefundPolicy from './pages/FooterLinks/ReturnPolicy';

// --- PLACEHOLDER COMPONENTS ---
const UserOverview = () => <div className="p-6"><h1>User Dashboard</h1><p>Welcome to your control panel.</p></div>;
const AddProduct = () => <div className="p-6"><h1>Add Product Form</h1><p>Form to add new products goes here.</p></div>;

// --- ROUTE GUARDS (STRICT SEPARATION) ---

// 1. Basic Protection (Must be Logged In)
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth(); 
  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// 2. Admin Only Guard (If not admin, go to dashboard)
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth(); 
  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-600"></div></div>;
  
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />; 
  
  return children;
};

// 3. User Only Guard (If Admin tries to access, send to Admin Panel) -- NEW FIX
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
      { path: "/for-buyers", element: <ForBuyers /> },
      { path: "/for-sellers", element: <ForSellers /> },
      { path: "/post-your-requirement", element: <PostRequirement /> },
      { path: "/category/:categoryId", element: <SubCategoryListing /> },
      { path: "/category/:categoryId/:subCategoryId", element: <ProductListing /> },
      { path: "/product/:productId", element: <ProductDetails /> },
      { path: "/membership", element: <MembershipPage /> },
      { path: "/privacy-policy", element: <PrivacyPolicy /> },
      { path: "/return-and-refund-policy", element: <ReturnRefundPolicy /> },
      { path: "*", element: <NotFound /> } 
    ],
  },

  // 2. AUTHENTICATION ROUTES
  { path: "/login", element: <AuthPage /> },
  { path: "/signup", element: <AuthPage /> },
  { path: "/forgot-password", element: <AuthPage /> },
  
  // 3. USER DASHBOARD (Protected + Restricted to Non-Admins)
  {
    path: "/dashboard",
    element: <ProtectedRoute><UserRoute><UserLayout /></UserRoute></ProtectedRoute>, // Fixed here
    children: [
      { index: true, element: <UserOverview /> },
      { path: "profile", element: <UserProfile /> },
      { path: "products", element: <ProductManager /> }, 
      { path: "post-requirement", element: <DashboardPostRequirement /> },
      { path: "add-product", element: <AddProduct /> },
      { path: "inquiries", element: <Inquiries /> },
      { path: "membership", element: <UserMembership /> }
    ]
  },

  // 4. ADMIN DASHBOARD (Protected + Restricted to Admins)
  {
    path: "/admin",
    element: <ProtectedRoute><AdminRoute><AdminLayout /></AdminRoute></ProtectedRoute>,
    children: [
      { index: true, element: <AdminOverview /> },
      { path: "categories", element: <CategoryManager /> },
      { path: "subcategories", element: <SubCategoryManager /> },
      { path: "users", element: <UserManagement /> },
      { path:"featured-cities", element: <CityManager /> },
      { path: "approvals", element: <div>Product Approvals Table</div> },
      { path: "settings", element: <div>Site Settings</div> },
      { path: "plans", element: <PlanManager /> },
    ]
  }
]);

// --- MAIN APP ---
function App() {
  return (
    <AuthProvider>
      <AnalyticsTracker />
      <Toaster position="top-center" />
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

export default App;