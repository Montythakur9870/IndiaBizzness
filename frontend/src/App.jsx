import React, { Suspense, lazy, useEffect } from 'react';
import { createBrowserRouter, RouterProvider, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Loader2 } from 'lucide-react'; 
import AnalyticsTracker from './components/AnalyticsTracker'; 
import CategoryManager from './Dashboard/Admin/pages/Category/CategoryManager';
import ChannelPartnerForm from './pages/FooterLinks/ChannelPartnerForm';
import ChannelPartnerManager from './Dashboard/Admin/pages/ChannelPartner/ChannelPartner';
import AdminLeadManager from './Dashboard/Admin/pages/LeadManager/LeadManager';
import AboutUs from './pages/FooterLinks/AboutUs';
import FAQ from './pages/FooterLinks/FAQ';
import UserGuidance from './pages/FooterLinks/UserGuidance';
import Feedback from './pages/FooterLinks/Feedback';
import BannerManager from './Dashboard/Admin/pages/BannerManager/BannerManager';
import Contact from './pages/FooterLinks/Contact';
import WebsiteTrafficAnalytics from './Dashboard/Admin/pages/WebsiteTrafficAnalytics/WebsiteTrafficAnalytics';
import ContactEnquiryManager from './Dashboard/Admin/pages/ContactEnquiryManager/ContactEnquiryManager';
import BlogListing from './pages/Blog/BlogListing';
import BlogDetails from './pages/Blog/BlogDetailPage';
import BlogManager from './Dashboard/Admin/pages/Blog/BlogManager';
import AdminMyProducts from './Dashboard/Admin/pages/Product/MyProductManager';

