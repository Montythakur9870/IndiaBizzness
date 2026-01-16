import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  User,
  Globe,
  Menu,
  MapPin,
  Navigation,
  Loader2,
  MessageSquare, 
  Settings
} from "lucide-react";
import Logo from "../assets/indiabizzness.png"; 

import AuthModal from "../components/AuthModal"; 

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation(); 
  
  const locationWrapperRef = useRef(null);
  const msgWrapperRef = useRef(null);
  
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const isHomePage = location.pathname === "/";
  const stickyMode = !isHomePage || isScrolled;

  // --- LOCATION STATE ---
  const [suggestions, setSuggestions] = useState([]); 
  const [locationQuery, setLocationQuery] = useState(""); 
  const [headerLocation, setHeaderLocation] = useState("India"); 
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);

  // --- MESSAGE POPUP STATE ---
  const [isMsgOpen, setIsMsgOpen] = useState(false);

  // --- HANDLE SCROLL ---
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) setIsScrolled(true);
      else setIsScrolled(false);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // --- AUTO DETECT LOCATION ---
  const detectCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationQuery("Not supported");
      return;
    }
    setLoadingLocation(true);
    setLocationQuery("Locating...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          if (data.address) {
            const city = data.address.city || data.address.state_district || data.address.town || data.address.state || "India";
            const cleanCity = city.replace(" District", ""); 
            setLocationQuery(cleanCity);
            setHeaderLocation(cleanCity); 
          } else {
            setLocationQuery("India");
          }
        } catch (error) {
          console.error("Error detecting location:", error);
          setLocationQuery("India");
        } finally {
          setLoadingLocation(false);
        }
      },
      () => {
        setLocationQuery("India");
        setLoadingLocation(false);
      }
    );
  };

  useEffect(() => { detectCurrentLocation(); }, []);

  // --- MANUAL SEARCH ---
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (!locationQuery || locationQuery.length < 3) {
        setSuggestions([]);
        return;
      }
      if(locationQuery === "Locating...") return;

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${locationQuery}&countrycodes=in&limit=5&addressdetails=1`
        );
        const data = await response.json();
        if (data) setSuggestions(data); 
      } catch (error) {
        console.error("Error fetching suggestions:", error);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [locationQuery]);

  const handleLocationInput = (e) => {
    setLocationQuery(e.target.value);
    setIsLocationOpen(true);
  };

  const selectLocation = (place) => {
    const mainName = place.address.city || place.address.town || place.address.state_district || place.display_name.split(',')[0];
    setLocationQuery(mainName);
    setHeaderLocation(mainName); 
    setIsLocationOpen(false);
  };

  // --- CLICK OUTSIDE HANDLER ---
  useEffect(() => {
    function handleClickOutside(event) {
      if (locationWrapperRef.current && !locationWrapperRef.current.contains(event.target)) {
        setIsLocationOpen(false);
      }
      if (msgWrapperRef.current && !msgWrapperRef.current.contains(event.target)) {
        setIsMsgOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [locationWrapperRef, msgWrapperRef]);

  return (
    <>
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        initialView="login"
      />

      <div className={`relative w-full font-sans bg-transparent ${!isHomePage ? "mb-[72px]" : ""}`}>
        
        {/* Navbar (Z-Index 50) */}
        <div className="fixed top-0 left-0 right-0 z-50 bg-white h-[72px] shadow-sm border-b border-gray-100 transition-all duration-300">
          <div className="max-w-[1400px] mx-auto px-4 h-full flex items-center justify-between">
            <Link to="/" className="flex items-center pr-4 cursor-pointer">
              <img src={Logo} alt="IndiaBizzness Logo" className="h-8 md:h-10 w-auto object-contain" />
            </Link>

            <div className="hidden xl:flex items-center gap-6 text-[13px] text-gray-700 font-medium">
              
              {/* Deliver To */}
              <div className="flex items-center gap-2 hover:text-[#2F3293] cursor-pointer transition">
                <span className="text-gray-500">Deliver to:</span>
                <span className="flex items-center gap-1 text-gray-800 font-bold">
                  <span className="bg-blue-50 text-[#2F3293] text-[10px] px-1.5 py-0.5 rounded border border-blue-200">IN</span> 
                  {headerLocation}
                </span>
              </div>
              <div className="w-[1px] h-4 bg-gray-300"></div>

              {/* Language */}
              <div className="flex items-center gap-1 hover:text-[#2F3293] cursor-pointer transition">
                <Globe size={16} /> <span>English-INR</span>
              </div>

              {/* Messages Section */}
              <div ref={msgWrapperRef} className="relative">
                <button 
                    onClick={() => setIsMsgOpen(!isMsgOpen)} 
                    className="flex items-center gap-1 hover:text-[#2F3293] cursor-pointer transition relative focus:outline-none"
                >
                    <MessageSquare size={18} />
                    <span>Messages</span>
                    <span className="absolute -top-2 -right-2 bg-[#ff6a00] text-white text-[9px] font-bold h-4 w-4 flex items-center justify-center rounded-full border border-white shadow-sm">
                        2
                    </span>
                </button>

                {/* Message Popup - Z-Index 100 ensures it is top within Navbar */}
                {isMsgOpen && (
                    <div className="absolute top-full right-0 mt-4 w-[320px] bg-white shadow-2xl rounded-xl border border-gray-100 z-[100] overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                        <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                            <h4 className="font-bold text-gray-800 text-sm">Messages</h4>
                            <Settings size={14} className="text-gray-400 cursor-pointer hover:text-[#2F3293]"/>
                        </div>
                        <div className="p-6 flex flex-col items-center text-center">
                            <div className="bg-blue-50 p-3 rounded-full mb-3 shadow-inner">
                                <MessageSquare size={24} className="text-[#2F3293]" />
                            </div>
                            <h5 className="text-gray-900 font-bold text-sm mb-1">Connect with Suppliers</h5>
                            <p className="text-xs text-gray-500 mb-4 px-4 leading-relaxed">
                                Login to view your conversations and negotiate deals directly.
                            </p>
                            <button 
                                onClick={() => { setIsMsgOpen(false); setIsAuthOpen(true); }}
                                className="w-full bg-[#2F3293] text-white font-bold py-2.5 rounded-lg text-xs hover:bg-[#242775] transition shadow-md shadow-blue-900/10 mb-2"
                            >
                                Login to Chat
                            </button>
                            <button className="text-[#2F3293] text-xs font-bold hover:underline">
                                Go to Messenger
                            </button>
                        </div>
                    </div>
                )}
              </div>

              {/* Cart */}
              <div className="flex items-center gap-1 hover:text-[#2F3293] cursor-pointer transition">
                <ShoppingCart size={18} /> <span>Cart</span>
              </div>
              
              {/* Sign In */}
              <button onClick={() => setIsAuthOpen(true)} className="flex items-center gap-1 hover:text-[#2F3293] cursor-pointer transition focus:outline-none">
                <User size={18} /> <span>Sign in</span>
              </button>
            </div>
            
            <div className="xl:hidden text-gray-600 cursor-pointer hover:bg-gray-100 p-2 rounded-full">
              <Menu size={24} />
            </div>
          </div>
        </div>

        {/* Search Bar - FIXED Z-INDEX LOGIC */}
        <div
          // ✅ FIX IS HERE: z-[60] when sticky, z-[40] when normal.
          // This allows the Navbar (z-50) and its popup to be ABOVE the search bar when scrolling is 0.
          className={`fixed transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${stickyMode ? "z-[60]" : "z-[40]"}`}
          style={{
            top: stickyMode ? "12px" : "150px", 
            left: stickyMode ? "260px" : "50%",
            transform: stickyMode ? "translate(0, 0)" : "translate(-50%, 0)",
            width: stickyMode ? "500px" : "90%",
            maxWidth: stickyMode ? "500px" : "850px",
          }}
        >
          <div className={`flex items-center bg-white overflow-visible transition-all duration-500 relative ${stickyMode ? "h-[48px] rounded-full border border-gray-300 shadow-md hidden xl:flex" : "h-[55px] md:h-[64px] rounded-[32px] border-[2px] border-[#2F3293] shadow-2xl shadow-blue-100 w-full mx-auto"}`}>
            
            <div ref={locationWrapperRef} className={`hidden md:flex items-center px-5 border-r border-gray-200 h-full relative ${stickyMode ? "w-[30%]" : "w-[25%]"}`}>
              {loadingLocation ? (
                <Loader2 className="animate-spin text-[#2F3293] mr-2 shrink-0" size={stickyMode ? 18 : 20}/>
              ) : (
                <MapPin className="text-gray-400 mr-2 shrink-0" size={stickyMode ? 18 : 20}/>
              )}

              <input 
                type="text" 
                value={locationQuery} 
                onChange={handleLocationInput} 
                onFocus={() => setIsLocationOpen(true)} 
                placeholder="City..." 
                className="w-full outline-none text-gray-700 text-sm font-semibold truncate bg-transparent"
              />
              
              {isLocationOpen && (
                <div className="absolute top-full left-0 w-[300px] bg-white shadow-xl rounded-lg mt-2 border border-gray-100 max-h-[300px] overflow-y-auto z-[70] no-scrollbar">
                  <div onClick={() => { detectCurrentLocation(); setIsLocationOpen(false); }} className="px-4 py-3 hover:bg-blue-50 cursor-pointer text-sm text-[#2F3293] font-bold border-b border-gray-50 flex items-center gap-2">
                    <Navigation size={14}/> Detect my current location
                  </div>
                  {suggestions.length > 0 ? (
                    suggestions.map((place, idx) => (
                      <div key={idx} onClick={() => selectLocation(place)} className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-700 border-b border-gray-50 flex flex-col">
                        <span className="font-medium text-gray-800">
                          {place.address.city || place.address.town || place.address.state_district || place.display_name.split(',')[0]}
                        </span>
                        <span className="text-[10px] text-gray-400 truncate">{place.display_name}</span>
                      </div>
                    ))
                  ) : (
                    locationQuery.length > 2 && <div className="p-4 text-xs text-gray-400 text-center">No matching location found</div>
                  )}
                </div>
              )}
            </div>

            <input type="text" placeholder="Search for Products, Services..." className="flex-1 px-4 md:px-6 text-gray-700 placeholder-gray-400 outline-none h-full bg-transparent text-sm md:text-[15px] rounded-r-full"/>
            
            <div className="pr-1.5">
              <button className={`flex items-center justify-center text-white font-bold transition-all duration-300 ${stickyMode ? "bg-[#2F3293] w-[40px] h-[40px] rounded-full hover:bg-[#484fd6]" : "bg-gradient-to-r from-[#2F3293] to-[#484fd6] w-[40px] h-[40px] md:w-[130px] md:h-[52px] rounded-full md:rounded-[28px] hover:shadow-lg"}`}>
                <Search size={stickyMode ? 20 : 22} className={stickyMode ? "" : "md:mr-2"}/><span className={`hidden ${stickyMode ? "" : "md:inline"}`}>Search</span>
              </button>
            </div>
          </div>
        </div>

        {/* Spacer */}
        {isHomePage && <div className="bg-transparent pt-[72px] pb-0"><div className={`flex flex-col items-center transition-opacity duration-300 ${isScrolled ? "opacity-0" : "opacity-100"}`}><div className="h-[180px] w-full bg-transparent"></div></div></div>}

        {/* Right Buttons */}
        <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-0 shadow-lg hidden 2xl:flex">
          <div className="bg-[#ff6a00] text-white p-2 rounded-l-md w-[40px] h-[120px] flex items-center justify-center cursor-pointer hover:bg-[#e65100] border-b border-white/20 transition-all hover:w-[45px]"><span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }} className="font-bold tracking-wide text-sm">Advertise</span></div>
          <div className="bg-[#0076d7] text-white p-2 rounded-l-md w-[40px] h-[120px] flex items-center justify-center cursor-pointer hover:bg-[#005bb5] transition-all hover:w-[45px]"><span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }} className="font-bold tracking-wide text-sm">Free Listing</span></div>
        </div>
      </div>
    </>
  );
};

export default Header;