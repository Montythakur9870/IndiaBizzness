import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  User,
  MapPin,
  Navigation,
  Loader2,
  MessageSquare,
  X,
  Check,
  Crown,
  Crosshair,
  ChevronDown,
  Store,
  Layers,
  Tag,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";
import { useHeaderLogic } from "./UseHeaderLogic";
import Logo from "../../assets/indiabizzness.png";

const Header = () => {
  const {
    locationWrapperRef,
    searchWrapperRef,
    msgWrapperRef,
    navigate,
    user,
    isBottomSheetOpen,
    setIsBottomSheetOpen,
    showTopBar,
    stickyMode,
    isHomePage,
    isScrolled,
    leads,
    isMsgOpen,
    setIsMsgOpen,
    getProfileImage,

    // Search State
    searchCity,
    setSearchCity,
    searchQuery,
    setSearchQuery,
    isCityDropdownOpen,
    setIsCityDropdownOpen,
    filteredCities,
    loadingCities,
    suggestions,
    showSuggestions,
    loadingSuggestions,
    handleSuggestionClick,
    handleMainSearch,
    handleKeyPress,

    // Location
    deliverLocation,
    setDeliverLocation,
    detectingDeliver,
    detectDeliverLocation,
    isEditingMobileLocation,
    setIsEditingMobileLocation,
    mobileLocationQuery,
    setMobileLocationQuery,
  } = useHeaderLogic();

  const [isFocused, setIsFocused] = useState(false);

  return (
    <>
      {/* ================= MOBILE & TABLET HEADER (Updated) ================= */}
      <div
        className={`xl:hidden fixed top-0 left-0 right-0 z-[60] bg-white/95 backdrop-blur-sm shadow-sm transition-transform duration-300 ease-in-out ${
          showTopBar ? "translate-y-0" : "-translate-y-[52px]"
        }`}
      >
        {/* Row 1: Logo & Icons */}
        <div className="flex items-center justify-between px-4 h-[52px] relative z-20">
          <Link to="/" className="flex-shrink-0">
            <img
              src={Logo}
              alt="Logo"
              width="110"
              height="30"
              className="h-7 w-auto object-contain"
            />
          </Link>
          <div className="flex items-center gap-4">
            <div
              className="relative cursor-pointer"
              onClick={() => navigate(user ? "/dashboard/inquiries" : "/login")}
            >
              <MessageSquare size={22} className="text-slate-600" />
              {leads.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] font-bold h-4 w-4 flex items-center justify-center rounded-full border border-white shadow-sm">
                  {leads.length}
                </span>
              )}
            </div>
            <div
              className="cursor-pointer"
              onClick={() => setIsBottomSheetOpen(true)}
            >
              {user ? (
                <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200">
                  {getProfileImage() ? (
                    <img
                      src={getProfileImage()}
                      className="w-full h-full object-cover"
                      alt="Profile"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#2F3293] text-white flex items-center justify-center text-xs font-bold">
                      {user.name?.charAt(0)}
                    </div>
                  )}
                </div>
              ) : (
                <User size={24} className="text-[#2F3293]" />
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Search & Location (🔥 UPDATED Logic Here) */}
        <div className="px-3 pb-3 pt-1 relative z-10 border-b border-gray-100 h-[60px]">
          <div
            ref={searchWrapperRef}
            className="relative w-full h-[46px] bg-white border border-gray-300 rounded-full flex items-center shadow-sm focus-within:border-[#2F3293] focus-within:ring-1 focus-within:ring-[#2F3293]/20 transition-all duration-300"
          >
            {/* 1. LEFT: LOCATION (Mobile) */}
            <div
              className="w-[35%] h-full flex items-center pl-3 pr-1 border-r border-gray-200 cursor-pointer relative"
              onClick={(e) => {
                e.stopPropagation();
                setIsCityDropdownOpen(!isCityDropdownOpen);
              }}
            >
              <MapPin
                size={16}
                className={`shrink-0 mr-1 ${isCityDropdownOpen ? "text-[#2F3293]" : "text-gray-400"}`}
              />
              <input
                type="text"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                placeholder="City"
                className="w-full bg-transparent outline-none text-xs font-semibold text-gray-700 placeholder:text-gray-400 truncate"
              />

              {/* Mobile City Dropdown */}
              {isCityDropdownOpen && (
                <div className="absolute top-[calc(100%+6px)] left-0 w-[200px] bg-white shadow-xl rounded-xl border border-gray-100 max-h-[250px] overflow-y-auto z-[100] custom-scrollbar animate-in fade-in zoom-in-95">
                  {loadingCities ? (
                    <div className="p-4 text-center text-xs text-gray-400">
                      <Loader2 className="animate-spin inline mr-1" size={12} />{" "}
                      Loading...
                    </div>
                  ) : filteredCities.length > 0 ? (
                    filteredCities.map((city, idx) => {
                      const cityName =
                        typeof city === "object" ? city.name : city;
                      return (
                        <div
                          key={idx}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSearchCity(cityName);
                            setIsCityDropdownOpen(false);
                          }}
                          className="px-3 py-2 hover:bg-indigo-50 cursor-pointer text-xs text-gray-700 border-b border-gray-50 flex justify-between items-center"
                        >
                          <span>{cityName}</span>
                          {searchCity === cityName && (
                            <Check size={12} className="text-[#2F3293]" />
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-3 text-center text-xs text-gray-400">
                      No cities found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 2. RIGHT: SEARCH INPUT (Mobile) */}
            <div className="flex-1 h-full flex items-center pl-3 pr-1 relative">
              <input
                type="text"
                placeholder="Search products..."
                className="flex-1 bg-transparent outline-none text-sm text-gray-700 font-medium placeholder:text-gray-400 min-w-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyPress}
                onFocus={() => setIsFocused(true)}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="p-1 text-gray-400 hover:text-red-500 mr-1"
                >
                  <X size={14} />
                </button>
              )}
              <button
                onClick={handleMainSearch}
                className="bg-[#2F3293] text-white p-1.5 rounded-full shrink-0 shadow-sm flex items-center justify-center w-8 h-8"
              >
                <Search size={14} />
              </button>

              {/* Mobile Suggestions Dropdown (🔥 Added) */}
              {showSuggestions && (
                <div className="absolute top-[calc(100%+6px)] left-[-35%] w-[135%] bg-white rounded-xl border border-gray-100 shadow-2xl overflow-hidden z-[90]">
                  {loadingSuggestions ? (
                    <div className="p-4 text-center text-xs text-gray-400">
                      <Loader2 className="animate-spin inline mr-1" size={14} />{" "}
                      Searching...
                    </div>
                  ) : suggestions.length > 0 ? (
                    <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                      {/* ... inside suggestions.map in Header.jsx ... */}
                      {suggestions.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleSuggestionClick(item)}
                          className="px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-gray-50 flex items-center gap-4 group transition-colors"
                        >
                          {/* Dynamic Icon */}
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border shadow-sm transition-transform group-hover:scale-110 
            ${item.type === "Subcategory" ? "bg-orange-50 border-orange-100 text-orange-600" : "bg-white border-gray-100 text-gray-500"}
        `}
                          >
                            {item.type === "Subcategory" ? (
                              <Layers size={16} />
                            ) : (
                              <Store size={16} />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-gray-800 group-hover:text-[#2F3293] transition-colors truncate">
                              {item.name}
                            </h4>
                            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mt-0.5">
                              {item.type}{" "}
                              {/* Shows "Product" or "Subcategory" */}
                            </p>
                          </div>

                          <ArrowRight
                            size={14}
                            className="text-gray-300 opacity-0 -translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 transition-all"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-gray-400">
                      No matches found
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP HEADER (No Changes here) ================= */}
      <div className="hidden xl:flex fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md h-[72px] shadow-sm border-b border-gray-100 transition-all duration-300">
        <div className="max-w-[1440px] mx-auto px-6 h-full flex items-center justify-between w-full gap-6">
          <Link
            to="/"
            className="flex-shrink-0 hover:opacity-80 transition-opacity"
          >
            <img
              src={Logo}
              alt="IndiaBizzness"
              width="160"
              height="40"
              className="h-10 w-auto object-contain"
            />
          </Link>

          {/* --- SEARCH BAR CONTAINER --- */}
          <div
            className={`flex-1 flex justify-center transition-all duration-500 ease-out z-50 ${stickyMode ? "relative" : "absolute left-1/2 -translate-x-1/2 top-[120px] w-[750px]"}`}
          >
            <div
              ref={searchWrapperRef}
              className={`
                 relative flex items-center bg-white transition-all duration-300 z-[60]
                 ${
                   stickyMode
                     ? "w-full max-w-[600px] h-[46px] rounded-full border border-gray-300 shadow-sm hover:shadow-md"
                     : "w-full h-[56px] rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-gray-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
                 }
                 ${isFocused ? "ring-2 ring-[#2F3293]/20 border-[#2F3293]" : ""}
               `}
            >
              {/* 1. LEFT: CITY DROPDOWN */}
              <div
                ref={locationWrapperRef}
                className={`
                    relative h-full flex items-center pl-5 pr-2 rounded-l-full cursor-pointer hover:bg-gray-50 transition-colors
                    ${stickyMode ? "w-[28%]" : "w-[26%]"}
                  `}
              >
                <MapPin
                  className={`mr-2 transition-colors ${isCityDropdownOpen ? "text-[#2F3293]" : "text-gray-400"}`}
                  size={18}
                />
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={searchCity}
                    onChange={(e) => {
                      setSearchCity(e.target.value);
                      setIsCityDropdownOpen(true);
                    }}
                    onFocus={() => setIsCityDropdownOpen(true)}
                    placeholder="Location"
                    className="w-full bg-transparent outline-none text-sm font-semibold text-gray-700 placeholder:text-gray-400 cursor-pointer truncate"
                  />
                </div>
                <ChevronDown
                  size={14}
                  className={`text-gray-400 ml-1 transition-transform ${isCityDropdownOpen ? "rotate-180" : ""}`}
                />

                {/* City Dropdown */}
                {isCityDropdownOpen && (
                  <div className="absolute top-[calc(100%+8px)] left-0 w-[260px] bg-white shadow-xl rounded-2xl border border-gray-100 max-h-[320px] overflow-y-auto z-[100] custom-scrollbar animate-in fade-in zoom-in-95 origin-top-left">
                    <div className="p-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center sticky top-0 z-10">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                        Top Cities
                      </span>
                    </div>

                    {loadingCities ? (
                      <div className="p-6 text-center text-xs text-gray-400 flex flex-col items-center gap-2">
                        <Loader2
                          className="animate-spin text-[#2F3293]"
                          size={18}
                        />
                        Loading...
                      </div>
                    ) : filteredCities.length > 0 ? (
                      filteredCities.map((city, idx) => {
                        const cityName =
                          typeof city === "object" ? city.name : city;
                        return (
                          <div
                            key={idx}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSearchCity(cityName);
                              setIsCityDropdownOpen(false);
                            }}
                            className="px-4 py-2.5 hover:bg-indigo-50 cursor-pointer text-sm text-gray-700 border-b border-gray-50/50 flex justify-between items-center group"
                          >
                            <span className="group-hover:text-[#2F3293] font-medium transition-colors">
                              {cityName}
                            </span>
                            {searchCity === cityName && (
                              <Check size={14} className="text-[#2F3293]" />
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-6 text-center text-xs text-gray-400">
                        No active cities found
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="h-[60%] w-[1px] bg-gray-200"></div>

              {/* 2. RIGHT: SEARCH INPUT */}
              <div className="flex-1 h-full flex items-center px-4">
                {!isFocused && !searchQuery && !stickyMode && (
                  <Search className="text-gray-400 mr-3 shrink-0" size={18} />
                )}
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyPress}
                  onFocus={() => setIsFocused(true)}
                  placeholder={
                    stickyMode
                      ? "Search products..."
                      : "Search for products, brands..."
                  }
                  className="w-full h-full bg-transparent outline-none text-[15px] text-gray-800 placeholder:text-gray-400 font-medium"
                />
              </div>

              <div className="pr-1.5 py-1.5 h-full flex items-center">
                <button
                  onClick={handleMainSearch}
                  className={`
                        flex items-center justify-center text-white shadow-md transition-all duration-300 hover:scale-105 active:scale-95
                        ${
                          stickyMode
                            ? "bg-[#2F3293] w-8 h-8 rounded-full"
                            : "bg-gradient-to-r from-[#2F3293] to-[#4c51bf] h-full px-6 rounded-full font-bold text-sm gap-2 hover:shadow-indigo-200"
                        }
                      `}
                >
                  <Search size={stickyMode ? 16 : 18} />
                  {!stickyMode && <span>Search</span>}
                </button>
              </div>

              {/* SUGGESTIONS DROPDOWN */}
              <div
                className={`
                        absolute top-full left-0 w-full mt-2 bg-white rounded-2xl border border-gray-100 shadow-[0_15px_40px_-5px_rgba(0,0,0,0.12)] 
                        overflow-hidden z-[55] origin-top
                        transition-all duration-300 ease-out
                        ${
                          showSuggestions
                            ? "opacity-100 visible translate-y-0 scale-100"
                            : "opacity-0 invisible -translate-y-3 scale-95 pointer-events-none"
                        }
                    `}
              >
                {loadingSuggestions ? (
                  <div className="p-8 text-center text-gray-400 text-sm flex flex-col items-center gap-2">
                    <Loader2
                      className="animate-spin text-[#2F3293]"
                      size={22}
                    />
                    <span className="text-xs font-medium">Searching...</span>
                  </div>
                ) : suggestions.length > 0 ? (
                  <div className="max-h-[420px] overflow-y-auto custom-scrollbar">
                    <div className="px-4 py-2.5 bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                      Best Matches
                    </div>
                    {suggestions.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleSuggestionClick(item)}
                        className="px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-gray-50 flex items-center gap-4 group transition-colors"
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border shadow-sm transition-transform group-hover:scale-110 ${
                            item.type === "Category"
                              ? "bg-orange-50 border-orange-100 text-orange-600"
                              : item.type === "Subcategory"
                                ? "bg-blue-50 border-blue-100 text-blue-600"
                                : "bg-white border-gray-100 text-gray-500"
                          }`}
                        >
                          {item.type === "Product" ? (
                            <Store size={16} />
                          ) : item.type === "Category" ? (
                            <Layers size={16} />
                          ) : (
                            <Tag size={16} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center">
                            <h4 className="text-sm font-bold text-gray-800 group-hover:text-[#2F3293] transition-colors truncate">
                              {item.name}
                            </h4>
                          </div>
                          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mt-0.5 flex items-center gap-1">
                            {item.type}{" "}
                            {item.type === "Subcategory" && (
                              <span className="opacity-60 font-normal normal-case">
                                in {item.parentSlug}
                              </span>
                            )}
                          </p>
                        </div>
                        <ArrowRight
                          size={14}
                          className="text-gray-300 opacity-0 -translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 transition-all"
                        />
                      </div>
                    ))}
                    <div
                      onClick={handleMainSearch}
                      className="p-3 bg-slate-50 text-center text-xs font-bold text-[#2F3293] cursor-pointer hover:bg-slate-100 border-t border-gray-200 sticky bottom-0"
                    >
                      See all results for "{searchQuery}"
                    </div>
                  </div>
                ) : (
                  <div className="p-10 text-center flex flex-col items-center justify-center text-gray-400">
                    <Search size={32} className="mb-2 opacity-20" />
                    <span className="text-sm font-medium">
                      No matches found
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* --- RIGHT ACTIONS --- */}
          <div className="flex items-center gap-5 text-sm font-medium flex-shrink-0">
            {/* Deliver To */}
            <div
              className="flex flex-col items-end cursor-pointer group"
              onClick={detectDeliverLocation}
            >
              <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5 group-hover:text-[#2F3293] transition-colors">
                Deliver to
                {detectingDeliver ? (
                  <Loader2 size={10} className="animate-spin" />
                ) : (
                  <Crosshair size={12} />
                )}
              </div>
              <div
                className="flex items-center gap-1 text-gray-800 font-bold max-w-[120px] truncate group-hover:text-[#2F3293] transition-colors"
                title={deliverLocation}
              >
                <MapPin size={14} className="text-[#2F3293]" />
                <span className="truncate">{deliverLocation}</span>
              </div>
            </div>

            <div className="w-[1px] h-6 bg-gray-200"></div>

            <Link
              to="/membership"
              className="flex items-center gap-2 hover:text-[#2F3293] transition group"
            >
              <div className="bg-orange-50 p-2 rounded-lg group-hover:bg-orange-100 transition-colors">
                <Crown size={18} className="text-orange-600" />
              </div>
              <span className="font-bold text-gray-700 group-hover:text-[#2F3293] hidden lg:inline">
                Pricing
              </span>
            </Link>

            {/* Messages */}
            <div ref={msgWrapperRef} className="relative">
              <button
                onClick={() => setIsMsgOpen(!isMsgOpen)}
                className="flex items-center gap-2 hover:text-[#2F3293] transition relative focus:outline-none group"
              >
                <div className="relative">
                  <MessageSquare
                    size={22}
                    className="text-gray-600 group-hover:text-[#2F3293] transition-colors"
                  />
                  {leads.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] font-bold h-4 w-4 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                      {leads.length}
                    </span>
                  )}
                </div>
                <span className="hidden lg:inline text-gray-700 group-hover:text-[#2F3293] font-bold">
                  Messages
                </span>
              </button>

              {isMsgOpen && (
                <div className="absolute top-[calc(100%+20px)] right-0 w-[320px] bg-white shadow-2xl rounded-2xl border border-gray-100 z-[100] overflow-hidden animate-in fade-in zoom-in-95 origin-top-right">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h4 className="font-bold text-sm text-gray-800">
                      Inquiries
                    </h4>
                    <span
                      onClick={() => setIsMsgOpen(false)}
                      className="cursor-pointer hover:bg-gray-200 p-1 rounded-full"
                    >
                      <X size={16} className="text-gray-500" />
                    </span>
                  </div>
                  {!user ? (
                    <div className="p-6 text-center">
                      <p className="text-xs text-gray-500 mb-3">
                        Login to view messages.
                      </p>
                      <button
                        onClick={() => navigate("/login")}
                        className="w-full bg-[#2F3293] text-white py-2 rounded-lg text-xs font-bold shadow-md"
                      >
                        Login
                      </button>
                    </div>
                  ) : leads.length > 0 ? (
                    <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                      {leads.slice(0, 4).map((lead, i) => (
                        <div
                          key={i}
                          onClick={() => navigate("/dashboard/inquiries")}
                          className="p-3 border-b border-gray-50 hover:bg-slate-50 cursor-pointer"
                        >
                          <div className="flex justify-between mb-1">
                            <span className="font-bold text-xs text-gray-900 truncate w-2/3">
                              {lead.sender_name || "Buyer"}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              New
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 truncate">
                            {lead.message}
                          </p>
                        </div>
                      ))}
                      <div
                        className="p-3 text-center bg-slate-50 cursor-pointer text-xs font-bold text-[#2F3293] hover:underline"
                        onClick={() => navigate("/dashboard/inquiries")}
                      >
                        View All
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-xs text-gray-400">
                      No new messages
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile */}
            {user ? (
              <div
                onClick={() => navigate("/dashboard/profile")}
                className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-1.5 pr-3 rounded-xl transition border border-transparent hover:border-gray-200 group"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-gray-100 group-hover:border-[#2F3293] transition-colors shadow-sm">
                  {getProfileImage() ? (
                    <img
                      src={getProfileImage()}
                      alt="User"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#2F3293] text-white flex items-center justify-center font-bold text-sm">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="hidden lg:flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 leading-none uppercase mb-0.5">
                    Hello
                  </span>
                  <span className="text-sm font-bold text-gray-800 leading-none max-w-[80px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                </div>
              </div>
            ) : (
              <button
                onClick={() => navigate("/login")}
                className="flex items-center gap-2 hover:text-[#2F3293] transition font-bold px-4 py-2 rounded-lg hover:bg-gray-50"
              >
                <User size={20} /> <span>Sign in</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* --- SPACERS & MOBILE BOTTOM SHEET --- */}
      <div className="w-full">
        <div className="xl:hidden w-full h-[120px]"></div>
        <div className="hidden xl:block w-full h-[72px]"></div>
        {isHomePage && !isScrolled && (
          <div className="hidden xl:block w-full h-[140px]"></div>
        )}
      </div>

      <div
        className={`fixed inset-0 z-[100] transition-all duration-300 ${isBottomSheetOpen ? "visible" : "invisible pointer-events-none"}`}
      >
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ${isBottomSheetOpen ? "opacity-100" : "opacity-0"}`}
          onClick={() => setIsBottomSheetOpen(false)}
        />
        <div
          className={`absolute bottom-0 left-0 w-full bg-white rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)] transition-transform duration-300 flex flex-col max-h-[85vh] overflow-y-auto ${isBottomSheetOpen ? "translate-y-0" : "translate-y-full"}`}
        >
          <div
            className="flex justify-center pt-3 pb-1"
            onClick={() => setIsBottomSheetOpen(false)}
          >
            <div className="w-12 h-1.5 bg-gray-300 rounded-full cursor-pointer"></div>
          </div>
          <div className="p-6">
            <div className="flex items-center gap-4 mb-8">
              <div className="bg-gray-100 p-1 rounded-full border border-gray-200">
                {user ? (
                  <div className="w-14 h-14 rounded-full overflow-hidden">
                    {getProfileImage() ? (
                      <img
                        src={getProfileImage()}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#2F3293] text-white flex items-center justify-center font-bold text-xl">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                ) : (
                  <User size={32} className="text-gray-400 m-3" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-500 font-medium">Welcome!</p>
                <h3 className="text-xl font-bold text-gray-900 truncate">
                  {user ? user.name : "Guest"}
                </h3>
              </div>
              <button
                onClick={() => setIsBottomSheetOpen(false)}
                className="ml-auto p-2 bg-gray-100 rounded-full text-gray-500"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-2 mb-8">
              <div
                onClick={() => {
                  setIsBottomSheetOpen(false);
                  navigate(user ? "/dashboard" : "/login");
                }}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-2xl cursor-pointer"
              >
                <LayoutDashboard className="text-gray-500" size={22} />
                <span className="font-bold text-gray-700">Dashboard</span>
              </div>
              <div
                onClick={() => {
                  setIsBottomSheetOpen(false);
                  navigate(user ? "/dashboard/inquiries" : "/login");
                }}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-2xl cursor-pointer"
              >
                <MessageSquare className="text-gray-500" size={22} />
                <span className="font-bold text-gray-700">Inquiries</span>
              </div>
              <div
                onClick={() => {
                  setIsBottomSheetOpen(false);
                  navigate("/membership");
                }}
                className="flex items-center gap-4 p-4 bg-orange-50 hover:bg-orange-100 rounded-2xl cursor-pointer"
              >
                <Crown className="text-orange-600" size={22} />
                <span className="font-bold text-[#2F3293]">
                  Membership Plans
                </span>
              </div>
            </div>
            <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 mb-8">
              {!isEditingMobileLocation ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[#2F3293]">
                    <MapPin size={20} />
                    <span className="text-sm font-bold truncate max-w-[180px]">
                      {deliverLocation}
                    </span>
                  </div>
                  <span
                    onClick={() => {
                      setIsEditingMobileLocation(true);
                      setMobileLocationQuery(deliverLocation);
                    }}
                    className="text-xs font-bold text-blue-600 cursor-pointer"
                  >
                    Change
                  </span>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 w-full bg-white border border-blue-200 rounded-xl px-3 py-3">
                    <MapPin size={18} className="text-gray-400 shrink-0" />
                    <input
                      type="text"
                      autoFocus
                      value={mobileLocationQuery}
                      onChange={(e) => setMobileLocationQuery(e.target.value)}
                      className="flex-1 text-sm outline-none text-gray-800 font-bold bg-transparent"
                      placeholder="Enter City..."
                    />
                    <Check
                      size={20}
                      className="text-green-500 cursor-pointer"
                      onClick={() => {
                        setDeliverLocation(mobileLocationQuery);
                        setIsEditingMobileLocation(false);
                      }}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={detectDeliverLocation}
                      className="flex-1 flex items-center justify-center gap-2 bg-[#2F3293] text-white py-2.5 rounded-xl text-xs font-bold"
                    >
                      <Navigation size={14} /> Auto
                    </button>
                    <button
                      onClick={() => setIsEditingMobileLocation(false)}
                      className="px-5 py-2.5 bg-gray-200 text-gray-600 rounded-xl text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
            {!user && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                <button
                  onClick={() => {
                    setIsBottomSheetOpen(false);
                    navigate("/login");
                  }}
                  className="bg-[#2F3293] text-white py-3.5 rounded-xl font-bold text-sm"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setIsBottomSheetOpen(false);
                    navigate("/signup");
                  }}
                  className="bg-white border-2 border-gray-100 text-gray-700 py-3.5 rounded-xl font-bold text-sm"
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
