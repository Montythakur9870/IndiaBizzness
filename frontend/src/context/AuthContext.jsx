import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
// Nayi API file import karein
import { 
  loginUser, registerUser, verifyOtp, resendOtp, 
  forgotPassword, verifyForgotOtp, resetPassword 
} from '../service/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load User on Startup
  useEffect(() => {
    const checkUserLoggedIn = () => {
      const storedUser = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      
      if (storedUser && token) {
        setUser(JSON.parse(storedUser));
        // Note: Axios interceptor ab token khud handle karega, yahan set karne ki zarurat nahi
      }
      setLoading(false);
    };
    checkUserLoggedIn();
  }, []);

  // --- LOGIN ---
  const login = async (email, password) => {
    try {
      // API Call using service file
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

  // --- REGISTER STEP 1 ---
  const registerStep1 = async (userData) => {
    try {
      const res = await registerUser(userData);
      toast.success(res.data.message);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration Failed");
      return false;
    }
  };

  // --- REGISTER STEP 2: VERIFY ---
  const verifyAndRegister = async (email, otp) => {
    try {
      const res = await verifyOtp({ email, otp });
      
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      setUser(user);
      toast.success("Account Verified Successfully!");
      return user;
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid OTP");
      return null;
    }
  };

  // --- RESEND OTP ---
  const handleResendOtp = async (email, type) => {
      try {
          await resendOtp({ email, type });
          toast.success("OTP Resent Successfully!");
          return true;
      } catch (error) {
          toast.error("Could not resend OTP");
          return false;
      }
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

  const logout = () => {
    localStorage.clear();
    setUser(null);
    toast.success("Logged out");
  };

  return (
    <AuthContext.Provider value={{ 
        user, loading, login, logout,
        registerStep1, verifyAndRegister, 
        resendOtp: handleResendOtp,
        sendForgotOtp, verifyForgotOtp: verifyForgotOtpCall, resetPassword: resetPasswordCall
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);