// --- 1. LAZY LOADING ---
const Layout = lazy(() => import('./Layout'));
const Home = lazy(() => import('./pages/Homepage/Home'));
const PostRequirement = lazy(() => import('./components/PostRequirement/PostRequirement'));
const SubCategoryListing = lazy(() => import('./pages/SubCategoryListing'));
const ProductListing = lazy(() => import('./pages/ProductListing'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const MembershipPage = lazy(() => import('./pages/Membership/Membership'));
const AuthPage = lazy(() => import('./components/AuthModal')); 
const NotFound = lazy(() => import('./components/404Page/NotFound'));

// Footer Links
const PrivacyPolicy = lazy(() => import('./pages/FooterLinks/PrivacyPolicy'));
const ReturnRefundPolicy = lazy(() => import('./pages/FooterLinks/ReturnPolicy'));
const AdvertiseWithUsPage = lazy(() => import('./pages/FooterLinks/AdvertiseWithUs'));
const TermsAndConditionsPage = lazy(() => import('./pages/FooterLinks/TermAndConditionPage'));
const ShippingandDeliveryPage = lazy(() => import('./pages/FooterLinks/ShippingAndDeliveryPage'));
const CustomerReviews = lazy(() => import('./pages/FooterLinks/CustomerReviews'));
const Complaint = lazy(() => import('./pages/FooterLinks/Complaints'));

// Admin & User Dashboards
const AdminLayout = lazy(() => import('./Dashboard/Admin/AdminLayout'));
const AdminOverview = lazy(() => import('./Dashboard/Admin/pages/DashboardOverview')); 
const SubCategoryManager = lazy(() => import('./Dashboard/Admin/pages/Category/SubCategoryManager'));
const AdminProductManager = lazy(() => import('./Dashboard/Admin/pages/Product/ProductManager'));
const UserManagement = lazy(() => import('./Dashboard/Admin/pages/UserManagerment/UserManagement'));
const PlanManager = lazy(() => import('./Dashboard/Admin/pages/Membership/PlanManager'));
const CityManager = lazy(() => import('./Dashboard/Admin/pages/HomeCityManager/CityManager'));
const UsefulLinksManager = lazy(() => import('./Dashboard/Admin/pages/UsefulLinksManager/UsefulLinksManager'));

const UserLayout = lazy(() => import('./Dashboard/User/UserLayout'));
const UserProfile = lazy(() => import('./Dashboard/User/pages/UserProfile'));
const ProductList = lazy(() => import('./Dashboard/User/pages/Product/TotalProducts'));
const AddProduct = lazy(() => import('./Dashboard/User/pages/Product/AddProduct'));
const Inquiries = lazy(() => import('./Dashboard/User/pages/Inquiries'));
const DashboardPostRequirement = lazy(() => import('./Dashboard/User/pages/DashboardPostRequirement')); 
const UserMembership = lazy(() => import('./Dashboard/User/pages/UserMembership'));

// --- 2. SCROLL TO TOP ---
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// --- 3. PAGE LOADER ---
const PageLoader = () => (
  <div className="flex h-screen w-full flex-col items-center justify-center bg-[#FDFDFF]">
    <Loader2 className="h-12 w-12 animate-spin text-[#2F3293]" />
    <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-slate-400 animate-pulse">Initializing</p>
  </div>
);

// --- GUARDS ---
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth(); 
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth(); 
  if (loading) return <PageLoader />;
  if (!user || user.role !== 'admin') return <Navigate to="/login" replace />; 
  return children;
};

const UserRoute = ({ children }) => {
  const { user, loading } = useAuth(); 
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />; 
  return children;
};

// --- ROUTER CONFIGURATION ---
const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Layout />
        </Suspense>
      </>
    ),
    children: [
      { path: "/", element: <Home /> },
      { path: "/post-your-requirement", element: <PostRequirement /> },
      { path: "/membership", element: <MembershipPage /> },
      { path: "/category/:categorySlug", element: <SubCategoryListing /> }, 
      { path: "/product/:categorySlug/:subCategorySlug", element: <ProductListing /> }, 
      { path: "/product-details/:subCategorySlug/:slug", element: <ProductDetails /> },
      { path: "/faq", element: <FAQ /> },
      { path: "/user-guidance", element: <UserGuidance /> },
      { path: "/blogs", element: <BlogListing /> },
      { path: "/blog/:slug", element: <BlogDetails/> },
      { path: "/contact-us", element: <Contact/> },
      { path: "/about-us", element: <AboutUs /> },
      { path: "/privacy-policy", element: <PrivacyPolicy /> },
      { path: "/return-and-refund-policy", element: <ReturnRefundPolicy /> },
      { path: "/advertise-with-us", element: <AdvertiseWithUsPage /> },
      { path: "/terms-and-conditions", element: <TermsAndConditionsPage /> },
      { path: "/shipping-and-delivery/", element: <ShippingandDeliveryPage /> },
      { path: "/customers-reviews", element: <CustomerReviews />},
      { path: "/complaints", element: <Complaint />},
      { path: "/feedback", element: <Feedback />},
      { path: "/channel-partner", element: <ChannelPartnerForm />},
      
      { path: "*", element: <NotFound /> } 
    ],
  },
  { 
    path: "/login", 
    element: <Suspense fallback={<PageLoader />}><AuthPage /></Suspense> 
  },
  { 
    path: "/signup", 
    element: <Suspense fallback={<PageLoader />}><AuthPage /></Suspense> 
  },
  { 
    path: "/forgot-password", 
    element: <Suspense fallback={<PageLoader />}><AuthPage /></Suspense> 
  },
  
  // User Dashboard
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <UserRoute>
          <Suspense fallback={<PageLoader />}><UserLayout /></Suspense>
        </UserRoute>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <UserProfile /> }, 
      { path: "profile", element: <UserProfile /> },
      { path: "products", element: <ProductList /> }, 
      { path: "add-product", element: <AddProduct /> },
      { path: "edit-product/:id", element: <AddProduct /> },
      { path: "post-requirement", element: <DashboardPostRequirement /> },
      { path: "inquiries", element: <Inquiries /> },
      { path: "membership", element: <UserMembership /> }
    ]
  },

  // Admin Dashboard
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminRoute>
          <Suspense fallback={<PageLoader />}><AdminLayout /></Suspense>
        </AdminRoute>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminOverview /> },
      { path: "categories", element: <CategoryManager/> },
      { path: "subcategories", element: <SubCategoryManager /> },
      { path: "products", element: <AdminProductManager/> },
      { path: "users", element: <UserManagement /> },
      { path: "featured-cities", element: <CityManager /> },
      { path: "footer-links", element: <UsefulLinksManager /> },
      { path: "plans", element: <PlanManager /> },
      { path: "leads", element: <AdminLeadManager /> },
      { path : "banners", element: <BannerManager /> },
      { path: "analytics", element: < WebsiteTrafficAnalytics />},
      {path: "contact-inquiries", element: <ContactEnquiryManager />},
      { path: "channel-partners", element: <ChannelPartnerManager /> },
      { path: "blogs", element: <BlogManager /> },
      { path: "my-products", element: <AdminMyProducts /> }, 
      { path: "add-product", element: <AddProduct /> },      
      { path: "edit-product/:id", element: <AddProduct /> }, 
      { path: "approvals", element: <div>Product Approvals Table</div> },
      { path: "settings", element: <div>Site Settings</div> },

    ]
  }
]);

function App() {
  return (
    <AuthProvider>
      <AnalyticsTracker />
      <Toaster position="top-center" toastOptions={{ 
        duration: 3000,
        style: {
          background: '#0f172a',
          color: '#fff',
          fontWeight: 'bold',
          borderRadius: '12px'
        }
      }} />
      <RouterProvider router={router} />
      
    </AuthProvider>
  );
}

export default App;