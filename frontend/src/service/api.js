import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const SERVER_URL = API_URL.replace("/api", "");

const API = axios.create({
  baseURL: API_URL,
});

// Add/Update this named export
export const axiosInstance = axios.create({
  baseURL: `${SERVER_URL}/api`,
  withCredentials: true,
});

// Attach Token
API.interceptors.request.use((req) => {
  if (localStorage.getItem("token")) {
    req.headers.Authorization = `Bearer ${localStorage.getItem("token")}`;
  }
  return req;
});

// --- AUTHENTICATION ---
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const verifyEmailOtpApi = (data) => API.post("/auth/verify-email", data);
export const verifyMobileOtpApi = (data) =>
  API.post("/auth/verify-mobile", data);
export const resendOtp = (data) => API.post("/auth/resend-otp", data);
export const forgotPassword = (data) => API.post("/auth/forgot-password", data);
export const verifyForgotOtp = (data) =>
  API.post("/auth/verify-forgot-otp", data);
export const resetPassword = (data) => API.post("/auth/reset-password", data);
export const updateUserRole = (data) => API.put("/auth/update-role", data);
export const impersonateUserApi = (id) => API.post(`/auth/impersonate/${id}`);

// --- USER PROFILE ---
export const getMyProfileApi = () => API.get("/users/profile");
export const getUserByIdApi = (id) => API.get(`/users/${id}`);
export const updateUserProfileApi = (formData) =>
  API.put("/users/update-profile", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const upgradeMembershipApi = (planId) =>
  API.post("/users/upgrade-plan", { planId });

// --- MEMBERSHIP PLANS ---
export const getPublicPlansApi = () => API.get("/plans/active");
export const getAllPlansAdminApi = () => API.get("/plans/admin/all");
export const createPlanApi = (data) => API.post("/plans/add", data);
export const updatePlanApi = (id, data) => API.put(`/plans/update/${id}`, data);
export const deletePlanApi = (id) => API.delete(`/plans/delete/${id}`);

// --- ADMIN USER MANAGEMENT ---
export const getAllUsersApi = (page = 1, search = "", role = "") =>
  API.get(`/users/all?page=${page}&search=${search}&role=${role}`);
export const updateUserApi = (id, data) => API.put(`/users/update/${id}`, data);
export const deleteUserApi = (id) => API.delete(`/users/delete/${id}`);

// --- PRODUCTS ---
export const getAllProductsApi = (page = 1, search = "", filters = {}) => {
  const query = new URLSearchParams({ page, search, ...filters }).toString();
  return API.get(`/products/all?${query}`);
};

export const getProductBySlugApi = (slug) => API.get(`/products/${slug}`);
export const getMyProductsApi = (page = 1, limit = 10, search = '') => {
    return API.get(`/products/my-products?page=${page}&limit=${limit}&search=${search}`);
};
export const addProductApi = (formData) =>
  API.post("/products/add", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateProductApi = (id, formData) =>
  API.put(`/products/update/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteProductApi = (id) => API.delete(`/products/delete/${id}`);

export const getAllProductsAdminApi = (
  page = 1,
  limit = 20,
  search = "",
  status = "all",
  sort = "desc" // 🔥 Added Sort Parameter
) =>
  API.get(
    `/products/admin/list?page=${page}&limit=${limit}&search=${search}&status=${status}&sort=${sort}`
  );
  
export const verifyProductApi = (id, status) =>
  API.put(`/products/admin/verify/${id}`, { is_verified: status });
export const toggleTopDealApi = (id, status) =>
  API.put(`/products/admin/top-deal/${id}`, { is_top_deal: status });
export const deleteProductAdminApi = (id) =>
  API.delete(`/products/admin/delete/${id}`);
// ✅ NEW: Dedicated API for Top Deals
export const getTopDealsApi = async () => {
  return await API.get('/products/top-deals');
};
// --- CATEGORIES ---
export const getCategories = (page = 1, search = "", limit = "all") =>
  API.get(`/categories/all?page=${page}&search=${search}&limit=${limit}`);
export const getCategoryById = (id) =>
  API.get(`/categories/get-category/${id}`);
export const getCategoryBySlugApi = (slug) =>
  API.get(`/categories/slug/${slug}`);
export const addCategoryApi = (formData) =>
  API.post("/categories/add", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateCategoryApi = (id, formData) =>
  API.put(`/categories/update/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteCategoryApi = (id) => API.delete(`/categories/delete/${id}`);

// --- SUB-CATEGORIES ---
export const getSubCategories = (
  page = 1,
  search = "",
  categoryId = "",
  limit = "all",
) =>
  API.get(
    `/subcategories/all?page=${page}&search=${search}&categoryId=${categoryId}&limit=${limit}`,
  );

export const getSubCategoryById = (id) => API.get(`/subcategories/get/${id}`);
export const getSubCategoryBySlugApi = (slug) =>
  API.get(`/subcategories/slug/${slug}`);
export const addSubCategoryApi = (formData) =>
  API.post("/subcategories/add", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateSubCategoryApi = (id, formData) =>
  API.put(`/subcategories/update/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteSubCategoryApi = (id) =>
  API.delete(`/subcategories/delete/${id}`);

// --- REQUIREMENTS & LEADS ---
export const postRequirement = (data) => API.post("/requirements/add", data);
export const getMyLeadsApi = () => API.get("/requirements/my-leads");
export const getAllLeadsAdminApi = () => API.get("/requirements/admin/all");
export const getLeadDistributionApi = (reqId) =>
  API.get(`/requirements/admin/distribution/${reqId}`);

// --- LOCATION ---
export const getCountries = () => API.get("/location/countries");
export const getStates = (countryId) =>
  API.get(`/location/states/${countryId}`);
export const getCities = (stateId) => API.get(`/location/cities/${stateId}`);

// 🔥 NEW: Fetch All Cities directly from Cities Table (ID + Name)
export const getAllCitiesApi = () => API.get("/location/all-cities");

export const getFeaturedCitiesApi = () => API.get("/location/featured-cities");
export const addCityApi = (formData) =>
  API.post("/location/add", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateCityApi = (id, formData) =>
  API.put(`/location/update/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteCityApi = (id) => API.delete(`/location/delete/${id}`);

export const ComplaintService = {
  create: (data) => API.post("/complaints", data),
  getAll: (params) => API.get("/complaints", { params }),
  delete: (id) => API.delete(`/complaints/${id}`),
};

// --- REVIEWS ---
export const ReviewService = {
  create: (data) =>
    API.post("/reviews", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getPublic: (params) => API.get("/reviews/public", { params }),
  getAllAdmin: (params) => API.get("/reviews/admin", { params }),
  toggleStatus: (id) => API.patch(`/reviews/${id}/status`),
  delete: (id) => API.delete(`/reviews/${id}`),
};

// --- CHANNEL PARTNERS ---
export const createChannelPartnerApi = (data) =>
  API.post("/channel-partners", data);
export const getAllChannelPartnersApi = () => API.get("/channel-partners");
export const updateChannelPartnerApi = (id, data) =>
  API.put(`/channel-partners/${id}`, data);
export const deleteChannelPartnerApi = (id) =>
  API.delete(`/channel-partners/${id}`);

// --- ANALYTICS ---
export const trackWebsiteVisit = () => API.post("/analytics/track");
export const getDashboardStats = (period = "week") =>
  API.get(`/analytics/stats?period=${period}`);

export const FeedbackService = {
  create: (data) => API.post("/feedbacks", data),
  getAll: () => API.get("/feedbacks"),
  getById: (id) => API.get(`/feedbacks/${id}`),
  update: (id, data) => API.put(`/feedbacks/${id}`, data),
  delete: (id) => API.delete(`/feedbacks/${id}`),
};

// --- BANNER ---
export const addBannerApi = (formData) => {
  return API.post("/banners/add", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const getBannersApi = () => API.get("/banners/all");
export const getBannerByIdApi = (id) => API.get(`/banners/${id}`);
export const updateBannerApi = (id, formData) => {
  return API.put(`/banners/update/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const deleteBannerApi = (id) => API.delete(`/banners/delete/${id}`);

export const EnquiryService = {
  createContact: (data) => API.post("/contact", data),
  getAllContacts: () => API.get("/contact"),
  getContactById: (id) => API.get(`/contact/${id}`),
  updateContact: (id, data) => API.put(`/contact/${id}`, data), // data can be { status: 'Resolved' }
  deleteContact: (id) => API.delete(`/contact/${id}`),
};

export const BlogService = {
  getAll: () => API.get("/blogs/all"),
  getBySlug: (slug) => API.get(`/blogs/slug/${slug}`),
  
  create: (formData) =>
    API.post("/blogs/add", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    API.put(`/blogs/update/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id) => API.delete(`/blogs/delete/${id}`),
};

export default API;
