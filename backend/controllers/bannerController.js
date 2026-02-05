const Banner = require('../models/bannerModel');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp'); // 🔥 New Library (Robust & Fast)

// --- ADD BANNER ---
exports.addBanner = async (req, res) => {
    try {
        
        const { priority, status } = req.body;
        if (!req.file) {
            return res.status(400).json({ success: false, message: "Image is required" });
        }
        try {
            const metadata = await sharp(req.file.path).metadata();
            if (metadata.width !== 320 || metadata.height !== 420) {
                fs.unlinkSync(req.file.path);
                
                return res.status(400).json({ 
                    success: false, 
                    message: `Invalid Size! Required: 320x420. Uploaded: ${metadata.width}x${metadata.height}` 
                });
            }

        } catch (err) {
            console.error("❌ Image Validation Failed:", err);
            if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
            
            return res.status(400).json({ success: false, message: "Invalid or Corrupt Image File" });
        }
        const imagePath = req.file.path.replace(/\\/g, "/"); 
        
        await Banner.create(imagePath, priority || 0, status || 1);
        
        res.status(201).json({ success: true, message: "Banner Added Successfully" });

    } catch (error) {
        console.error("❌ Server Error:", error);
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ success: false, message: error.message || "Server Error" });
    }
};

// --- UPDATE BANNER ---
exports.updateBanner = async (req, res) => {
    try {
        const { id } = req.params;
        const { priority, status } = req.body;

        const oldBanner = await Banner.getById(id);
        if (!oldBanner) return res.status(404).json({ success: false, message: "Banner not found" });

        let imagePath = oldBanner.image;

        // If new file uploaded
        if (req.file) {
            // Validate New Image Dimensions
            try {
                const metadata = await sharp(req.file.path).metadata();
                
                if (metadata.width !== 320 || metadata.height !== 420) {
                    fs.unlinkSync(req.file.path);
                    return res.status(400).json({ 
                        success: false, 
                        message: `Invalid Size! Required: 320x420. Uploaded: ${metadata.width}x${metadata.height}` 
                    });
                }
            } catch (err) {
                if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
                return res.status(400).json({ success: false, message: "Invalid Image File" });
            }

            imagePath = req.file.path.replace(/\\/g, "/");

            // Delete Old File
            const oldFileFullPath = path.join(__dirname, '..', '..', oldBanner.image); 
            if (fs.existsSync(oldFileFullPath)) {
                fs.unlinkSync(oldFileFullPath);
            }
        }

        await Banner.update(
            id, 
            imagePath, 
            priority !== undefined ? priority : oldBanner.priority, 
            status !== undefined ? status : oldBanner.status
        );
        
        res.json({ success: true, message: "Banner Updated Successfully" });

    } catch (error) {
        console.error(error);
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ success: false, message: "Update Failed" });
    }
};

// --- GET & DELETE REMAIN SAME ---
exports.getAllBanners = async (req, res) => {
    try {
        const banners = await Banner.getAll();
        res.status(200).json({ success: true, banners });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

exports.getBannerById = async (req, res) => {
    try {
        const banner = await Banner.getById(req.params.id);
        if (!banner) return res.status(404).json({ success: false, message: "Banner not found" });
        res.status(200).json({ success: true, banner });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

exports.deleteBanner = async (req, res) => {
    try {
        const { id } = req.params;
        const banner = await Banner.getById(id);
        
        if (banner) {
            await Banner.delete(id);
            const filePath = path.join(__dirname, '..', '..', banner.image);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
        res.json({ success: true, message: "Banner Deleted Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Delete Failed" });
    }
};