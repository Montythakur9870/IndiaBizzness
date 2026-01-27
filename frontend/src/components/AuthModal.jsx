import React, { useState, useEffect } from 'react';
import { 
  Mail, Lock, User, Phone, ArrowRight, ArrowLeft,
  Eye, EyeOff, ShieldCheck, Globe, KeyRound, Home, Clock, X
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 
import { toast } from 'react-hot-toast';

// --- Reusable Input Component ---
const InputGroup = ({ icon: Icon, type, name, placeholder, value, onChange, isPass = false, show, toggle, ...props }) => (
    <div className="relative group w-full">
        <Icon className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-[#2F3293] transition-colors" size={18}/>
        <input 
            name={name} 
            type={isPass ? (show ? "text" : "password") : type} 
            required={!props.optional}
            placeholder={placeholder} 
            value={value} 
            onChange={onChange} 
            className="w-full pl-10 pr-10 p-3 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293] outline-none transition-all placeholder:text-gray-400 text-sm" 
            {...props}
        />
        {isPass && (
            <button type="button" onClick={toggle} className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600">
                {show ? <EyeOff size={18}/> : <Eye size={18}/>}
            </button>
        )}
    </div>
);

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // These functions come from your AuthContext (which calls the backend APIs)
  const { 
      login, registerStep1, verifyAndRegister, resendOtp,
      sendForgotOtp, verifyForgotOtp, resetPassword 
  } = useAuth();

  const from = location.state?.from?.pathname || "/dashboard";

  const getInitialView = () => {
    if (location.pathname === '/signup') return 'register';
    return 'login';
  };

  const [view, setView] = useState(getInitialView());
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // --- FORM DATA STATE (Updated to include reset password fields) ---
  const [formData, setFormData] = useState({
    name: '', 
    email: '', 
    phone: '', 
    password: '', 
    confirmPassword: '', 
    otp: '',
    newPassword: '',         // Added for Reset Flow
    confirmNewPassword: ''   // Added for Reset Flow
  });

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Timer Logic for OTP
  useEffect(() => {
      let interval;
      if (timer > 0) {
          interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
      }
      return () => clearInterval(interval);
  }, [timer]);

  const startTimer = () => setTimer(20);

  // --- 1. LOGIN LOGIC ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // API Call: login(email, password)
    const user = await login(formData.email, formData.password);
    setLoading(false);

    if (user) {
        // Redirect based on Role (Backend sends user.role)
        if (user.role === 'admin') {
            navigate('/admin', { replace: true });
        } else {
            const target = from.includes('/admin') ? '/dashboard' : from;
            navigate(target, { replace: true });
        }
    }
  };

  // --- 2. REGISTER FLOW ---
  const handleRegister = async (e) => {
    e.preventDefault();
    if(formData.password !== formData.confirmPassword) {
        return toast.error("Passwords do not match!");
    }
    
    setLoading(true);
    // API Call: registerStep1({ name, email, phone, password })
    const success = await registerStep1({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password
    });
    setLoading(false);

    if (success) {
        setFormData(prev => ({ ...prev, otp: '' })); 
        setView('verify_reg_otp');
        startTimer();
    }
  };

  const handleVerifyRegister = async (e) => {
      e.preventDefault();
      setLoading(true);
      // API Call: verifyAndRegister(email, otp)
      const user = await verifyAndRegister(formData.email, formData.otp.trim());
      setLoading(false);
      
      if (user) {
          navigate('/dashboard'); 
      }
  };

  // --- 3. FORGOT PASSWORD FLOW ---
  const handleForgotSend = async (e) => {
      e.preventDefault();
      setLoading(true);
      // API Call: sendForgotOtp(email)
      const success = await sendForgotOtp(formData.email);
      setLoading(false);
      if(success) {
          setFormData(prev => ({ ...prev, otp: '' })); 
          setView('forgot_otp');
          startTimer();
      }
  };

  const handleVerifyForgot = async (e) => {
      e.preventDefault();
      if(!formData.otp || formData.otp.length < 4) return toast.error("Enter valid OTP");

      setLoading(true);
      // API Call: verifyForgotOtp(email, otp)
      const success = await verifyForgotOtp(formData.email, formData.otp.trim());
      setLoading(false);
      if(success) setView('forgot_new_pass');
  };

  const handleResetFinal = async (e) => {
      e.preventDefault();
      if(formData.newPassword !== formData.confirmNewPassword) return toast.error("Passwords mismatch!");
      
      setLoading(true);
      // API Call: resetPassword(email, newPassword)
      const success = await resetPassword(formData.email, formData.newPassword);
      setLoading(false);
      if(success) {
        setView('login');
        // Clear sensitive fields
        setFormData(prev => ({ ...prev, password: '', confirmPassword: '', newPassword: '', confirmNewPassword: '' }));
      }
  };

  // --- RESEND OTP LOGIC ---
  const handleResend = async (type) => {
      if(timer > 0) return;
      setLoading(true);
      setFormData(prev => ({ ...prev, otp: '' }));
      // API Call: resendOtp(email, type) -> type is 'register' or 'forgot'
      const success = await resendOtp(formData.email, type); 
      setLoading(false);
      if(success) startTimer();
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 p-4 relative font-sans">
      <div className="absolute inset-0 bg-[#2F3293]/5 z-0"></div>
      
      {/* Main Container */}
      <div className="bg-white w-full max-w-[1000px] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative z-10 min-h-[500px] md:min-h-[600px] animate-in zoom-in-95 duration-500">
        
        {/* Mobile Nav */}
        <div className="absolute top-0 left-0 w-full flex justify-between items-center p-4 z-20 md:hidden bg-white/90 backdrop-blur-sm border-b border-gray-100">
             <button onClick={() => navigate('/')} className="text-gray-500 hover:text-[#2F3293] flex items-center gap-1 text-sm font-medium">
                <ArrowLeft size={18} /> Home
             </button>
             <button onClick={() => navigate('/')} className="p-1 bg-gray-100 rounded-full text-gray-500">
                <X size={18} />
             </button>
        </div>

        {/* Desktop Nav */}
        <button onClick={() => navigate('/')} className="hidden md:flex absolute top-6 left-6 z-20 items-center gap-2 text-gray-500 hover:text-[#2F3293] transition-colors font-medium text-sm bg-white/80 px-3 py-1.5 rounded-full backdrop-blur-sm border border-gray-100 shadow-sm">
            <Home size={16} /> <span>Back to Home</span>
        </button>
        <button onClick={() => navigate('/')} className="hidden md:flex absolute top-4 right-4 z-20 p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-500 transition-colors">
            <X size={20} />
        </button>

        {/* --- LEFT SIDE (Banner) --- */}
        <div className="hidden md:flex w-5/12 p-10 flex-col justify-between text-white relative bg-[#2F3293]">
            <div className="absolute inset-0 bg-gradient-to-br from-[#2F3293] to-[#1a1c5e]"></div>
            <div className="relative z-10 mt-16">
                <h2 className="text-3xl font-extrabold mb-4 leading-tight">
                  {view.includes('register') || view.includes('verify_reg') ? "Join IndiaBizzness" : "Welcome Back!"}
                </h2>
                <p className="text-blue-100 text-sm opacity-90 leading-relaxed">
                  {view.includes('register') || view.includes('verify_reg')
                    ? "Create your account to connect with buyers and sellers across India." 
                    : "Login to access your dashboard and manage your account."}
                </p>
            </div>
            <div className="relative z-10 space-y-5">
                <div className="flex items-center gap-4 bg-white/10 p-4 rounded-xl border border-white/10 backdrop-blur-sm"><ShieldCheck size={20}/><div className="text-xs text-blue-100"><span className="font-bold text-white block text-sm">Secure & Verified</span>100% genuine profiles.</div></div>
                <div className="flex items-center gap-4 bg-white/10 p-4 rounded-xl border border-white/10 backdrop-blur-sm"><Globe size={20}/><div className="text-xs text-blue-100"><span className="font-bold text-white block text-sm">Pan India Network</span>Expand business nationwide.</div></div>
            </div>
            <div className="relative z-10 text-[11px] text-blue-200/60 text-center mt-8">&copy; 2026 IndiaBizzness. All Rights Reserved.</div>
        </div>

        {/* --- RIGHT SIDE (Forms) --- */}
        <div className="w-full md:w-7/12 p-6 pt-16 md:p-12 bg-white relative flex flex-col justify-center overflow-y-auto max-h-[90vh] md:max-h-full custom-scrollbar">
          
          {/* VIEW 1: LOGIN */}
          {view === 'login' && (
            <div className="animate-in slide-in-from-right-8 duration-300">
                <h3 className="text-2xl md:text-3xl font-bold text-slate-800 mb-6">Sign In</h3>
                <form onSubmit={handleLogin} className="space-y-5">
                    <InputGroup icon={Mail} type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} />
                    <InputGroup icon={Lock} name="password" placeholder="Password" value={formData.password} onChange={handleChange} isPass={true} show={showPass} toggle={() => setShowPass(!showPass)} />
                    <div className="flex justify-end"><button type="button" onClick={() => setView('forgot_email')} className="text-xs font-bold text-[#ff6a00] hover:underline">Forgot Password?</button></div>
                    <button disabled={loading} className="w-full bg-[#2F3293] text-white font-bold py-3.5 rounded-lg hover:bg-[#1a1c5e] transition-all flex items-center justify-center gap-2">{loading ? 'Authenticating...' : <>Sign In <ArrowRight size={18} /></>}</button>
                </form>
                <div className="mt-8 text-center pt-6 border-t border-gray-100"><p className="text-sm text-gray-500">Don't have an account?</p><button onClick={() => setView('register')} className="text-[#ff6a00] font-bold hover:underline mt-1">Create New Account</button></div>
            </div>
          )}

          {/* VIEW 2: REGISTER */}
          {view === 'register' && (
             <div className="animate-in slide-in-from-right-8 duration-300">
                <h3 className="text-2xl md:text-3xl font-bold text-slate-800 mb-4">Create Account</h3>
                <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputGroup icon={User} type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} />
                            <InputGroup icon={Phone} type="tel" name="phone" placeholder="Mobile" value={formData.phone} onChange={handleChange} />
                        </div>
                        <InputGroup icon={Mail} type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <InputGroup icon={Lock} name="password" placeholder="Password" value={formData.password} onChange={handleChange} isPass={true} show={showPass} toggle={() => setShowPass(!showPass)} />
                        <InputGroup icon={Lock} name="confirmPassword" placeholder="Confirm" value={formData.confirmPassword} onChange={handleChange} isPass={true} show={showConfirmPass} toggle={() => setShowConfirmPass(!showConfirmPass)} />
                    </div>

                    <button disabled={loading} className="w-full bg-[#2F3293] text-white font-bold py-3.5 rounded-lg hover:bg-[#1a1c5e] transition-all flex items-center justify-center gap-2 mt-6 shadow-lg">
                        {loading ? 'Processing...' : <>Register & Verify <ArrowRight size={18} /></>}
                    </button>
                </form>
                <div className="mt-4 text-center pt-4 border-t border-gray-100"><button onClick={() => setView('login')} className="text-[#2F3293] font-bold hover:underline text-sm">Already have an account? Sign In</button></div>
             </div>
          )}

          {/* VIEW 3: VERIFY REGISTRATION OTP */}
          {view === 'verify_reg_otp' && (
             <div className="animate-in slide-in-from-right-8 duration-300 text-center">
                <div className="bg-green-50 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600"><Mail size={32} className="md:w-9 md:h-9"/></div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Check Your Email</h3>
                <p className="text-gray-500 text-sm mb-8">We sent a verification code to <br/><span className="font-bold text-slate-800 text-base">{formData.email}</span></p>
                <form onSubmit={handleVerifyRegister} className="space-y-6 max-w-xs mx-auto">
                    <input name="otp" type="text" maxLength="4" placeholder="0000" required value={formData.otp} onChange={handleChange} className="w-full text-center text-3xl md:text-4xl tracking-[15px] font-bold p-3 md:p-4 border-2 border-gray-200 rounded-2xl focus:border-[#2F3293] outline-none text-[#2F3293]" autoFocus />
                    <button disabled={loading} className="w-full bg-[#2F3293] text-white font-bold py-3.5 rounded-lg shadow-lg hover:bg-[#1a1c5e] transition-all">{loading ? 'Verifying...' : 'Verify OTP & Login'}</button>
                </form>
                <div className="mt-8 flex flex-col items-center gap-3">
                    <p className="text-xs text-gray-400">Didn't receive code?</p>
                    <button onClick={() => handleResend('register')} disabled={timer > 0 || loading} className={`text-sm font-bold flex items-center gap-2 px-4 py-2 rounded-full transition-all ${timer > 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-orange-50 text-[#ff6a00] hover:bg-orange-100'}`}>{timer > 0 ? <><Clock size={16}/> Resend in {timer}s</> : "Resend OTP Now"}</button>
                </div>
                <button onClick={() => setView('register')} className="mt-6 text-xs text-gray-400 hover:text-gray-600 flex items-center justify-center gap-1"><ArrowLeft size={14}/> Wrong Email? Go Back</button>
             </div>
          )}

          {/* VIEW 4: FORGOT PASSWORD (EMAIL) */}
          {view === 'forgot_email' && (
             <div className="animate-in slide-in-from-right-8 duration-300">
                <button onClick={() => setView('login')} className="text-sm text-gray-500 hover:text-[#2F3293] flex items-center gap-1 mb-6"><ArrowLeft size={16}/> Back to Login</button>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Reset Password</h3>
                <p className="text-gray-500 text-sm mb-8">Enter your registered email ID to receive a secure reset code.</p>
                <form onSubmit={handleForgotSend} className="space-y-6">
                    <InputGroup icon={Mail} type="email" name="email" placeholder="Enter your email" value={formData.email} onChange={handleChange} />
                    <button disabled={loading} className="w-full bg-[#2F3293] text-white font-bold py-3.5 rounded-lg shadow-lg hover:bg-[#1a1c5e] flex items-center justify-center gap-2">{loading ? "Sending..." : <>Send OTP <ArrowRight size={18}/></>}</button>
                </form>
             </div>
          )}

          {/* VIEW 5: FORGOT PASSWORD (OTP) */}
          {view === 'forgot_otp' && (
             <div className="animate-in slide-in-from-right-8 duration-300 text-center">
                <div className="bg-orange-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-[#ff6a00]"><KeyRound size={32}/></div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Enter Reset Code</h3>
                <p className="text-gray-500 text-sm mb-6">Sent to <span className="font-bold text-slate-800">{formData.email}</span></p>
                <form onSubmit={handleVerifyForgot} className="space-y-6 max-w-xs mx-auto">
                    <input name="otp" type="text" maxLength="4" placeholder="0000" required value={formData.otp} onChange={handleChange} className="w-full text-center text-3xl tracking-[12px] font-bold p-4 border-2 border-gray-200 rounded-2xl focus:border-[#ff6a00] text-[#2F3293]" autoFocus />
                    <button disabled={loading} className="w-full bg-[#2F3293] text-white font-bold py-3.5 rounded-lg">{loading ? "Verifying..." : "Verify OTP"}</button>
                </form>
                <div className="mt-6 text-center"><button onClick={() => handleResend('forgot')} disabled={timer > 0} className={`text-sm font-bold ${timer > 0 ? 'text-gray-400' : 'text-[#ff6a00] hover:underline'}`}>{timer > 0 ? `Resend in ${timer}s` : "Resend OTP"}</button></div>
                <button onClick={() => setView('forgot_email')} className="mt-6 text-xs text-gray-400 hover:text-gray-600 flex items-center justify-center gap-1"><ArrowLeft size={14}/> Change Email</button>
             </div>
          )}

          {/* VIEW 6: NEW PASSWORD */}
          {view === 'forgot_new_pass' && (
             <div className="animate-in slide-in-from-right-8 duration-300">
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Set New Password</h3>
                <p className="text-gray-500 text-sm mb-8">Create a strong password for your account.</p>
                <form onSubmit={handleResetFinal} className="space-y-5">
                    <InputGroup icon={Lock} name="newPassword" placeholder="New Password" value={formData.newPassword} onChange={handleChange} isPass={true} show={showPass} toggle={() => setShowPass(!showPass)} />
                    <InputGroup icon={Lock} name="confirmNewPassword" placeholder="Confirm Password" value={formData.confirmNewPassword} onChange={handleChange} isPass={true} show={showConfirmPass} toggle={() => setShowConfirmPass(!showConfirmPass)} />
                    <button disabled={loading} className="w-full bg-[#ff6a00] text-white font-bold py-3.5 rounded-lg hover:bg-[#e65100] transition-all shadow-lg shadow-orange-200 mt-4">{loading ? "Updating..." : "Reset Password"}</button>
                </form>
             </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AuthPage;