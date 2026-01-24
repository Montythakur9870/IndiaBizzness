const FeaturedCity = require('../models/featuredCityModel');
const fs = require('fs');
const path = require('path');

// 1. GET ALL CITIES
exports.getAllCities = async (req, res) => {
    try {
        const [cities] = await FeaturedCity.findAll(); // MySQL returns [rows, fields]
        res.status(200).json({ success: true, count: cities.length, cities });
    } catch (error) {
        console.error("Error fetching cities:", error);
        res.status(500).json({ success: false, message: "Error fetching cities" });
    }
};

// 2. GET CITY BY ID
exports.getCityById = async (req, res) => {
    try {
        const [rows] = await FeaturedCity.findById(req.params.id);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "City not found" });
        }
        res.status(200).json({ success: true, city: rows[0] });
    } catch (error) {
        console.error("Error fetching city:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// 3. ADD CITY (POST)
exports.addCity = async (req, res) => {
    try {
        const { name, priority } = req.body;
        
        if (!req.file) {
            return res.status(400).json({ success: false, message: "Image is required" });
        }

        // Image path formatting for Windows/Linux compatibility
        const imagePath = req.file.path.replace(/\\/g, "/");

        await FeaturedCity.create({
            name,
            image: imagePath,
            priority
        });

        res.status(201).json({ success: true, message: "City added successfully" });
    } catch (error) {
        console.error("Error adding city:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// 4. UPDATE CITY (PUT)
exports.updateCity = async (req, res) => {
    try {
        const cityId = req.params.id;
        const { name, priority, is_active } = req.body;
        
        // Pehle check karein city exist karti hai ya nahi
        const [existing] = await FeaturedCity.findById(cityId);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "City not found" });
        }

        let updateData = { name, priority, is_active };

        // Agar nayi image aayi hai, to purani delete karein
        if (req.file) {
            const oldImage = existing[0].image;
            if (oldImage) {
                const oldPath = path.join(__dirname, '..', '..', oldImage); // Adjust path as needed
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            updateData.image = req.file.path.replace(/\\/g, "/");
        }

        await FeaturedCity.update(cityId, updateData);
        res.status(200).json({ success: true, message: "City updated successfully" });

    } catch (error) {
        console.error("Error updating city:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// 5. DELETE CITY
exports.deleteCity = async (req, res) => {
    try {
        const cityId = req.params.id;

        // Image delete karne ke liye pehle path fetch karein
        const [existing] = await FeaturedCity.findById(cityId);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "City not found" });
        }

        const imagePath = existing[0].image;
        if (imagePath) {
            const fullPath = path.join(__dirname, '..', '..', imagePath);
            if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
        }

        await FeaturedCity.delete(cityId);
        res.status(200).json({ success: true, message: "City deleted successfully" });

    } catch (error) {
        console.error("Error deleting city:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};