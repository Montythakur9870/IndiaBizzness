const Country = require('../models/countryModel');
const State = require('../models/stateModel');
const City = require('../models/cityModel');

// Helper: Slug Generator
const generateSlug = (text) => text.toString().toLowerCase()
    .replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');

// ================= CACHING VARIABLES =================
let cachedCities = null;       // Data store karega
let lastCacheTime = 0;         // Time track karega
const CACHE_DURATION = 10 * 60 * 1000; // 10 Minutes Cache

// ================= COUNTRY =================
exports.getCountries = async (req, res) => {
    try {
        const countries = await Country.getAll();
        res.json({ success: true, countries });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= STATE =================
exports.getStates = async (req, res) => {
    try {
        const { countryId } = req.params;
        const states = await State.getByCountry(countryId);
        res.json({ success: true, states });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= CITY (Normal - By State) =================
exports.getCities = async (req, res) => {
    try {
        const { stateId } = req.params;
        const cities = await City.getByState(stateId);
        res.json({ success: true, cities });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 🔥 FASTEST: GET ALL CITIES (Cached & Sorted by Product Count)
exports.getAllCities = async (req, res) => {
    try {
        // 1. Check Cache (Agar data purana nahi hai to wahi bhej do)
        const now = Date.now();
        if (cachedCities && (now - lastCacheTime < CACHE_DURATION)) {
            // console.log("🚀 Serving Cities from Cache (Instant)"); // Debugging ke liye
            return res.json({ 
                success: true, 
                count: cachedCities.length, 
                cities: cachedCities 
            });
        }

        // 2. Agar Cache nahi hai, to DB se nikalo (Heavy Query)
        const cities = await City.getAllSimple(); // Yeh model count sort karega

        // 3. Cache me save karo
        cachedCities = cities;
        lastCacheTime = now;

        res.json({ 
            success: true, 
            count: cities.length, 
            cities: cities 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= CITY (Featured / Homepage) =================
exports.getFeaturedCities = async (req, res) => {
    try {
        const cities = await City.getFeatured();
        res.json({ success: true, cities });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getCityBySlug = async (req, res) => {
    try {
        const city = await City.findBySlug(req.params.slug);
        if (!city) return res.status(404).json({ message: "City not found" });
        res.json({ success: true, city });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= ADMIN: UPDATE CITY =================
exports.updateCity = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        if (req.file) {
            updateData.image = req.file.path.replace(/\\/g, "/");
        }

        if (updateData.name && !updateData.slug) {
            updateData.slug = generateSlug(updateData.name);
        }

        await City.update(id, updateData);
        
        // Cache ko clear karo taki naya update dikhe
        cachedCities = null; 

        res.json({ success: true, message: "City Updated Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.searchCities = async (req, res) => {
    try {
        const { q } = req.query;
        const cities = await City.search(q || '');
        res.json({ success: true, cities });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};