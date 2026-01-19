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
  LayoutDashboard
} from "lucide-react";

// --- IMAGES ---
import Logo from "../assets/indiabizzness.png"; 
import MobileLogo from "../assets/favicon.gif"; // Ensure this path is correct

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();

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

  // --- SCROLL HANDLER (DUAL LOGIC) ---
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // 1. Desktop Sticky Logic
      if (currentScrollY > 40) setIsScrolled(true);
      else setIsScrolled(false);

      // 2. Mobile Hide/Show Logic
      if (isMobile) {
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
            const city =
              data.address.city ||
              data.address.state_district ||
              data.address.town ||
              data.address.state ||
              "India";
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
    const mainName =
      place.address.city ||
      place.address.town ||
      place.address.state_district ||
      place.display_name.split(",")[0];
    setLocationQuery(mainName);
    setHeaderLocation(mainName);
    setIsLocationOpen(false);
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

  return (
    <>
      {/* =========================================================
          MOBILE HEADER (XL:HIDDEN)
      ========================================================= */}
      <div className="xl:hidden fixed top-0 left-0 right-0 z-[60] bg-white transition-all duration-300 shadow-sm">
        {/* 1. TOP ROW (Logo + Icons) */}
        <div
          className={`flex items-center justify-between px-4 transition-all duration-300 overflow-hidden ${
            showTopBar ? "h-[60px] opacity-100" : "h-0 opacity-0"
          }`}
        >
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <img src={Logo} alt="Logo" className="h-8 object-contain" />
          </Link>

          {/* Right Icons */}
          <div className="flex items-center gap-5">
            {/* Message Icon */}
            <div
              className="relative cursor-pointer"
              onClick={() => navigate("/login")}
            >
              <MessageSquare size={22} className="text-gray-600" />
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold h-4 w-4 flex items-center justify-center rounded-full border border-white">
                2
              </span>
            </div>

            {/* Profile Icon */}
            <div
              className="cursor-pointer"
              onClick={() => setIsBottomSheetOpen(true)}
            >
              <User size={24} className="text-[#2F3293]" />
            </div>
          </div>
        </div>

        {/* 2. SEARCH BAR ROW (With Rotating Blue Beam) */}
        <div className="px-3 pb-3 pt-1 bg-white">
          <div className="relative w-full h-[48px] rounded-full overflow-hidden flex items-center justify-center bg-gray-300">
            {/* ROTATING BEAM */}
            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_55%,#2F3293_100%)] animate-border-spin"></div>
            {/* INNER WHITE BOX */}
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

      {/* =========================================================
          DESKTOP HEADER (HIDDEN XL:FLEX)
      ========================================================= */}
      <div className="hidden xl:flex fixed top-0 left-0 right-0 z-50 bg-white h-[72px] shadow-sm border-b border-gray-100 transition-all duration-300">
        <div className="max-w-[1400px] mx-auto px-4 h-full flex items-center justify-between w-full">
          {/* LOGO */}
          <Link to="/" className="flex items-center pr-4 cursor-pointer">
            <img
              src={Logo}
              alt="IndiaBizzness Logo"
              className="h-8 md:h-10 w-auto object-contain"
            />
          </Link>

          {/* MENU ITEMS */}
          <div className="flex items-center gap-6 text-[13px] text-gray-700 font-medium">
            <div className="flex items-center gap-2 hover:text-[#2F3293] cursor-pointer transition">
              <span className="text-gray-500">Deliver to:</span>
              <span className="flex items-center gap-1 text-gray-800 font-bold">
                <span className="bg-blue-50 text-[#2F3293] text-[10px] px-1.5 py-0.5 rounded border border-blue-200">
                  IN
                </span>
                {headerLocation}
              </span>
            </div>
            <div className="w-[1px] h-4 bg-gray-300"></div>
            <div className="flex items-center gap-1 hover:text-[#2F3293] cursor-pointer transition">
              <Globe size={16} /> <span>English-INR</span>
            </div>
            {/* Messages Dropdown */}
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
                      onClick={() => handleNavClick("/login")}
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
            <div className="flex items-center gap-1 hover:text-[#2F3293] cursor-pointer transition">
              <ShoppingCart size={18} /> <span>Cart</span>
            </div>
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-1 hover:text-[#2F3293] cursor-pointer transition focus:outline-none"
            >
              <User size={18} /> <span>Sign in</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================
          DESKTOP FLOATING/STICKY SEARCH BAR
      ========================================================= */}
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
        {/* Container Logic:
            - If stickyMode: use 'relative overflow-hidden' to clip the rotating beam.
            - If normal: standard shadows and border.
        */}
        <div
          className={`w-full transition-all duration-500 ${
            stickyMode
              ? "h-[48px] rounded-full relative overflow-hidden flex items-center justify-center bg-gray-200" // Sticky: Same as Mobile
              : "h-[64px] rounded-[32px] border-[2px] border-[#2F3293] shadow-2xl shadow-blue-100 mx-auto bg-white flex items-center overflow-visible" // Normal
          }`}
        >
          {/* --- 1. ROTATING BEAM (Visible ONLY in Sticky Mode) --- */}
          <div
            className={`absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_55%,#2F3293_100%)] animate-border-spin ${
              stickyMode ? "opacity-100" : "opacity-0"
            }`}
          ></div>

          {/* --- 2. INNER WHITE CONTENT BOX --- */}
          <div
            className={`flex items-center w-full transition-all duration-300 z-10 ${
              stickyMode
                ? "absolute inset-[2.5px] bg-white rounded-full" // Inset for sticky to show border
                : "h-full bg-transparent rounded-[32px] static" // Full size for normal
            }`}
          >
            {/* Location Section */}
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
              {/* Location Dropdown */}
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

            {/* Search Input */}
            <input
              type="text"
              placeholder="Search..."
              className="flex-1 px-4 text-gray-700 placeholder-gray-400 outline-none h-full bg-transparent text-[15px] rounded-r-full"
            />

            {/* Search Button */}
            <div className="pr-1.5">
              <button
                className={`flex items-center justify-center text-white font-bold transition-all duration-300 ${
                  stickyMode
                    ? "bg-[#2F3293] w-[34px] h-[34px] rounded-full hover:bg-[#484fd6]" // Smaller button for sticky
                    : "bg-gradient-to-r from-[#2F3293] to-[#484fd6] w-[130px] h-[52px] rounded-[28px] hover:shadow-lg" // Big button for normal
                }`}
              >
                <Search size={20} className={stickyMode ? "" : "mr-2"} />
                <span className={stickyMode ? "hidden" : "inline"}>Search</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          SPACER (PREVENTS CONTENT OVERLAP) - CRITICAL FIX
          This pushes the page content down so it doesn't hide behind header
      ========================================================= */}
      <div className="w-full">
        {/* Mobile Spacer: Approx 110px (TopBar + SearchBar height) */}
        <div
          className={`xl:hidden w-full transition-all duration-300 ${
            showTopBar ? "h-[115px]" : "h-[60px]"
          }`}
        ></div>

        {/* Desktop Spacer: Exactly 72px (Header Height) */}
        <div className="hidden xl:block w-full h-[72px]"></div>

        {/* Extra Spacer for Home Page Hero Section (Optional, keeps your original logic) */}
        {isHomePage && !isScrolled && (
          <div className="hidden xl:block w-full h-[140px]"></div>
        )}
      </div>

      {/* =========================================================
          MOBILE BOTTOM SHEET (Profile Menu)
      ========================================================= */}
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
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-gray-100 p-3 rounded-full">
                <User size={32} className="text-gray-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Welcome!</p>
                <h3 className="text-xl font-bold text-gray-900">Guest User</h3>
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
                onClick={() => handleNavClick("/login")}
                className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl cursor-pointer"
              >
                <LayoutDashboard className="text-gray-500" size={20} />
                <span className="font-medium text-gray-700">Dashboard</span>
              </div>
              <div
                onClick={() => handleNavClick("/login")}
                className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl cursor-pointer"
              >
                <User className="text-gray-500" size={20} />
                <span className="font-medium text-gray-700">Profile</span>
              </div>
              <div
                onClick={() => handleNavClick("/login")}
                className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl cursor-pointer"
              >
                <MessageSquare className="text-gray-500" size={20} />
                <span className="font-medium text-gray-700">Inquiries</span>
              </div>
            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#2F3293]">
                <MapPin size={18} />
                <span className="text-sm font-bold">{headerLocation}</span>
              </div>
              <span className="text-xs text-gray-500 underline decoration-dotted cursor-pointer">
                Change City
              </span>
            </div>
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
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;