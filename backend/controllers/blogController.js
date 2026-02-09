const Blog = require('../models/blogModel');
const fs = require('fs');
const path = require('path');

// Helper to make slug
const createSlug = (title) => {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, '') // Remove invalid chars
        .replace(/\s+/g, '-')         // Replace spaces with -
        .replace(/-+/g, '-');         // Remove duplicate -
};

// --- 1. ADD BLOG ---
exports.addBlog = async (req, res) => {
    try {
        const { 
            category_id, title, slug, slider, comment, displayflag, 
            page_title, meta_keywords, meta_description, meta_content, canonical_url 
        } = req.body;

        if (!title) {
            return res.status(400).json({ success: false, message: "Title is required" });
        }

        // Image Handling
        let imagePath = '';
        if (req.file) {
            imagePath = req.file.path.replace(/\\/g, "/");
        } else {
            return res.status(400).json({ success: false, message: "Blog Image is required" });
        }

        // Auto Generate Slug if not provided
        const finalSlug = slug ? createSlug(slug) : createSlug(title);

        const blogData = {
            category_id,
            title,
            slug: finalSlug,
            image: imagePath,
            slider: slider || '',
            comment,
            displayflag,
            page_title,
            meta_keywords,
            meta_description,
            meta_content,
            canonical_url
        };

        await Blog.create(blogData);
        res.status(201).json({ success: true, message: "Blog Created Successfully" });

    } catch (error) {
        console.error("Error adding blog:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// --- 2. GET ALL BLOGS ---
exports.getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.getAll();
        res.status(200).json({ success: true, blogs });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// --- 3. GET BLOG BY ID ---
exports.getBlogById = async (req, res) => {
    try {
        const blog = await Blog.getById(req.params.id);
        if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });
        res.status(200).json({ success: true, blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// --- 4. UPDATE BLOG ---
exports.updateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            category_id, title, slug, slider, comment, displayflag, 
            page_title, meta_keywords, meta_description, meta_content, canonical_url 
        } = req.body;

        const oldBlog = await Blog.getById(id);
        if (!oldBlog) return res.status(404).json({ success: false, message: "Blog not found" });

        // Handle Image Update
        let imagePath = oldBlog.image;
        if (req.file) {
            imagePath = req.file.path.replace(/\\/g, "/");
            // Optional: Delete old image
            // const oldFullPath = path.join(__dirname, '..', '..', oldBlog.image);
            // if (fs.existsSync(oldFullPath)) fs.unlinkSync(oldFullPath);
        }

        const finalSlug = slug ? createSlug(slug) : oldBlog.slug;

        const updateData = {
            category_id: category_id || oldBlog.category_id,
            title: title || oldBlog.title,
            slug: finalSlug,
            image: imagePath,
            slider: slider !== undefined ? slider : oldBlog.slider,
            comment: comment !== undefined ? comment : oldBlog.comment,
            displayflag: displayflag !== undefined ? displayflag : oldBlog.displayflag,
            page_title: page_title !== undefined ? page_title : oldBlog.page_title,
            meta_keywords: meta_keywords !== undefined ? meta_keywords : oldBlog.meta_keywords,
            meta_description: meta_description !== undefined ? meta_description : oldBlog.meta_description,
            meta_content: meta_content !== undefined ? meta_content : oldBlog.meta_content,
            canonical_url: canonical_url !== undefined ? canonical_url : oldBlog.canonical_url
        };

        await Blog.update(id, updateData);
        res.json({ success: true, message: "Blog Updated Successfully" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Update Failed" });
    }
};

// --- 5. DELETE BLOG ---
exports.deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const blog = await Blog.getById(id);

        if (blog) {
            await Blog.delete(id);
            // Delete image file
            const imagePath = path.join(__dirname, '..', '..', blog.image);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }
        res.json({ success: true, message: "Blog Deleted Successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Delete Failed" });
    }
};

exports.getBlogBySlug = async (req, res) => {
    try {
        const blog = await Blog.getBySlug(req.params.slug);
        if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });
        res.status(200).json({ success: true, blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};