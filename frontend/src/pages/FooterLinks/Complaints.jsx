import React, { useState } from 'react';
import { 
  AlertTriangle, User, Building, Phone, Mail, MapPin, MessageSquare, ShieldCheck, 
  ArrowRight, CheckCircle2, Send, Clock, ShieldAlert, Loader2, Info
} from 'lucide-react';
import { ComplaintService } from '../../service/api'; 
import { toast } from 'react-hot-toast';

const PRIMARY_COLOR = "#2F3293";

const Complaint = () => {
  const [formData, setFormData] = useState({
    name: '', companyName: '', mobile: '', email: '', place: '', message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await ComplaintService.create(formData);
      if (res.data.success) {
        toast.success('Your complaint has been registered.');
        setFormData({ name: '', companyName: '', mobile: '', email: '', place: '', message: '' });
      }
    } catch (error) {
      toast.error('Failed to register complaint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FBFF] font-sans pb-20 text-slate-900">
      
      {/* --- HERO SECTION --- */}
      <div className="bg-[#0A0C2E] pt-20 pb-28 text-center relative overflow-hidden border-b border-white/5 px-6">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: `radial-gradient(${PRIMARY_COLOR} 1.5px, transparent 1.5px)`, backgroundSize: '40px 40px' }}></div>
        <div className="max-w-4xl mx-auto relative z-10">
            <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-300 px-5 py-2 rounded-full text-[11px] font-black mb-8 uppercase tracking-[0.2em] border border-blue-500/20">
                <ShieldCheck size={16} /> Commitment to Transparent Trade
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tighter leading-tight">
                Your Integrity is <br/><span className="text-blue-400 font-black italic">Our Priority.</span>
            </h1>
            <p className="text-slate-400 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed font-medium">
                At IndiaBizzness, we safeguard your business relationships. Whether it’s logistics, quality, or security — our Dispute Resolution Team is here to fix it.
            </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-16 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* --- LEFT SIDE: INFO & POLICY --- */}
          <div className="lg:col-span-5 space-y-10 order-2 lg:order-1">
            
            {/* Resolution Process */}
            <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-blue-900/5 border border-slate-100">
               <h3 className="text-2xl font-black text-slate-900 mb-10 flex items-center gap-3">
                 <div className="p-2 bg-blue-50 rounded-xl text-[#2F3293]"><Clock size={24}/></div>
                 Resolution Process
               </h3>
               
               <div className="space-y-10 relative ml-4">
                 <div className="absolute left-[15px] top-0 bottom-0 w-[2px] bg-slate-100"></div>
                 
                 <div className="flex gap-6 relative">
                    <div className="w-8 h-8 rounded-full bg-[#2F3293] text-white flex items-center justify-center shrink-0 font-black text-xs z-10 ring-4 ring-white shadow-lg">1</div>
                    <div>
                       <h4 className="font-black text-slate-800 text-lg uppercase tracking-tight">Submit Formal Report</h4>
                       <p className="text-sm text-slate-500 mt-2 leading-relaxed">Provide details including communication logs and supporting documents like invoices or photos.</p>
                    </div>
                 </div>

                 <div className="flex gap-6 relative">
                    <div className="w-8 h-8 rounded-full bg-[#2F3293] text-white flex items-center justify-center shrink-0 font-black text-xs z-10 ring-4 ring-white shadow-lg">2</div>
                    <div>
                       <h4 className="font-black text-slate-800 text-lg uppercase tracking-tight">Review & Mediation</h4>
                       <p className="text-sm text-slate-500 mt-2 leading-relaxed">A Case Manager will acknowledge your file within 24–48 business hours to seek a fair solution.</p>
                    </div>
                 </div>
               </div>
            </div>

            {/* Why We Take It Seriously Cards */}
            <div className="space-y-4">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.3em] ml-2">IndiaBizzness Policy</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
                   <PolicyItem icon={Clock} title="Timeline" desc="Acknowledge all complaints within 1 business day." color="blue" />
                   <PolicyItem icon={Info} title="Transparency" desc="Unique tracking ID to monitor case status." color="indigo" />
                   <PolicyItem icon={ShieldAlert} title="Action" desc="Zero Tolerance policy for fraud and scams." color="rose" />
                </div>
            </div>

            {/* Confidentiality Alert */}
            <div className="bg-[#0A0C2E] rounded-3xl p-8 text-white flex items-start gap-5 shadow-2xl border-b-4 border-blue-500">
               <div className="p-3 bg-white/10 rounded-2xl"><ShieldCheck className="text-blue-400" size={24} /></div>
               <p className="text-xs md:text-sm leading-relaxed font-bold opacity-80 italic">
                 "If desired by you, we maintain strict confidentiality. Your name will not be disclosed to the other party during initial mediation."
               </p>
            </div>
          </div>

          {/* --- RIGHT SIDE: COMPLAINT FORM --- */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="bg-white rounded-[2rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.05)] p-4 md:p-10 border-4 border-white ring-1 ring-slate-100 flex flex-col h-auto sticky top-10">
               <div className="relative z-10">
                  <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter uppercase mb-2 leading-none">Register Dispute</h3>
                  <p className="text-slate-400 text-base font-bold mb-8">Submit your details to start the resolution process.</p>

                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <FormGroup label="Full Name" icon={User} name="name" value={formData.name} onChange={handleChange} placeholder="Rahul Sharma" required />
                       <FormGroup label="Company Name" icon={Building} name="companyName" value={formData.companyName} onChange={handleChange} placeholder="Business Name" required />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <FormGroup label="Mobile" icon={Phone} name="mobile" value={formData.mobile} onChange={handleChange} placeholder="+91 0000000000" type="tel" required />
                       <FormGroup label="Email" icon={Mail} name="email" value={formData.email} onChange={handleChange} placeholder="mail@example.com" type="email" />
                    </div>

                    <FormGroup label="Location (City/State)" icon={MapPin} name="place" value={formData.place} onChange={handleChange} placeholder="e.g. Mumbai, MH" />

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Case Details</label>
                       <div className="relative group">
                          <MessageSquare className="absolute left-5 top-5 text-slate-300 group-focus-within:text-[#2F3293] transition-colors" size={20} />
                          <textarea name="message" required rows="4" value={formData.message} onChange={handleChange} className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-[1.5rem] outline-none transition-all font-bold text-slate-800 text-sm resize-none shadow-inner" placeholder="Logistics delay, product quality issue, or security concern..."></textarea>
                       </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={loading} 
                      style={{ backgroundColor: PRIMARY_COLOR }} 
                      className="w-full text-white font-black py-6 rounded-[1.5rem] shadow-2xl shadow-blue-900/30 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs border-b-4 border-black/20"
                    >
                      {loading ? <Loader2 className="animate-spin" size={20} /> : <><Send size={18} /> Register Formal Dispute</>}
                    </button>
                  </form>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// --- HELPER COMPONENTS ---

const PolicyItem = ({ icon: Icon, title, desc, color }) => {
    const colors = {
        blue: "bg-blue-50 text-blue-700 border-blue-100",
        rose: "bg-rose-50 text-rose-700 border-rose-100",
        indigo: "bg-indigo-50 text-indigo-700 border-indigo-100"
    };
    return (
        <div className={`flex items-center gap-6 p-6 rounded-3xl border-2 transition-all hover:scale-105 shadow-sm bg-white`}>
            <div className={`p-4 rounded-2xl ${colors[color]} shrink-0`}><Icon size={24} /></div>
            <div>
                <h4 className="font-black text-slate-900 uppercase text-xs tracking-widest">{title}</h4>
                <p className="text-sm text-slate-500 font-medium leading-tight mt-1">{desc}</p>
            </div>
        </div>
    );
};

const FormGroup = ({ label, icon: Icon, type = "text", ...props }) => (
    <div className="space-y-2">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
        <div className="relative group">
            <Icon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#2F3293] transition-colors" size={20} />
            <input type={type} {...props} className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-[1.5rem] outline-none transition-all font-bold text-slate-800 text-sm shadow-inner" />
        </div>
    </div>
);

export default Complaint;