import React, { useState } from 'react';
import { 
  X, Mail, Lock, User, Phone, ArrowRight, 
  Eye, EyeOff, ShieldCheck, Globe, ChevronLeft, KeyRound 
} from 'lucide-react';

const AuthModal = ({ isOpen, onClose, initialView = 'login' }) => {
  // Views: 'login', 'register', 'forgot_email', 'forgot_otp', 'forgot_reset'
  const [view, setView] = useState(initialView);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Dummy State for Forgot Password Flow
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  
  if (!isOpen) return null;

  // --- HANDLERS (Dummy Logic) ---
  const handleSendOTP = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setView('forgot_otp');
      alert(`OTP sent to ${email} (Use 1234)`);
    }, 1500);
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (otp === "1234") {
        setView('forgot_reset');
      } else {
        alert("Invalid OTP! Try 1234");
      }
    }, 1000);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert("Password Reset Successfully!");
      setView('login');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
      
      {/* Modal Container */}
      <div className="bg-white w-full max-w-[900px] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative animate-in zoom-in-95 duration-300 min-h-[550px]">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
        >
          <X size={20} />
        </button>

        {/* --- LEFT SIDE: Graphic/Info (Hidden on Mobile) --- */}
        <div className="hidden md:flex w-5/12 p-8 flex-col justify-between text-white relative bg-[#2F3293]">
            <div className="absolute inset-0 bg-gradient-to-br from-[#2F3293] to-[#1a1c5e]"></div>
            
            <div className="relative z-10 mt-6">
                <h2 className="text-3xl font-extrabold mb-3 leading-tight">
                  {view === 'register' ? "Grow with Us!" : "Welcome Back!"}
                </h2>
                <p className="text-blue-100 text-sm opacity-90">
                  {view === 'register' 
                    ? "Join India's fastest growing B2B network today." 
                    : "Login to access verified sellers and manage your requirements."}
                </p>
            </div>

            <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/10">
                    <div className="bg-white p-2 rounded-full text-[#2F3293]"><ShieldCheck size={18}/></div>
                    <div className="text-xs text-blue-100">
                        <span className="font-bold text-white block text-sm">Verified Users</span>
                        100% Genuine Profiles
                    </div>
                </div>
                <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/10">
                    <div className="bg-white p-2 rounded-full text-[#2F3293]"><Globe size={18}/></div>
                    <div className="text-xs text-blue-100">
                        <span className="font-bold text-white block text-sm">Global Network</span>
                        Expand Business Worldwide
                    </div>
                </div>
            </div>

            <div className="relative z-10 text-[10px] text-blue-200/60 text-center">
                &copy; 2026 IndiaBizzness.
            </div>
        </div>

        {/* --- RIGHT SIDE: Forms --- */}
        <div className="w-full md:w-7/12 p-8 md:p-12 bg-white relative flex flex-col justify-center">
          
          {/* 1. LOGIN FORM */}
          {view === 'login' && (
            <div className="animate-in slide-in-from-right-4 duration-300">
                <h3 className="text-2xl font-bold text-slate-800 mb-6">Sign In to Account</h3>
                <form className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
                            <input type="email" placeholder="name@example.com" className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293]" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="flex justify-between">
                             <label className="text-xs font-bold text-gray-500 uppercase">Password</label>
                             <button type="button" onClick={() => setView('forgot_email')} className="text-xs font-bold text-[#ff6a00] hover:underline">Forgot Password?</button>
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
                            <input type={showPassword ? "text" : "password"} placeholder="Enter Password" class="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293]" />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600">
                                {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                            </button>
                        </div>
                    </div>
                    <button className="w-full bg-[#2F3293] hover:bg-[#1f216b] text-white font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2 mt-2">
                        Sign In <ArrowRight size={18} />
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-gray-100 pt-6">
                    <p className="text-sm text-gray-500">Don't have an account?</p>
                    <button onClick={() => setView('register')} className="text-[#ff6a00] font-bold hover:underline mt-1">
                        Create New Account
                    </button>
                </div>
            </div>
          )}

          {/* 2. REGISTER FORM */}
          {view === 'register' && (
             <div className="animate-in slide-in-from-right-4 duration-300">
                <h3 className="text-2xl font-bold text-slate-800 mb-6">Create Account</h3>
                <form className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="relative">
                            <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
                            <input type="text" placeholder="Full Name" className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293]" />
                        </div>
                        <div className="relative">
                            <Phone className="absolute left-3 top-3.5 text-gray-400" size={18} />
                            <input type="tel" placeholder="Mobile" className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293]" />
                        </div>
                    </div>
                    <div className="relative">
                        <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        <input type="email" placeholder="Email Address" className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293]" />
                    </div>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        <input type="password" placeholder="Create Password" class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293]" />
                    </div>
                    
                    <button className="w-full bg-[#ff6a00] hover:bg-[#e65100] text-white font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2 mt-2">
                        Register Now <ArrowRight size={18} />
                    </button>
                </form>
                <div className="mt-6 text-center border-t border-gray-100 pt-4">
                    <p className="text-sm text-gray-500">Already have an account?</p>
                    <button onClick={() => setView('login')} className="text-[#2F3293] font-bold hover:underline mt-1">
                        Sign In Here
                    </button>
                </div>
             </div>
          )}

          {/* 3. FORGOT PASSWORD FLOW */}
          
          {/* Stage A: Enter Email */}
          {view === 'forgot_email' && (
             <div className="animate-in slide-in-from-right-4 duration-300">
                <button onClick={() => setView('login')} className="text-sm text-gray-500 hover:text-[#2F3293] flex items-center gap-1 mb-4"><ChevronLeft size={16}/> Back to Login</button>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Forgot Password?</h3>
                <p className="text-gray-500 text-sm mb-6">Enter your registered email to receive an OTP.</p>
                
                <form onSubmit={handleSendOTP} className="space-y-4">
                    <div className="relative">
                        <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        <input 
                          type="email" 
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email" 
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293]" 
                        />
                    </div>
                    <button disabled={loading} className="w-full bg-[#2F3293] hover:bg-[#1f216b] text-white font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2">
                        {loading ? "Sending..." : "Send OTP"} <ArrowRight size={18} />
                    </button>
                </form>
             </div>
          )}

          {/* Stage B: Enter OTP */}
          {view === 'forgot_otp' && (
             <div className="animate-in slide-in-from-right-4 duration-300">
                <button onClick={() => setView('forgot_email')} className="text-sm text-gray-500 hover:text-[#2F3293] flex items-center gap-1 mb-4"><ChevronLeft size={16}/> Change Email</button>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Verify OTP</h3>
                <p className="text-gray-500 text-sm mb-6">Enter the 4-digit code sent to <span className="font-bold text-slate-800">{email}</span> (Use 1234).</p>
                
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                    <div className="relative">
                        <KeyRound className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        <input 
                          type="text" 
                          required
                          maxLength="4"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          placeholder="Enter 4-digit OTP" 
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293] tracking-widest font-bold text-lg" 
                        />
                    </div>
                    <button disabled={loading} className="w-full bg-[#2F3293] hover:bg-[#1f216b] text-white font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2">
                        {loading ? "Verifying..." : "Verify OTP"} <ArrowRight size={18} />
                    </button>
                </form>
             </div>
          )}

          {/* Stage C: Reset Password */}
          {view === 'forgot_reset' && (
             <div className="animate-in slide-in-from-right-4 duration-300">
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Reset Password</h3>
                <p className="text-gray-500 text-sm mb-6">Create a strong new password for your account.</p>
                
                <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="relative">
                        <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        <input type="password" required placeholder="New Password" class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293]" />
                    </div>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        <input type="password" required placeholder="Confirm New Password" class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2F3293]" />
                    </div>
                    <button disabled={loading} className="w-full bg-[#ff6a00] hover:bg-[#e65100] text-white font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2">
                        {loading ? "Updating..." : "Update Password"} <ArrowRight size={18} />
                    </button>
                </form>
             </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AuthModal;