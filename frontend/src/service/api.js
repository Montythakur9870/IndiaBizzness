import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SERVER_URL = API_URL.replace('/api', '');

const API = axios.create({
  baseURL: API_URL,
});

API.interceptors.request.use((req) => {
  if (localStorage.getItem('token')) {
    req.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
  }
  return req;
});

// ==========================================
//              AUTHENTICATION
// ==========================================
export const registerUser = (data) => API.post('/auth/register', data);
export const verifyOtp = (data) => API.post('/auth/verify-otp', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const resendOtp = (data) => API.post('/auth/resend-otp', data);
export const forgotPassword = (data) => API.post('/auth/forgot-password', data);
export const verifyForgotOtp = (data) => API.post('/auth/verify-forgot-otp', data);
export const resetPassword = (data) => API.post('/auth/reset-password', data);
export const deleteUser = (id) => API.delete(`/auth/delete/${id}`);
export const updateUserRole = (data) => API.put('/auth/update-role', data);
export const impersonateUserApi = (id) => API.post(`/auth/impersonate/${id}`);

// ==========================================
//          USER PROFILE & DASHBOARD
// ==========================================
export const getMyProfileApi = () => API.get('/users/profile');

export const updateUserProfileApi = (formData) => 
    API.put('/users/update-profile', formData, { 
        headers: { "Content-Type": "multipart/form-data" } 
    });

export const upgradeMembershipApi = (planId) => 
    API.post('/users/upgrade-plan', { planId });

// ==========================================
//           MEMBERSHIP PLANS
// ==========================================
export const getPublicPlansApi = () => API.get('/plans/active');

// Admin Plans
export const getAllPlansAdminApi = () => API.get('/plans/admin/all');
export const createPlanApi = (data) => API.post('/plans/add', data);
export const updatePlanApi = (id, data) => API.put(`/plans/update/${id}`, data);
export const deletePlanApi = (id) => API.delete(`/plans/delete/${id}`);

// ==========================================
//          USER MANAGEMENT (ADMIN)
// ==========================================
export const getAllUsersApi = (page = 1, search = '', role = '') => 
    API.get(`/users/all?page=${page}&search=${search}&role=${role}`);

export const updateUserApi = (id, data) => API.put(`/users/update/${id}`, data);
export const deleteUserApi = (id) => API.delete(`/users/delete/${id}`);

// ==========================================
//              REQUIREMENTS
// ==========================================
export const postRequirement = (data) => API.post('/requirements/add', data);

// ==========================================
//                PRODUCTS
// ==========================================

// --- 1. Public APIs (Search & Details) ---
export const getAllProductsApi = (page = 1, search = '', filters = {}) => {
    const queryObj = { page, search, ...filters };
    const query = new URLSearchParams(queryObj).toString();
    return API.get(`/products/all?${query}`);
};

export const getProductBySlugApi = (slug) => API.get(`/products/${slug}`);

// --- 2. Seller APIs (Dashboard) ---
export const getMyProductsApi = () => API.get('/products/my-products');

export const addProductApi = (formData) => API.post('/products/add', formData, {
    headers: { "Content-Type": "multipart/form-data" }
});

export const updateProductApi = (id, formData) => API.put(`/products/update/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
});

export const deleteProductApi = (id) => API.delete(`/products/delete/${id}`);

// --- 3. Admin Product Management ---
export const getAllProductsAdminApi = (page = 1, search = '', category = '') => 
    API.get(`/products/admin/list?page=${page}&search=${search}&category=${category}`);

export const verifyProductApi = (id, status) => 
    API.put(`/products/admin/verify/${id}`, { is_verified: status });

export const toggleTopDealApi = (id, status) => 
    API.put(`/products/admin/top-deal/${id}`, { is_top_deal: status });

export const deleteProductAdminApi = (id) => API.delete(`/products/admin/delete/${id}`);


// ==========================================
//              ANALYTICS
// ==========================================
export const trackWebsiteVisit = () => API.post('/analytics/track');
export const getDashboardStats = () => API.get('/analytics/stats');

// ==========================================
//              CATEGORY APIs
// ==========================================
export const getCategories = (page = 1, search = '') => API.get(`/categories/all?page=${page}&search=${search}`);
export const getCategoryById = (id) => API.get(`/categories/get-category/${id}`);
export const deleteCategoryApi = (id) => API.delete(`/categories/delete/${id}`);

export const addCategoryApi = (formData) => API.post('/categories/add', formData, {
    headers: { "Content-Type": "multipart/form-data" }
});
export const updateCategoryApi = (id, formData) => API.put(`/categories/update/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
});

// ==========================================
//            SUB-CATEGORY APIs
// ==========================================
export const getSubCategories = (page = 1, search = '', parentId = '') => 
    API.get(`/subcategories/all?page=${page}&search=${search}&parentId=${parentId}`);

export const getSubCategoryById = (id) => API.get(`/subcategories/get/${id}`);

export const addSubCategoryApi = (formData) => 
    API.post('/subcategories/add', formData, { 
        headers: { "Content-Type": "multipart/form-data" } 
    });

export const updateSubCategoryApi = (id, formData) => 
    API.put(`/subcategories/update/${id}`, formData, { 
        headers: { "Content-Type": "multipart/form-data" } 
    });

export const deleteSubCategoryApi = (id) => API.delete(`/subcategories/delete/${id}`);
export const getCountries = () => API.get('/location/countries');
export const getStates = (countryId) => API.get(`/location/states/${countryId}`);
export const getCities = (stateId) => API.get(`/location/cities/${stateId}`);
export const getFeaturedCitiesApi = () => API.get('/location/featured-cities');
export const addCityApi = (formData) => API.post('/location/add', formData, {
    headers: { "Content-Type": "multipart/form-data" }
});
export const updateCityApi = (id, formData) => API.put(`/location/update/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
});
export const deleteCityApi = (id) => API.delete(`/location/delete/${id}`);

// --- Feedbacks ---
export const FeedbackService = {
  // 'api' की जगह 'API' कर दिया गया है
  create: (data) => API.post('/feedbacks', data),
  getAll: (params) => API.get('/feedbacks', { params }),
  getById: (id) => API.get(`/feedbacks/${id}`),
  update: (id, data) => API.put(`/feedbacks/${id}`, data),
  delete: (id) => API.delete(`/feedbacks/${id}`),
};

// --- Complaints ---
export const ComplaintService = {
  // 'api' की जगह 'API' कर दिया गया है
  create: (data) => API.post('/complaints', data),
  getAll: (params) => API.get('/complaints', { params }),
  getById: (id) => API.get(`/complaints/${id}`),
  update: (id, data) => API.put(`/complaints/${id}`, data),
  delete: (id) => API.delete(`/complaints/${id}`),
};


export const ReviewService = {
    create: (data) => API.post('/reviews', data, {
        headers: { "Content-Type": "multipart/form-data" }
    }),
    getPublic: (params) => API.get('/reviews/public', { params }),
    getAllAdmin: (params) => API.get('/reviews/admin', { params }),
    toggleStatus: (id) => API.patch(`/reviews/${id}/status`),
    delete: (id) => API.delete(`/reviews/${id}`),
};

export default API;