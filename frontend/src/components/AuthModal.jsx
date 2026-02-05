import React, { useState, useEffect } from 'react';
import { 
  Mail, Lock, User, Phone, ArrowRight, ArrowLeft,
  Eye, EyeOff, ShieldCheck, Globe, KeyRound, Home, Clock, X, Smartphone, CheckCircle
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 
import { toast } from 'react-hot-toast';
// ✅ Import API functions (No direct axios usage)
import { 
    registerUser, 
    verifyEmailOtpApi, 
    verifyMobileOtpApi, 
    resendOtp 
} from '../service/api';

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
  
  // Use Context for Legacy flows (Login, Forgot Pass)
  const { 
      login, sendForgotOtp, verifyForgotOtp, resetPassword 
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

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '', 
    otp: '', newPassword: '', confirmNewPassword: '' 
  });

  const [otpData, setOtpData] = useState({ emailOtp: '', mobileOtp: '' });
  const [verificationStatus, setVerificationStatus] = useState({ email: false, mobile: false });

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  useEffect(() => {
      let interval;
      if (timer > 0) {
          interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
      }
      return () => clearInterval(interval);
  }, [timer]);

  const startTimer = () => setTimer(30);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const user = await login(formData.email, formData.password);
    setLoading(false);

    if (user) {
        if (user.role === 'admin') {
            navigate('/admin', { replace: true });
        } else {
            const target = from.includes('/admin') ? '/dashboard' : from;
            navigate(target, { replace: true });
        }
    }
  };

  // ✅ Updated Register Handler using API function
  const handleRegister = async (e) => {
    e.preventDefault();
    if(formData.password !== formData.confirmPassword) {
        return toast.error("Passwords do not match!");
    }
    
    setLoading(true);
    try {
        const res = await registerUser({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password
        });

        if (res.data) {
            toast.success("OTPs Sent to Email & Mobile!");
            setView('verify_dual'); 
        }
    } catch (error) {
        console.error("Register Error:", error);
        toast.error(error.response?.data?.message || "Registration Failed");
    } finally {
        setLoading(false);
    }
  };

  // ✅ Updated Verify Email Handler using API function
  const handleVerifyEmail = async () => {
      if(!otpData.emailOtp) return toast.error("Enter Email OTP");
      try {
          const res = await verifyEmailOtpApi({ email: formData.email, otp: otpData.emailOtp });
          if(res.data.success) {
              setVerificationStatus(prev => ({...prev, email: true}));
              toast.success("Email Verified Successfully!");
              if(res.data.token) localStorage.setItem('token', res.data.token);
          }
      } catch (error) { toast.error(error.response?.data?.message || "Invalid Email OTP"); }
  };

  // ✅ Updated Verify Mobile Handler using API function
  const handleVerifyMobile = async () => {
      if(!otpData.mobileOtp) return toast.error("Enter Mobile OTP");
      try {
          const res = await verifyMobileOtpApi({ phone: formData.phone, otp: otpData.mobileOtp });
          if(res.data.success) {
              setVerificationStatus(prev => ({...prev, mobile: true}));
              toast.success("Mobile Verified Successfully!");
              if(res.data.token) localStorage.setItem('token', res.data.token);
          }
      } catch (error) { toast.error(error.response?.data?.message || "Invalid Mobile OTP"); }
  };

  const handleFinalizeRegistration = () => {
      if(verificationStatus.email || verificationStatus.mobile) {
          navigate('/dashboard');
      } else {
          toast.error("Please verify at least one method to continue.");
      }
  };

  // ✅ Updated Resend Handler using API function
  const handleResend = async (type) => {
      if(timer > 0) return;
      setLoading(true);
      
      try {
        await resendOtp({ email: formData.email, type });
        toast.success(`${type === 'mobile' ? 'Mobile' : 'Email'} OTP Resent!`);
        startTimer();
      } catch (error) {
        toast.error("Failed to resend OTP");
      } finally {
        setLoading(false);
      }
  };

  // ... (Forgot Password logic remains same as it uses Context)
  const handleForgotSend = async (e) => {
      e.preventDefault();
      setLoading(true);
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
      const success = await verifyForgotOtp(formData.email, formData.otp.trim());
      setLoading(false);
      if(success) setView('forgot_new_pass');
  };

  const handleResetFinal = async (e) => {
      e.preventDefault();
      if(formData.newPassword !== formData.confirmNewPassword) return toast.error("Passwords mismatch!");
      
      setLoading(true);
      const success = await resetPassword(formData.email, formData.newPassword);
      setLoading(false);
      if(success) {
        setView('login');
        setFormData(prev => ({ ...prev, password: '', confirmPassword: '', newPassword: '', confirmNewPassword: '' }));
      }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 p-4 relative font-sans">
      <div className="absolute inset-0 bg-[#2F3293]/5 z-0"></div>
      
      <div className="bg-white w-full max-w-[1000px] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative z-10 min-h-[500px] md:min-h-[600px] animate-in zoom-in-95 duration-500">
        
        <div className="absolute top-0 left-0 w-full flex justify-between items-center p-4 z-20 md:hidden bg-white/90 backdrop-blur-sm border-b border-gray-100">
             <button onClick={() => navigate('/')} className="text-gray-500 hover:text-[#2F3293] flex items-center gap-1 text-sm font-medium">
                <ArrowLeft size={18} /> Home
             </button>
             <button onClick={() => navigate('/')} className="p-1 bg-gray-100 rounded-full text-gray-500">
                <X size={18} />
             </button>
        </div>

        <button onClick={() => navigate('/')} className="hidden md:flex absolute top-6 left-6 z-20 items-center gap-2 text-gray-500 hover:text-[#2F3293] transition-colors font-medium text-sm bg-white/80 px-3 py-1.5 rounded-full backdrop-blur-sm border border-gray-100 shadow-sm">
            <Home size={16} /> <span>Back to Home</span>
        </button>
        <button onClick={() => navigate('/')} className="hidden md:flex absolute top-4 right-4 z-20 p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-500 transition-colors">
            <X size={20} />
        </button>

        {/* --- LEFT BANNER --- */}
        <div className="hidden md:flex w-5/12 p-10 flex-col justify-between text-white relative bg-[#2F3293]">
            <div className="absolute inset-0 bg-gradient-to-br from-[#2F3293] to-[#1a1c5e]"></div>
            <div className="relative z-10 mt-16">
                <h2 className="text-3xl font-extrabold mb-4 leading-tight">
                  {view.includes('register') || view === 'verify_dual' ? "Join IndiaBizzness" : "Welcome Back!"}
                </h2>
                <p className="text-blue-100 text-sm opacity-90 leading-relaxed">
                  {view.includes('register') || view === 'verify_dual'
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

        {/* --- RIGHT FORMS --- */}
        <div className="w-full md:w-7/12 p-6 pt-16 md:p-12 bg-white relative flex flex-col justify-center overflow-y-auto max-h-[90vh] md:max-h-full custom-scrollbar">
          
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

          {view === 'verify_dual' && (
             <div className="animate-in slide-in-from-right-8 duration-300">
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Verify Your Account</h3>
                <p className="text-sm text-gray-500 mb-6">Enter OTPs sent to <span className="font-bold">{formData.email}</span> and <span className="font-bold">+91 {formData.phone}</span></p>

                <div className="space-y-4">
                    {/* Email Verification Block */}
                    <div className={`p-4 border rounded-xl transition-all ${verificationStatus.email ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}>
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                                <Mail size={16} className="text-[#2F3293]"/> Email Verification
                            </div>
                            {verificationStatus.email && <CheckCircle size={18} className="text-green-600"/>}
                        </div>
                        {!verificationStatus.email && (
                            <div className="flex gap-2">
                                <input type="text" placeholder="Email OTP" maxLength={4} className="flex-1 p-2 border rounded-lg text-center font-bold tracking-widest outline-none focus:border-[#2F3293]" value={otpData.emailOtp} onChange={(e)=>setOtpData({...otpData, emailOtp: e.target.value})} />
                                <button onClick={handleVerifyEmail} className="bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-slate-800">Verify</button>
                            </div>
                        )}
                        {!verificationStatus.email && (
                            <button onClick={() => handleResend('email')} className="text-[10px] text-orange-500 font-bold mt-2 hover:underline">Resend Email OTP</button>
                        )}
                    </div>

                    {/* Mobile Verification Block */}
                    <div className={`p-4 border rounded-xl transition-all ${verificationStatus.mobile ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}>
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                                <Smartphone size={16} className="text-[#2F3293]"/> Mobile Verification
                            </div>
                            {verificationStatus.mobile && <CheckCircle size={18} className="text-green-600"/>}
                        </div>
                        {!verificationStatus.mobile && (
                            <div className="flex gap-2">
                                <input type="text" placeholder="Mobile OTP" maxLength={4} className="flex-1 p-2 border rounded-lg text-center font-bold tracking-widest outline-none focus:border-[#2F3293]" value={otpData.mobileOtp} onChange={(e)=>setOtpData({...otpData, mobileOtp: e.target.value})} />
                                <button onClick={handleVerifyMobile} className="bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-slate-800">Verify</button>
                            </div>
                        )}
                        {!verificationStatus.mobile && (
                            <button onClick={() => handleResend('mobile')} className="text-[10px] text-orange-500 font-bold mt-2 hover:underline">Resend Mobile OTP</button>
                        )}
                    </div>
                </div>

                <button 
                    onClick={handleFinalizeRegistration} 
                    disabled={!verificationStatus.email && !verificationStatus.mobile}
                    className="w-full mt-8 bg-[#ff6a00] hover:bg-[#e65100] text-white py-3.5 rounded-lg font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                    Continue to Dashboard <ArrowRight size={18}/>
                </button>
                <p className="text-[10px] text-center text-gray-400 mt-3">*Verify at least one method to continue</p>
             </div>
          )}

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

          {view === 'forgot_otp' && (
             <div className="animate-in slide-in-from-right-8 duration-300 text-center">
                <div className="bg-orange-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-[#ff6a00]"><KeyRound size={32}/></div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Enter Reset Code</h3>
                <p className="text-gray-500 text-sm mb-6">Sent to <span className="font-bold text-slate-800">{formData.email}</span></p>
                <form onSubmit={handleVerifyForgot} className="space-y-6 max-w-xs mx-auto">
                    <input name="otp" type="text" maxLength="4" placeholder="0000" required value={formData.otp} onChange={handleChange} className="w-full text-center text-3xl tracking-[12px] font-bold p-4 border-2 border-gray-200 rounded-2xl focus:border-[#ff6a00] text-[#2F3293]" autoFocus />
                    <button disabled={loading} className="w-full bg-[#2F3293] text-white font-bold py-3.5 rounded-lg">{loading ? "Verifying..." : "Verify OTP"}</button>
                </form>
                <div className="mt-6 text-center"><button onClick={() => handleResend('email')} disabled={timer > 0} className={`text-sm font-bold ${timer > 0 ? 'text-gray-400' : 'text-[#ff6a00] hover:underline'}`}>{timer > 0 ? `Resend in ${timer}s` : "Resend OTP"}</button></div>
                <button onClick={() => setView('forgot_email')} className="mt-6 text-xs text-gray-400 hover:text-gray-600 flex items-center justify-center gap-1"><ArrowLeft size={14}/> Change Email</button>
             </div>
          )}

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