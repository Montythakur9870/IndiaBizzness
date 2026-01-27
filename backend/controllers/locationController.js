const Country = require('../models/countryModel');
const State = require('../models/stateModel');
const City = require('../models/cityModel');

// Helper: Slug Generator
const generateSlug = (text) => text.toString().toLowerCase()
    .replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');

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

// ================= CITY (Normal) =================
exports.getCities = async (req, res) => {
    try {
        const { stateId } = req.params;
        const cities = await City.getByState(stateId);
        res.json({ success: true, cities });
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

        // Image upload handling
        if (req.file) {
            updateData.image = req.file.path.replace(/\\/g, "/");
        }

        // Auto Slug Generation if name changes
        if (updateData.name && !updateData.slug) {
            updateData.slug = generateSlug(updateData.name);
        }

        await City.update(id, updateData);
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