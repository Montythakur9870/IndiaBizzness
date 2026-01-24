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

// ==========================================
//           USER PROFILE & DASHBOARD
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
//           USER MANAGEMENT (ADMIN)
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
export const addProduct = (data) => API.post('/products/add', data);
export const getAllProducts = () => API.get('/products/all');

// ==========================================
//               ANALYTICS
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

// ==========================================
//        CITY / LOCATION APIs (NEW)
// ==========================================
export const getFeaturedCitiesApi = () => API.get('/cities');
export const addCityApi = (formData) => API.post('/cities/add', formData, {
    headers: { "Content-Type": "multipart/form-data" }
});
export const updateCityApi = (id, formData) => API.put(`/cities/update/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
});
export const deleteCityApi = (id) => API.delete(`/cities/delete/${id}`);

export default API;