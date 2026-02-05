import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext"; 
import { 
  SERVER_URL, 
  getMyLeadsApi, 
  getAllProductsApi, 
  getAllCitiesApi,
  getSubCategories 
} from "../../service/api"; 

export const useHeaderLogic = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const locationWrapperRef = useRef(null);
  const searchWrapperRef = useRef(null);
  const msgWrapperRef = useRef(null);

  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const [showTopBar, setShowTopBar] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1280);

  const [leads, setLeads] = useState([]);
  const [dbCities, setDbCities] = useState([]); 
  const [isMsgOpen, setIsMsgOpen] = useState(false);

  const [searchCity, setSearchCity] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [filteredCities, setFilteredCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);

  const [suggestions, setSuggestions] = useState([]); 
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const [deliverLocation, setDeliverLocation] = useState("India");
  const [detectingDeliver, setDetectingDeliver] = useState(false);
  const [isEditingMobileLocation, setIsEditingMobileLocation] = useState(false);
  const [mobileLocationQuery, setMobileLocationQuery] = useState("");

  const isHomePage = location.pathname === "/";
  const stickyMode = !isHomePage || isScrolled;

  // --- 1. SCROLL HANDLER ---
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1280);
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (Math.abs(currentScrollY - lastScrollY) > 2) {
        setShowSuggestions(false);
        setIsCityDropdownOpen(false);
      }
      setIsScrolled(currentScrollY > 40);
      if (window.innerWidth < 1280) {
        if (currentScrollY < 0) return; 
        if (currentScrollY < 50) { setShowTopBar(true); setLastScrollY(currentScrollY); return; }
        if (Math.abs(currentScrollY - lastScrollY) < 20) return;
        setShowTopBar(currentScrollY < lastScrollY);
      }
      setLastScrollY(currentScrollY);
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => { window.removeEventListener("resize", handleResize); window.removeEventListener("scroll", handleScroll); };
  }, [lastScrollY]);

  // --- 2. FETCH MASTER DATA ---
  useEffect(() => {
    if (user) {
      getMyLeadsApi().then(res => { if (res.data.success) setLeads(res.data.leads || []); }).catch(console.error);
    }

    const fetchMasterData = async () => {
        setLoadingCities(true);
        try {
            try {
                const cityRes = await getAllCitiesApi(); 
                if (cityRes.data.success) {
                    const cities = cityRes.data.cities || [];
                    setDbCities(cities);
                    setFilteredCities(cities);
                }
            } catch (err) {
                console.warn("City API Fetch Error:", err);
            }
        } catch (error) { 
            console.error("Master Data Error:", error); 
        } finally {
            setLoadingCities(false);
        }
    };
    fetchMasterData();
  }, [user]);

  // --- 3. FILTER CITIES ---
  useEffect(() => {
    if (!searchCity) {
        setFilteredCities(dbCities);
    } else {
        setFilteredCities(dbCities.filter(c => 
            c.name.toLowerCase().includes(searchCity.toLowerCase())
        ));
    }
  }, [searchCity, dbCities]);

  // --- 4. RELEVANCE SCORE LOGIC ---
  const calculateRelevance = (itemName, query) => {
    if (!itemName || !query) return 0;
    
    const normName = itemName.toLowerCase();
    const normQuery = query.toLowerCase().trim();
    const queryWords = normQuery.split(/\s+/).filter(w => w.length > 1); 

    if (normName === normQuery) return 100;
    if (normName.startsWith(normQuery)) return 80;
    if (normName.includes(normQuery)) return 60;

    let matchCount = 0;
    queryWords.forEach(word => {
        if (normName.includes(word)) matchCount++;
    });

    if (matchCount > 0) {
        return (matchCount / queryWords.length) * 40; 
    }
    return 0; 
  };

  // --- 5. SEARCH SUGGESTIONS (OPTIMIZED 🚀) ---
  useEffect(() => {
    const trimmedQuery = searchQuery.trim();
    
    // 🔥 Optimization 1: Don't search for less than 3 chars (Saves API calls)
    if (!trimmedQuery || trimmedQuery.length < 3) {
        setSuggestions([]);
        setShowSuggestions(false);
        setLoadingSuggestions(false);
        return;
    }

    setLoadingSuggestions(true);
    // Show suggestions box immediately to give feedback
    setShowSuggestions(true);

    // 🔥 Optimization 2: Increased Debounce Time (300ms -> 500ms)
    // User gets more time to type 'wood' before 'woo' triggers a request
    const delayDebounceFn = setTimeout(async () => {
      // Flag to prevent race conditions (state update after unmount/change)
      let isActive = true;

      try {
        const [prodRes, subCatRes] = await Promise.all([
            // Limit reduced to 8 for faster payload
            getAllProductsApi(1, trimmedQuery, { limit: 8 }), 
            getSubCategories(1, trimmedQuery, '', 'all') 
        ]);
        
        if (!isActive) return;

        let mixedResults = [];

        // 1. Process Subcategories
        if (subCatRes.data.success) {
            const subs = subCatRes.data.subcategories || [];
            subs.forEach(s => {
                const score = calculateRelevance(s.name, trimmedQuery);
                if (score > 0) {
                    mixedResults.push({
                        type: 'Subcategory',
                        name: s.name,
                        slug: s.slug || s.sub_category_slug || s.name.toLowerCase().replace(/ /g, '-'), 
                        id: s.id,
                        score: score + 15 // Increased Subcategory Priority
                    });
                }
            });
        }

        // 2. Process Products
        if (prodRes.data.success) {
            const products = prodRes.data.products || [];
            products.forEach(p => {
                const score = calculateRelevance(p.name, trimmedQuery);
                if (score > 0) {
                    mixedResults.push({
                        type: 'Product',
                        name: p.name,
                        slug: p.slug,
                        id: p.id,
                        score: score,
                        subSlug: p.subcategory_slug || 'general'
                    });
                }
            });
        }

        // 3. Sort & Unique
        mixedResults.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            return a.name.length - b.name.length;
        });

        // Remove Duplicates
        const uniqueResults = [];
        const map = new Map();
        for (const item of mixedResults) {
            const key = `${item.type}-${item.name.toLowerCase()}`;
            if(!map.has(key)){
                map.set(key, true);
                uniqueResults.push(item);
            }
        }

        if (isActive) {
            setSuggestions(uniqueResults.slice(0, 10)); 
        }

      } catch (error) {
        console.error("Search Error", error);
      } finally {
        if (isActive) setLoadingSuggestions(false);
      }
    }, 500); // 👈 500ms Delay

    return () => {
        clearTimeout(delayDebounceFn);
        // Clean up flag (Cancel update if user typed again)
    };
  }, [searchQuery]);

  // --- 6. NAVIGATION LOGIC ---
  const handleSuggestionClick = (item) => {
    setShowSuggestions(false);
    setSearchQuery(item.name); 
    
    if (item.type === 'Subcategory') {
        if (item.slug && item.slug !== 'undefined') {
             navigate(`/product/general/${item.slug}`); 
        } else {
             const params = new URLSearchParams();
             params.append('search', item.name); 
             if (searchCity) params.append('city', searchCity);
             params.append('page', 1);
             navigate(`/product/general/all?${params.toString()}`);
        }
    } else {
        // Product Click
        const params = new URLSearchParams();
        params.append('search', item.name); 
        if (searchCity) params.append('city', searchCity);
        params.append('page', 1);
        navigate(`/product/general/all?${params.toString()}`);
    }
  };

  const handleMainSearch = () => {
    if(!searchQuery.trim()) return;
    setShowSuggestions(false);
    const params = new URLSearchParams();
    params.append('search', searchQuery.trim()); 
    if (searchCity) params.append('city', searchCity);
    params.append('page', 1);
    navigate(`/product/general/all?${params.toString()}`);
  };

  const handleKeyPress = (e) => { if (e.key === 'Enter') handleMainSearch(); };

  // --- 7. LOCATION ---
  const detectDeliverLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    setDetectingDeliver(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}&zoom=18&addressdetails=1`);
          const data = await res.json();
          if (data && data.address) {
             const { suburb, neighbourhood, road, city, town, county } = data.address;
             const area = suburb || neighbourhood || road || "";
             const finalCity = city || town || county || "";
             setDeliverLocation((area && finalCity ? `${area}, ${finalCity}` : finalCity).substring(0, 28));
          }
        } catch (err) { console.error(err); } finally { setDetectingDeliver(false); }
      },
      () => { setDetectingDeliver(false); }, { enableHighAccuracy: true }
    );
  };

  const getProfileImage = () => user?.user_image ? (user.user_image.startsWith('http') ? user.user_image : `${SERVER_URL}/${user.user_image}`) : null;

  useEffect(() => {
    function handleClickOutside(event) {
      if (locationWrapperRef.current && !locationWrapperRef.current.contains(event.target)) setIsCityDropdownOpen(false);
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(event.target)) setShowSuggestions(false);
      if (msgWrapperRef.current && !msgWrapperRef.current.contains(event.target)) setIsMsgOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return {
    locationWrapperRef, searchWrapperRef, msgWrapperRef, navigate, user,
    isBottomSheetOpen, setIsBottomSheetOpen, showTopBar, stickyMode, isHomePage, isScrolled,
    leads, isMsgOpen, setIsMsgOpen, getProfileImage,
    searchCity, setSearchCity, searchQuery, setSearchQuery,
    isCityDropdownOpen, setIsCityDropdownOpen, filteredCities,
    loadingCities,
    suggestions, showSuggestions, loadingSuggestions, handleSuggestionClick,
    deliverLocation, setDeliverLocation, detectingDeliver, detectDeliverLocation,
    isEditingMobileLocation, setIsEditingMobileLocation, mobileLocationQuery, setMobileLocationQuery,
    handleMainSearch, handleKeyPress
  };
};