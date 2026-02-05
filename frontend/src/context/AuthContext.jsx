import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { 
  loginUser, 
  forgotPassword, 
  verifyForgotOtp, 
  resetPassword,
  getMyProfileApi // ✅ Import Profile API to sync latest role
} from '../service/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load User on Startup (Updated to Fetch from DB)
  useEffect(() => {
    const checkUserLoggedIn = async () => {
      const token = localStorage.getItem('token');
      
      if (token) {
        try {
            // ✅ Database se latest details lao
            const res = await getMyProfileApi();
            if(res.data.success) {
                setUser(res.data.user); // Update state with fresh DB data
                localStorage.setItem('user', JSON.stringify(res.data.user)); // Update LocalStorage
            }
        } catch (error) {
            console.error("Session Expired or Invalid Token");
            localStorage.clear();
            setUser(null);
        }
      }
      setLoading(false);
    };
    
    checkUserLoggedIn();
  }, []);

  // --- LOGIN ---
  const login = async (email, password) => {
    try {
      const res = await loginUser({ email, password });
      
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      setUser(user);
      toast.success(`Welcome back, ${user.name}!`);
      return user;
    } catch (error) {
      toast.error(error.response?.data?.message || "Login Failed");
      return null;
    }
  };

  // --- LOGOUT ---
  const logout = () => {
    localStorage.clear();
    setUser(null);
    toast.success("Logged out");
    // Optional: Window reload to clear all states completely
    window.location.href = '/login'; 
  };

  // --- FORGOT PASSWORD STEP 1 ---
  const sendForgotOtp = async (email) => {
      try {
          const res = await forgotPassword({ email });
          toast.success(res.data.message);
          return true;
      } catch (error) {
          toast.error(error.response?.data?.message || "User not found");
          return false;
      }
  };

  // --- FORGOT PASSWORD STEP 2 ---
  const verifyForgotOtpCall = async (email, otp) => {
      try {
          await verifyForgotOtp({ email, otp });
          toast.success("OTP Verified! Set New Password.");
          return true;
      } catch (error) {
          toast.error("Invalid OTP");
          return false;
      }
  };

  // --- FORGOT PASSWORD STEP 3 ---
  const resetPasswordCall = async (email, newPassword) => {
      try {
          const res = await resetPassword({ email, newPassword });
          toast.success(res.data.message);
          return true;
      } catch (error) {
          toast.error("Failed to reset password");
          return false;
      }
  };

  return (
    <AuthContext.Provider value={{ 
        user, 
        loading, 
        login, 
        logout,
        sendForgotOtp, 
        verifyForgotOtp: verifyForgotOtpCall, 
        resetPassword: resetPasswordCall
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);