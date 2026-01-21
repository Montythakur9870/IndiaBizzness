import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom'; 
import { 
  Facebook, Linkedin, Instagram, Youtube, Twitter, Rss, // Added Twitter & Rss
  Mail, Phone, MapPin, ArrowRight, FileText, Send
} from 'lucide-react';

const Footer = () => {
  const navigate = useNavigate();
  
  // --- STATE FOR SCROLL ANIMATION ---
  const [showIconOnly, setShowIconOnly] = useState(false); 
  const [lastScrollY, setLastScrollY] = useState(0);

  // --- SOCIAL MEDIA LINKS CONFIGURATION ---
  const socialLinks = [
    { 
      icon: Facebook, 
      url: "https://www.facebook.com/indiabizzness", 
      colorClass: "hover:bg-[#1877F2]" // Facebook Blue
    },
    { 
      icon: Twitter, 
      url: "https://x.com/india_bizzness", 
      colorClass: "hover:bg-[#000000]" // X (Twitter) Black
    },
    { 
      icon: Instagram, 
      url: "https://www.instagram.com/indiabizzness", 
      colorClass: "hover:bg-[#E4405F]" // Instagram Pink
    },
    { 
      icon: Linkedin, 
      url: "https://www.linkedin.com/company/indiabizzness", 
      colorClass: "hover:bg-[#0A66C2]" // LinkedIn Blue
    },
    { 
      icon: Youtube, 
      url: "https://www.youtube.com/@indiabizzness", 
      colorClass: "hover:bg-[#FF0000]" // YouTube Red
    },
    { 
      icon: Rss, 
      url: "https://india-bizzness.blogspot.com/", 
      colorClass: "hover:bg-[#FF5722]" // Blogspot Orange
    }
  ];

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Threshold to prevent jitter on small movements
      if (Math.abs(currentScrollY - lastScrollY) < 10) return;

      if (currentScrollY > lastScrollY) {
        // SCROLLING DOWN -> Show Text (Expand)
        setShowIconOnly(false);
      } else {
        // SCROLLING UP -> Show Icon (Shrink)
        setShowIconOnly(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);


  // Helper to convert text to URL slug
  const getPath = (text) => {
    if (text === 'Home') return '/';
    return `/${text.toLowerCase().replace(' & ', '-and-').replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-')}`;
  };

  return (
    <footer className="bg-black text-slate-300 pt-16 pb-8 border-t-4 border-t-[#2F3293] mt-auto relative">

      {/* =========================================================
          PREMIUM FLOATING BUTTON (DESIGN UPGRADED)
      ========================================================= */}
      <div className="fixed bottom-8 right-6 z-[50] flex flex-col items-end gap-3 group">
        
        {/* Floating Tooltip Label (Visible on Hover) */}
        <div className={`
            absolute bottom-full mb-3 right-0 
            bg-slate-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg 
            shadow-xl border border-slate-700
            transition-all duration-300 transform translate-y-2 opacity-0 group-hover:opacity-100 group-hover:translate-y-0
            pointer-events-none whitespace-nowrap z-40
        `}>
           Get Quotes for Free ✨
           {/* Tiny arrow pointing down */}
           <div className="absolute top-full right-4 -mt-1 w-2 h-2 bg-slate-900 border-r border-b border-slate-700 rotate-45"></div>
        </div>

        <button 
          onClick={() => navigate('/post-your-requirement')}
          className={`
            relative h-[60px] 
            /* --- PREMIUM GRADIENT BACKGROUND --- */
            bg-gradient-to-r from-[#2F3293] via-[#4f46e5] to-[#2F3293] bg-[length:200%_auto]
            hover:bg-right transition-all duration-500
            
            /* --- BORDER & SHADOW --- */
            border-2 border-white/20 hover:border-white/40
            shadow-[0_8px_30px_rgba(47,50,147,0.5)] hover:shadow-[0_10px_40px_rgba(79,70,229,0.6)]
            
            text-white rounded-full flex items-center justify-center overflow-hidden 
            active:scale-95 ease-[cubic-bezier(0.34,1.56,0.64,1)]
            ${showIconOnly ? 'w-[60px]' : 'w-[210px]'}
          `}
        >
          {/* --- GLOSS EFFECT OVERLAY --- */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-white/10 pointer-events-none"></div>

          {/* --- ICON STATE (Visible when Scrolling UP) --- */}
          <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${showIconOnly ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 -rotate-90'}`}>
             <FileText size={26} className="drop-shadow-md" />
          </div>

          {/* --- TEXT STATE (Visible when Scrolling DOWN) --- */}
          <div className={`flex items-center gap-3 px-6 transition-all duration-500 ${showIconOnly ? 'opacity-0 translate-y-10' : 'opacity-100 translate-y-0'}`}>
             <div className="bg-white/20 p-1.5 rounded-full backdrop-blur-sm shadow-inner">
                <FileText size={20} className="text-white" />
             </div>
             <div className="flex flex-col items-start leading-none">
                <span className="text-[10px] font-medium text-blue-100 uppercase tracking-wider mb-0.5">Need Product?</span>
                <span className="font-bold text-sm tracking-wide text-white drop-shadow-sm whitespace-nowrap">POST REQUIREMENT</span>
             </div>
          </div>

        </button>
      </div>
      {/* ========================================================= */}


      {/* --- Footer Main Content --- */}
      <div className="container mx-auto px-4 max-w-[1400px]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Column 1: Contact Info */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6 uppercase tracking-wider border-b-2 border-[#ff6a00] inline-block pb-1">Contact Info</h4>
            <div className="space-y-4 text-sm mb-6">
               <div className="flex items-start gap-3">
                  <div className="min-w-[24px] mt-1 text-[#ff6a00]">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <span className="font-bold text-white block mb-1">Regd. & Admn. Office:</span>
                    <span className="text-slate-400 leading-relaxed">
                      Vardhman International,<br/>
                      D-252, Sushant Lok-II,<br/>
                      Gurugram: 122011 (Haryana)<br/>
                      India
                    </span>
                  </div>
               </div>

               <div className="flex items-center gap-3">
                  <div className="min-w-[24px] text-[#ff6a00]">
                    <Mail size={18} />
                  </div>
                  <div className="flex flex-col">
                    <a href="mailto:info@Indiabizzness.in" className="text-slate-400 hover:text-white transition-colors">info@Indiabizzness.in</a>
                    <a href="mailto:Indiabizzness9@gmail.com" className="text-slate-400 hover:text-white transition-colors">Indiabizzness9@gmail.com</a>
                  </div>
               </div>

               <div className="flex items-center gap-3">
                  <div className="min-w-[24px] text-[#ff6a00]">
                    <Phone size={18} />
                  </div>
                  <span className="text-slate-400 hover:text-white cursor-pointer">+91 - 8750-052-475</span>
               </div>
            </div>
            
            {/* Social Icons with URLs */}
            <div className="flex gap-3 flex-wrap">
              {socialLinks.map((item, i) => (
                <a 
                  key={i} 
                  href={item.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-500/20 ${item.colorClass}`}
                >
                  <item.icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6 uppercase tracking-wider border-b-2 border-[#ff6a00] inline-block pb-1">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {['Home', 'About Us', 'Blog', 'Contact Us', 'Help', 'FAQ'].map((item) => (
                <li key={item}>
                  <Link 
                    to={getPath(item)} 
                    className="text-slate-400 hover:text-white hover:translate-x-1 transition-all flex items-center gap-2 group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white"><ArrowRight size={12} /></span>
                    » {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Useful Links */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6 uppercase tracking-wider border-b-2 border-[#ff6a00] inline-block pb-1">Useful Links</h4>
            <ul className="space-y-3 text-sm">
              {['Feed Back', 'Complaints', 'Customers Reviews', 'Sell On Brainy Toys'].map((item) => (
                <li key={item}>
                   <Link 
                     to={getPath(item)} 
                     className="text-slate-400 hover:text-white hover:translate-x-1 transition-all flex items-center gap-2 group"
                   >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white"><ArrowRight size={12} /></span>
                    » {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Our Policies */}
          <div>
             <h4 className="text-white font-bold text-lg mb-6 uppercase tracking-wider border-b-2 border-[#ff6a00] inline-block pb-1">Our Policies</h4>
             <ul className="space-y-3 text-sm">
             {['Terms & Conditions', 'Return & Refund Policy', 'Shipping & Delivery', 'Privacy Policy'].map((item) => (
               <li key={item}>
                   <Link 
                     to={getPath(item)} 
                     className="text-slate-400 hover:text-white hover:translate-x-1 transition-all flex items-center gap-2 group"
                   >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white"><ArrowRight size={12} /></span>
                    » {item}
                  </Link>
               </li>
             ))}
           </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-400">
          <p>&copy; 2026 IndiaBizzness.com | All Rights Reserved</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms-of-use" className="hover:text-white transition-colors">Terms of Use</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;