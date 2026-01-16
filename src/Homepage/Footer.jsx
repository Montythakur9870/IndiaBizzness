import React from 'react';
import { useNavigate } from 'react-router-dom'; 
import { 
  Facebook, Twitter, Linkedin, Instagram, 
  Mail, Phone, MapPin, ArrowRight, FileText, Send 
} from 'lucide-react';

const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer className="bg-black text-slate-300 pt-16 pb-8 border-t-4 border-t-[#2F3293] mt-auto relative">

      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-[1000] flex flex-col gap-4">
        
        {/* Main Post Requirement Button */}
        <div 
          onClick={() => navigate('/post-your-requirement')}
          className="group cursor-pointer relative"
          title="Post Your Buy Requirement"
        >
          {/* Main Button Container */}
          <div className="bg-primary text-white w-[42px] md:w-[48px] py-5 rounded-l-2xl shadow-[0_4px_20px_#2F3293] flex flex-col items-center justify-center transition-all duration-300 group-hover:w-[55px] group-hover:shadow-[0_4px_25px_#484fd6] border-l border-t border-white/20">
             
             {/* Icon Circle with Glass Effect */}
             <div className="mb-3 bg-black/10 p-2 rounded-full backdrop-blur-sm group-hover:scale-110 group-hover:bg-white/20 transition-all duration-300">
                <FileText size={18} className="text-white drop-shadow-md" />
             </div>
             
             {/* Vertical Text */}
             <span 
               style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }} 
               className="font-extrabold tracking-widest text-[10px] md:text-[12px] uppercase whitespace-nowrap text-white drop-shadow-sm"
             >
               Post Requirement
             </span>
             
             {/* Bottom Arrow Indicator */}
             <div className="mt-3 opacity-50 group-hover:opacity-100 transition-opacity">
                <div className="w-1 h-1 bg-white rounded-full mb-1"></div>
                <div className="w-1 h-1 bg-white rounded-full"></div>
             </div>
          </div>

          {/* Tooltip on Hover (Optional: Shows text "Post" on side) */}
          <div className="absolute right-full top-1/2 -translate-y-1/2 mr-3 bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-xl">
            Get Quotes Free
            <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
          </div>
        </div>

      </div>
      {/* ========================================================= */}


      {/* --- Footer Main Content --- */}
      <div className="container mx-auto px-4 max-w-[1400px]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Column 1: Quick Links */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6 uppercase tracking-wider border-b-2 border-[#ff6a00] inline-block pb-1">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {['Home', 'About Us', 'Blog', 'Contact Us', 'Help'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-slate-400 hover:text-white hover:translate-x-1 transition-all flex items-center gap-2 group">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white"><ArrowRight size={12} /></span>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Suppliers Tool Kit */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6 uppercase tracking-wider border-b-2 border-[#ff6a00] inline-block pb-1">Suppliers Tool Kit</h4>
            <ul className="space-y-3 text-sm">
              {['Seller Support', 'Buyer Support', 'Our Products', 'Our Services', 'Refund Policy', 'Post Requirement Free'].map((item) => (
                <li key={item}>
                   <a href="#" className="text-slate-400 hover:text-white hover:translate-x-1 transition-all flex items-center gap-2 group">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white"><ArrowRight size={12} /></span>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Buyer Products */}
          <div>
              <h4 className="text-white font-bold text-lg mb-6 uppercase tracking-wider border-b-2 border-[#ff6a00] inline-block pb-1">Buyer Products</h4>
              <ul className="space-y-3 text-sm">
              {['Industrial Plant Machinery', 'Electronics & Electricals', 'Building & Construction', 'Chemicals & Plastics', 'Consumer Goods'].map((item) => (
                <li key={item}>
                   <a href="#" className="text-slate-400 hover:text-white hover:translate-x-1 transition-all flex items-center gap-2 group">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white"><ArrowRight size={12} /></span>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Social */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6 uppercase tracking-wider border-b-2 border-[#ff6a00] inline-block pb-1">Contact Us</h4>
            <div className="space-y-5 text-sm mb-8">
               <div className="flex items-start gap-4">
                  <div className="min-w-[32px] h-[32px] bg-slate-800 rounded-full flex items-center justify-center text-[#ff6a00]">
                    <MapPin size={16} />
                  </div>
                  <span className="text-slate-400">B-Block, Sector 63, Noida,<br/>Uttar Pradesh, India</span>
               </div>
               <div className="flex items-center gap-4">
                  <div className="min-w-[32px] h-[32px] bg-slate-800 rounded-full flex items-center justify-center text-[#ff6a00]">
                    <Phone size={16} />
                  </div>
                  <span className="text-slate-400 hover:text-white cursor-pointer">+91-9876543210</span>
               </div>
               <div className="flex items-center gap-4">
                  <div className="min-w-[32px] h-[32px] bg-slate-800 rounded-full flex items-center justify-center text-[#ff6a00]">
                    <Mail size={16} />
                  </div>
                  <span className="text-slate-400 hover:text-white cursor-pointer">support@indiabizzness.com</span>
               </div>
            </div>
            
            <div className="flex gap-3">
              {[Facebook, Twitter, Linkedin, Instagram].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-[#ff6a00] hover:text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-500/20">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-400">
          <p>&copy; 2026 IndiaBizzness. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-white transition-colors">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;