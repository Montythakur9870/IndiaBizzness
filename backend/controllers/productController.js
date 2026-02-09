const Product = require("../models/productModel");
const fs = require('fs');
const path = require('path');

// ✅ 1. GET ALL PRODUCTS (Public)
exports.getAllProducts = async (req, res) => {
  try {
    let { page, search, limit, minPrice, maxPrice, city, category, subcategory } = req.query;
    
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 20;

    const filters = {};
    if (search) filters.search = search;
    if (subcategory) filters.subcategory = subcategory;
    if (category) filters.category = category;
    if (city) filters.city = city;
    if (minPrice) filters.minPrice = minPrice;
    if (maxPrice) filters.maxPrice = maxPrice;

    const result = await Product.getAll(page, limit, filters);

    const products = result.products.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        image: p.image,
        city: p.city_name || "India",
        slug: p.slug,
        company_name: p.company_name,
        is_verified: p.is_verified,
        sub_category_name: p.sub_category_name 
    }));

    res.status(200).json({
      success: true,
      products: products,
      pagination: {
        currentPage: page,
        limit: limit,
        totalProducts: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    console.error("Controller Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✅ 2. GET SINGLE PRODUCT
exports.getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const product = await Product.findBySlugOrId(slug);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product Not Found" });
    }

    const formattedProduct = {
        ...product,
        name: product.name,
        seller_name: product.name, // Or product.seller_name if available
        city: product.city_name || "India",
        description: product.description,
        feature: product.feature,
        sub_category_name: product.sub_category_name
    };

    res.status(200).json({
      success: true,
      product: formattedProduct,
    });
  } catch (error) {
    console.error("Get Product Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✅ 3. SELLER PRODUCTS (OPTIMIZED FOR DASHBOARD)
exports.getMyProducts = async (req, res) => {
  try {
    const userId = req.user.id;
    let { page, limit, search } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10; 
    search = search || "";

    // 🔥 Optimized Model Call
    const result = await Product.getMyProducts(userId, page, limit, search);
    
    // Formatting
    const formattedProducts = result.products.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      price_unit: p.p_unit, // ✅ Now fetching correct unit
      image: p.image,
      stock_status: p.quantity > 0 ? "In Stock" : "Out of Stock",
      is_active: p.status === "ok",
      slug: p.slug,
      views: p.views || 0,
      // category_name removed to avoid slow JOINs
    }));

    res.status(200).json({ 
        success: true, 
        products: formattedProducts,
        pagination: {
            currentPage: page,
            limit: limit,
            totalItems: result.total,
            totalPages: Math.ceil(result.total / limit)
        }
    });
  } catch (error) {
    console.error("My Products Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✅ 4. ADMIN PRODUCTS
exports.getAllProductsAdmin = async (req, res) => {
  try {
    let { page, search, status, category, limit, sort } = req.query;
    
    const finalStatus = status || category || "all";
    page = parseInt(page) || 1;
    const limitVal = parseInt(limit) || 20; 
    const sortOrder = sort || 'desc';

    const result = await Product.getAdminAll(page, limitVal, search, finalStatus, sortOrder);
    
    const products = result.products.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      image: p.image,
      city: p.city_name || "India",
      company_name: p.company_name,
      seller_name: p.seller_name, 
      seller_id: p.seller_id,
      is_active: p.status === "ok" ? 1 : 0,
      is_top_deal: p.is_top_deal, 
      is_verified: p.is_verified,
      slug: p.slug,
    }));

    res.status(200).json({ 
        success: true, 
        products: products, 
        pagination: { 
            currentPage: page, 
            limit: limitVal, 
            totalPages: Math.ceil(result.total / limitVal), 
            totalProducts: result.total 
        } 
    });
  } catch (error) {
    console.error("Admin Product Fetch Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✅ ADD PRODUCT
exports.addProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const imageFiles = req.files["images"] || [];
    const brochureFile = req.files["brochure"] ? req.files["brochure"][0] : null;

    let mainImage = null;
    let galleryImages = [];

    if (imageFiles.length > 0) {
        mainImage = `product/${imageFiles[0].filename}`; 
        galleryImages = imageFiles.map((f) => `product/${f.filename}`);
    }

    const brochurePath = brochureFile ? `brochures/${brochureFile.filename}` : null;

    const productData = { 
        user_id: userId, 
        image: mainImage, 
        gallery_images: galleryImages, 
        brochure_path: brochurePath, 
        ...req.body 
    };
    
    await Product.create(productData);
    res.status(201).json({ success: true, message: "Product Added Successfully" });
  } catch (error) {
    console.error("Add Product Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ TOGGLE TOP DEAL
exports.toggleTopDeal = async (req, res) => {
    try {
        const { id } = req.params;
        const { is_top_deal } = req.body;
        await Product.update(id, { is_top_deal });
        res.json({ success: true, message: "Top Deal Status Updated" });
    } catch (error) {
        console.error("Toggle Top Deal Error:", error);
        res.status(500).json({ success: false, message: "Toggle Failed" });
    }
};

// ✅ VERIFY PRODUCT
exports.verifyProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { is_verified } = req.body;
        await Product.update(id, { is_verified });
        res.json({ success: true, message: "Verification Status Updated" });
    } catch (error) {
        console.error("Verify Error:", error);
        res.status(500).json({ success: false, message: "Verification Failed" });
    }
};

// ✅ UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let updateData = { ...req.body };

    const oldProduct = await Product.findBySlugOrId(id);
    if (!oldProduct) return res.status(404).json({ success: false, message: "Product not found" });

    let finalGallery = [];
    if (req.body.existing_images) { 
        try { finalGallery = JSON.parse(req.body.existing_images); } catch (e) { finalGallery = []; } 
    }

    if (req.files && req.files["images"] && req.files["images"].length > 0) {
        const newPaths = req.files["images"].map(f => `product/${f.filename}`);
        finalGallery = [...finalGallery, ...newPaths];
        updateData.image = newPaths[0];
        updateData.gallery_images = JSON.stringify(finalGallery);

        if (oldProduct.image && !finalGallery.includes(oldProduct.image)) {
            const oldImagePath = path.join(__dirname, '..', 'uploads', oldProduct.image);
            if (fs.existsSync(oldImagePath)) fs.unlink(oldImagePath, () => {});
        }
    } else {
        if (finalGallery.length > 0) {
             updateData.image = finalGallery[0];
             updateData.gallery_images = JSON.stringify(finalGallery);
        } else if (req.body.existing_images) {
             updateData.image = null;
             updateData.gallery_images = JSON.stringify([]);
        }
    }

    if (req.files && req.files["brochure"]) { 
        updateData.brochure_path = `brochures/${req.files["brochure"][0].filename}`;
        if (oldProduct.brochure_path) {
             const oldBrochurePath = path.join(__dirname, '..', 'uploads', oldProduct.brochure_path);
             if (fs.existsSync(oldBrochurePath)) fs.unlinkSync(oldBrochurePath);
        }
    } else if (req.body.remove_brochure === "true") {
        updateData.brochure_path = null;
        if (oldProduct.brochure_path) {
             const oldBrochurePath = path.join(__dirname, '..', 'uploads', oldProduct.brochure_path);
             if (fs.existsSync(oldBrochurePath)) fs.unlinkSync(oldBrochurePath);
        }
    }

    await Product.update(oldProduct.id, updateData, oldProduct);
    res.json({ success: true, message: "Updated Successfully" });

  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ success: false, message: "Update Failed" });
  }
};

// ✅ DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await Product.findBySlugOrId(id);
    
    if(product && product.image) {
         const imagePath = path.join(__dirname, '..', 'uploads', product.image);
         if (fs.existsSync(imagePath)) fs.unlink(imagePath, () => {});
    }

    if(product && product.gallery_images) {
        try {
            const gallery = JSON.parse(product.gallery_images);
            gallery.forEach(img => {
                const gPath = path.join(__dirname, '..', 'uploads', img);
                if (fs.existsSync(gPath)) fs.unlink(gPath, () => {});
            });
        } catch(e) {}
    }

    await Product.delete(id);
    res.json({ success: true, message: "Deleted Successfully" });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ success: false, message: "Delete Failed" });
  }
};

// ✅ GET TOP DEALS CONTROLLER
exports.getTopDeals = async (req, res) => {
  try {
    const limit = 10; 
    const products = await Product.getTopDeals(limit);
    const formattedProducts = products.map(p => ({
        ...p,
        city: p.city_name || "India",
    }));

    res.status(200).json({
      success: true,
      count: products.length,
      products: formattedProducts
    });

  } catch (error) {
    console.error("Top Deals Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};