import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  User,
  Globe,
  MapPin,
  Navigation,
  Loader2,
  MessageSquare,
  Settings,
  X,
  LayoutDashboard,
  Check,
  Crown
} from "lucide-react";

// --- AUTH & API IMPORTS (NEW) ---
import { useAuth } from "../../context/AuthContext"; // User data access
import { SERVER_URL } from "../../service/api"; // To form full image URL

// --- IMAGES ---
import Logo from "../../assets/indiabizzness.png";

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // --- AUTH STATE (NEW) ---
  const { user } = useAuth(); // Get current logged-in user

  // --- REFS & STATE ---
  const locationWrapperRef = useRef(null);
  const msgWrapperRef = useRef(null);

  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);

  // --- SCROLL STATE FOR MOBILE HEADER ANIMATION ---
  const [showTopBar, setShowTopBar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // --- DESKTOP SCROLL STATE ---
  const [isScrolled, setIsScrolled] = useState(false);

  // --- LOCATION & SEARCH STATE ---
  const [suggestions, setSuggestions] = useState([]);
  const [locationQuery, setLocationQuery] = useState("");
  const [headerLocation, setHeaderLocation] = useState("India");
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [isMsgOpen, setIsMsgOpen] = useState(false);

  // --- MOBILE LOCATION EDIT STATE ---
  const [isEditingMobileLocation, setIsEditingMobileLocation] = useState(false);

  const isHomePage = location.pathname === "/";
  // Trigger sticky mode if not home page OR if scrolled down
  const stickyMode = !isHomePage || isScrolled;

  // --- RESPONSIVE CHECK ---
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1280);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1280);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // --- SCROLL HANDLER (FIXED JITTER) ---
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // 1. Desktop Sticky Logic
      if (currentScrollY > 40) setIsScrolled(true);
      else setIsScrolled(false);

      // 2. Mobile Hide/Show Logic
      if (isMobile) {
        // ERROR FIX: Prevent "Bubbling" / Jitter
        // Only trigger if scroll difference is > 10px (Threshold)
        if (Math.abs(currentScrollY - lastScrollY) < 10) return;

        if (currentScrollY > lastScrollY && currentScrollY > 50) {
          // Scrolling DOWN -> Hide Top Bar
          setShowTopBar(false);
        } else {
          // Scrolling UP -> Show Top Bar
          setShowTopBar(true);
        }
        setLastScrollY(currentScrollY);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY, isMobile]);

  // --- AUTO DETECT LOCATION (UPDATED FOR SECTOR/SUBURB) ---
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
          
          if (data && data.address) {
            const addr = data.address;

            // 1. Identify the Main City/Town
            const city =
              addr.city ||
              addr.town ||
              addr.village ||
              addr.county ||
              addr.state_district ||
              addr.state ||
              "India";

            // 2. Identify the Specific Area (Sector, Suburb, Neighbourhood)
            const specificArea = 
              addr.suburb || 
              addr.neighbourhood || 
              addr.residential || 
              addr.road || 
              "";

            // 3. Construct the detailed string (e.g., "Sector 62, Noida")
            let detailedLocation = city;
            
            if (specificArea && specificArea !== city) {
               detailedLocation = `${specificArea}, ${city}`;
            }

            // Cleanup: Remove " District" text if present
            const cleanLocation = detailedLocation.replace(" District", "");

            setLocationQuery(cleanLocation);
            setHeaderLocation(cleanLocation);
            // Reset Mobile Edit Mode on success
            setIsEditingMobileLocation(false);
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

  useEffect(() => {
    detectCurrentLocation();
  }, []);

  // --- MANUAL SEARCH ---
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (!locationQuery || locationQuery.length < 3) {
        setSuggestions([]);
        return;
      }
      if (locationQuery === "Locating...") return;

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
    // Construct detailed name from selection if possible
    const addr = place.address;
    const city = addr.city || addr.town || addr.state_district || "";
    const area = addr.suburb || addr.neighbourhood || "";
    
    let displayName = place.display_name.split(",")[0]; // Default fallback

    if(city && area) {
        displayName = `${area}, ${city}`;
    } else if (city) {
        displayName = city;
    }

    setLocationQuery(displayName);
    setHeaderLocation(displayName);
    setIsLocationOpen(false);
    setIsEditingMobileLocation(false); // Close mobile edit on selection
  };

  // --- CLICK OUTSIDE HANDLER ---
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        locationWrapperRef.current &&
        !locationWrapperRef.current.contains(event.target)
      ) {
        setIsLocationOpen(false);
      }
      if (
        msgWrapperRef.current &&
        !msgWrapperRef.current.contains(event.target)
      ) {
        setIsMsgOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [locationWrapperRef, msgWrapperRef]);

  // --- HELPER: NAVIGATION ---
  const handleNavClick = (path) => {
    setIsBottomSheetOpen(false);
    navigate(path);
  };

  // --- HELPER: Mobile Location Save ---
  const handleMobileLocationSave = () => {
     if(locationQuery && locationQuery !== "Locating...") {
        setHeaderLocation(locationQuery);
        setIsEditingMobileLocation(false);
     }
  };

  // --- HELPER: Get Profile Image URL ---
  const getProfileImage = () => {
    if (user && user.user_image) {
        // Agar image URL complete hai (e.g. Google Login) toh wahi use karein, nahi to SERVER_URL lagayein
        return user.user_image.startsWith('http') ? user.user_image : `${SERVER_URL}/${user.user_image}`;
    }
    return null;
  };

  return (
    <>
      <div className="xl:hidden fixed top-0 left-0 right-0 z-[60] bg-white transition-all duration-300 shadow-sm">
        <div
          className={`flex items-center justify-between px-4 transition-all duration-300 overflow-hidden ${
            showTopBar ? "h-[60px] opacity-100" : "h-0 opacity-0"
          }`}
        >
          <Link to="/" className="flex-shrink-0">
            <img src={Logo} alt="Logo" className="h-8 object-contain" />
          </Link>
          <div className="flex items-center gap-5">
            <div
              className="relative cursor-pointer"
              onClick={() => navigate(user ? "/dashboard/inquiries" : "/login")}
            >
              <MessageSquare size={22} className="text-gray-600" />
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold h-4 w-4 flex items-center justify-center rounded-full border border-white">
                2
              </span>
            </div>
            
            {/* --- MOBILE HEADER USER ICON UPDATE --- */}
            <div
              className="cursor-pointer"
              onClick={() => setIsBottomSheetOpen(true)}
            >
              {user ? (
                  <div className="w-7 h-7 rounded-full overflow-hidden border border-[#2F3293]">
                      {getProfileImage() ? (
                          <img src={getProfileImage()} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                          <div className="w-full h-full bg-[#2F3293] flex items-center justify-center text-white text-[10px] font-bold">
                              {user.name?.charAt(0).toUpperCase()}
                          </div>
                      )}
                  </div>
              ) : (
                  <User size={24} className="text-[#2F3293]" />
              )}
            </div>

          </div>
        </div>
        <div className="px-3 pb-3 pt-1 bg-white">
          <div className="relative w-full h-[48px] rounded-full overflow-hidden flex items-center justify-center bg-gray-300">

            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_55%,#2F3293_100%)] animate-border-spin"></div>

            <div className="absolute inset-[3px] bg-white rounded-full flex items-center px-4 z-10">
              <Search size={18} className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Search for Products..."
                className="flex-1 bg-transparent outline-none text-sm text-gray-700 font-medium placeholder:text-gray-400"
              />
              <button className="bg-[#2F3293] text-white p-1.5 rounded-full ml-1">
                <Search size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="hidden xl:flex fixed top-0 left-0 right-0 z-50 bg-white h-[72px] shadow-sm border-b border-gray-100 transition-all duration-300">
        <div className="max-w-[1400px] mx-auto px-4 h-full flex items-center justify-between w-full">

          <Link to="/" className="flex items-center pr-4 cursor-pointer">
            <img
              src={Logo}
              alt="IndiaBizzness Logo"
              className="h-8 md:h-10 w-auto object-contain"
            />
          </Link>
          <div className="flex items-center gap-6 text-[13px] text-gray-700 font-medium">
            <div className="flex items-center gap-2 hover:text-[#2F3293] cursor-pointer transition">
              <span className="text-gray-500">Deliver to:</span>
              <span className="flex items-center gap-1 text-gray-800 font-bold max-w-[200px] truncate">
                <span className="bg-blue-50 text-[#2F3293] text-[10px] px-1.5 py-0.5 rounded border border-blue-200 mr-1">
                  IN
                </span>
                {headerLocation}
              </span>
            </div>
            
            <div className="w-[1px] h-4 bg-gray-300"></div>

            {/* --- NEW DESKTOP MEMBERSHIP LINK --- */}
            <Link 
                to="/membership" 
                className="flex items-center gap-1.5 hover:text-orange-500 cursor-pointer transition font-bold text-[#2F3293]"
            >
              <Crown size={18} className="text-orange-500"/>
              <span>Pricing</span>
            </Link>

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
              {isMsgOpen && (
                <div className="absolute top-full right-0 mt-4 w-[320px] bg-white shadow-2xl rounded-xl border border-gray-100 z-[100] overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                  <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <h4 className="font-bold text-gray-800 text-sm">
                      Messages
                    </h4>
                    <Settings
                      size={14}
                      className="text-gray-400 cursor-pointer hover:text-[#2F3293]"
                    />
                  </div>
                  <div className="p-6 flex flex-col items-center text-center">
                    <div className="bg-blue-50 p-3 rounded-full mb-3 shadow-inner">
                      <MessageSquare size={24} className="text-[#2F3293]" />
                    </div>
                    <h5 className="text-gray-900 font-bold text-sm mb-1">
                      Connect with Suppliers
                    </h5>
                    <p className="text-xs text-gray-500 mb-4 px-4 leading-relaxed">
                      Login to view your conversations and negotiate deals
                      directly.
                    </p>
                    <button
                      onClick={() => handleNavClick(user ? "/dashboard/inquiries" : "/login")}
                      className="w-full bg-[#2F3293] text-white font-bold py-2.5 rounded-lg text-xs hover:bg-[#242775] transition shadow-md shadow-blue-900/10 mb-2"
                    >
                      {user ? "View Messages" : "Login to Chat"}
                    </button>
                    {!user && (
                        <button className="text-[#2F3293] text-xs font-bold hover:underline">
                        Go to Messenger
                        </button>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 hover:text-[#2F3293] cursor-pointer transition">
              <ShoppingCart size={18} /> <span>Cart</span>
            </div>

            {/* --- DESKTOP USER PROFILE UPDATE --- */}
            {user ? (
                <div 
                    onClick={() => navigate("/dashboard/profile")}
                    className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1.5 pr-3 rounded-full transition border border-transparent hover:border-gray-200"
                >
                    <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-300">
                        {getProfileImage() ? (
                            <img src={getProfileImage()} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-[#2F3293] text-white flex items-center justify-center font-bold text-xs">
                                {user.name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                    <span className="text-sm font-semibold text-gray-700 max-w-[80px] truncate">{user.name.split(' ')[0]}</span>
                </div>
            ) : (
                <button
                onClick={() => navigate("/login")}
                className="flex items-center gap-1 hover:text-[#2F3293] cursor-pointer transition focus:outline-none"
                >
                <User size={18} /> <span>Sign in</span>
                </button>
            )}

          </div>
        </div>
      </div>
      <div
        className={`hidden xl:flex fixed transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${
          stickyMode ? "z-[60]" : "z-[40]"
        }`}
        style={{
          top: stickyMode ? "12px" : "150px",
          left: stickyMode ? "260px" : "50%",
          transform: stickyMode ? "translate(0, 0)" : "translate(-50%, 0)",
          width: stickyMode ? "500px" : "90%",
          maxWidth: stickyMode ? "850px" : "850px",
        }}
      >
        <div
          className={`w-full transition-all duration-500 ${
            stickyMode
              ? "h-[48px] rounded-full relative overflow-hidden flex items-center justify-center bg-gray-200"
              : "h-[64px] rounded-[32px] border-[2px] border-[#2F3293] shadow-2xl shadow-blue-100 mx-auto bg-white flex items-center overflow-visible"
          }`}
        >
          <div
            className={`absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_55%,#2F3293_100%)] animate-border-spin ${
              stickyMode ? "opacity-100" : "opacity-0"
            }`}
          ></div>
          <div
            className={`flex items-center w-full transition-all duration-300 z-10 ${
              stickyMode
                ? "absolute inset-[2.5px] bg-white rounded-full"
                : "h-full bg-transparent rounded-[32px] static"
            }`}
          >
            <div
              ref={locationWrapperRef}
              className={`flex items-center px-5 border-r border-gray-200 h-full relative ${
                stickyMode ? "w-[35%]" : "w-[30%]"
              }`}
            >
              {loadingLocation ? (
                <Loader2
                  className="animate-spin text-[#2F3293] mr-2 shrink-0"
                  size={20}
                />
              ) : (
                <MapPin className="text-gray-400 mr-2 shrink-0" size={20} />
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
                  <div
                    onClick={() => {
                      detectCurrentLocation();
                      setIsLocationOpen(false);
                    }}
                    className="px-4 py-3 hover:bg-blue-50 cursor-pointer text-sm text-[#2F3293] font-bold border-b border-gray-50 flex items-center gap-2"
                  >
                    <Navigation size={14} /> Detect my current location
                  </div>
                  {suggestions.length > 0 &&
                    suggestions.map((place, idx) => (
                      <div
                        key={idx}
                        onClick={() => selectLocation(place)}
                        className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-700 border-b border-gray-50 flex flex-col"
                      >
                        <span className="font-medium text-gray-800">
                          {place.address.city ||
                            place.display_name.split(",")[0]}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
            <input
              type="text"
              placeholder="Search..."
              className="flex-1 px-4 text-gray-700 placeholder-gray-400 outline-none h-full bg-transparent text-[15px] rounded-r-full"
            />
            <div className="pr-1.5">
              <button
                className={`flex items-center justify-center text-white font-bold transition-all duration-300 ${
                  stickyMode
                    ? "bg-[#2F3293] w-[34px] h-[34px] rounded-full hover:bg-[#484fd6]"
                    : "bg-gradient-to-r from-[#2F3293] to-[#484fd6] w-[130px] h-[52px] rounded-[28px] hover:shadow-lg"
                }`}
              >
                <Search size={20} className={stickyMode ? "" : "mr-2"} />
                <span className={stickyMode ? "hidden" : "inline"}>Search</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full">
        <div
          className={`xl:hidden w-full transition-all duration-300 ${
            showTopBar ? "h-[115px]" : "h-[60px]"
          }`}
        ></div>
        <div className="hidden xl:block w-full h-[72px]"></div>
        {isHomePage && !isScrolled && (
          <div className="hidden xl:block w-full h-[140px]"></div>
        )}
      </div>
      <div
        className={`fixed inset-0 z-[100] transition-all duration-300 ${
          isBottomSheetOpen ? "visible" : "invisible pointer-events-none"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ${
            isBottomSheetOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsBottomSheetOpen(false)}
        />
        <div
          className={`absolute bottom-0 left-0 w-full bg-white rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)] transition-transform duration-300 ease-out flex flex-col max-h-[85vh] overflow-y-auto ${
            isBottomSheetOpen ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <div
            className="flex justify-center pt-3 pb-1"
            onClick={() => setIsBottomSheetOpen(false)}
          >
            <div className="w-12 h-1.5 bg-gray-300 rounded-full cursor-pointer"></div>
          </div>
          <div className="p-5">
            {/* --- MOBILE BOTTOM SHEET PROFILE UPDATE --- */}
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-gray-100 p-1 rounded-full border border-gray-200">
                {user ? (
                    <div className="w-12 h-12 rounded-full overflow-hidden">
                        {getProfileImage() ? (
                            <img src={getProfileImage()} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-[#2F3293] text-white flex items-center justify-center font-bold text-lg">
                                {user.name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                ) : (
                    <User size={32} className="text-gray-400 m-2" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-500">Welcome!</p>
                <h3 className="text-xl font-bold text-gray-900 truncate">{user ? user.name : "Guest User"}</h3>
              </div>
              <button
                onClick={() => setIsBottomSheetOpen(false)}
                className="ml-auto p-2 text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-1 mb-6">
              <div
                onClick={() => handleNavClick(user ? "/dashboard" : "/login")}
                className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl cursor-pointer"
              >
                <LayoutDashboard className="text-gray-500" size={20} />
                <span className="font-medium text-gray-700">Dashboard</span>
              </div>
              <div
                onClick={() => handleNavClick(user ? "/dashboard/profile" : "/login")}
                className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl cursor-pointer"
              >
                <User className="text-gray-500" size={20} />
                <span className="font-medium text-gray-700">Profile</span>
              </div>
              <div
                onClick={() => handleNavClick(user ? "/dashboard/inquiries" : "/login")}
                className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl cursor-pointer"
              >
                <MessageSquare className="text-gray-500" size={20} />
                <span className="font-medium text-gray-700">Inquiries</span>
              </div>

              {/* --- NEW MOBILE MEMBERSHIP LINK --- */}
              <div
                onClick={() => handleNavClick("/membership")}
                className="flex items-center gap-4 p-3 hover:bg-blue-50 rounded-xl cursor-pointer"
              >
                <Crown className="text-orange-500" size={20} />
                <span className="font-bold text-[#2F3293]">Membership Plans</span>
              </div>

            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 mb-6">
              {!isEditingMobileLocation ? (
                // --- VIEW MODE ---
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#2F3293]">
                    <MapPin size={18} />
                    <span className="text-sm font-bold truncate max-w-[180px]">{headerLocation}</span>
                  </div>
                  <span 
                    onClick={() => {
                        setIsEditingMobileLocation(true); 
                        setLocationQuery(headerLocation);
                    }}
                    className="text-xs text-gray-500 underline decoration-dotted cursor-pointer hover:text-[#2F3293] p-1"
                  >
                    Change City
                  </span>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 w-full bg-white border border-blue-200 rounded-lg px-3 py-2">
                          <MapPin size={16} className="text-gray-400 shrink-0"/>
                          <input 
                            type="text" 
                            autoFocus
                            value={locationQuery}
                            onChange={(e) => setLocationQuery(e.target.value)}
                            className="flex-1 text-sm outline-none text-gray-700 font-medium bg-transparent"
                            placeholder="Enter City/Sector..."
                          />
                          {locationQuery && (
                            <Check 
                                size={18} 
                                className="text-green-500 cursor-pointer" 
                                onClick={handleMobileLocationSave}
                            />
                          )}
                    </div>
                    {suggestions.length > 0 && locationQuery.length > 2 && (
                        <div className="bg-white rounded-lg border border-gray-100 overflow-hidden shadow-sm max-h-[150px] overflow-y-auto">
                            {suggestions.map((place, idx) => (
                                <div key={idx} onClick={() => selectLocation(place)} className="px-3 py-2 text-xs border-b border-gray-50 truncate active:bg-blue-50">
                                     {place.address.city || place.display_name.split(",")[0]}
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex gap-2">
                        <button 
                            onClick={detectCurrentLocation}
                            className="flex-1 flex items-center justify-center gap-1 bg-[#2F3293] text-white py-2 rounded-lg text-xs font-bold"
                        >
                            <Navigation size={12} /> {loadingLocation ? "Locating..." : "Auto Detect"}
                        </button>
                        <button 
                            onClick={() => setIsEditingMobileLocation(false)}
                            className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg text-xs font-bold"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
              )}
            </div>

            {/* Hide Login/Signup Buttons if User is Logged In */}
            {!user && (
                <div className="grid grid-cols-2 gap-3 mb-4">
                <button
                    onClick={() => handleNavClick("/login")}
                    className="bg-[#2F3293] text-white py-3 rounded-xl font-bold text-sm"
                >
                    Login
                </button>
                <button
                    onClick={() => handleNavClick("/signup")}
                    className="bg-white border border-gray-300 text-gray-700 py-3 rounded-xl font-bold text-sm"
                >
                    Sign Up
                </button>
                </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;