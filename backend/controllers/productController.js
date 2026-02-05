const Product = require("../models/productModel");
const fs = require('fs');
const path = require('path');

// ✅ 1. GET ALL PRODUCTS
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

    // Data formatting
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
        seller_name: product.name,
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

// ✅ 3. SELLER PRODUCTS
exports.getMyProducts = async (req, res) => {
  try {
    const userId = req.user.id;
    const products = await Product.getMyProducts(userId);
    const formattedProducts = products.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      image: p.image,
      stock_status: p.quantity > 0 ? "In Stock" : "Out of Stock",
      is_active: p.status === "ok",
      slug: p.slug,
    }));
    res.status(200).json({ success: true, products: formattedProducts });
  } catch (error) {
    console.error("My Products Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✅ 4. ADMIN PRODUCTS
exports.getAllProductsAdmin = async (req, res) => {
  try {
    let { page, search, status, category } = req.query;
    const finalStatus = status || category || "all";
    page = parseInt(page) || 1;
    const limit = 20;
    const result = await Product.getAdminAll(page, limit, search, finalStatus);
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
      slug: p.slug,
    }));
    res.status(200).json({ success: true, products: products, pagination: { currentPage: page, totalPages: Math.ceil(result.total / limit), totalProducts: result.total } });
  } catch (error) {
    console.error("Admin Product Fetch Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✅ 1. ADD PRODUCT
exports.addProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const imageFiles = req.files["images"] || [];
    const brochureFile = req.files["brochure"] ? req.files["brochure"][0] : null;

    // 🔥 LOGIC 1: Manually adding 'product/' prefix before saving to DB
    // Multer filename deta hai: '17823...jpg'
    // Hum banayenge: 'product/17823...jpg'
    
    let mainImage = null;
    let galleryImages = [];

    if (imageFiles.length > 0) {
        mainImage = `product/${imageFiles[0].filename}`; // Prefix added
        galleryImages = imageFiles.map((f) => `product/${f.filename}`); // Prefix added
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

// ✅ 2. UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let updateData = { ...req.body };

    // 1. Fetch Old Data to get old image path
    const oldProduct = await Product.findBySlugOrId(id);
    if (!oldProduct) return res.status(404).json({ success: false, message: "Product not found" });

    // 2. Handle Gallery Images (Keep existing ones correctly)
    let finalGallery = [];
    if (req.body.existing_images) { 
        try { 
            finalGallery = JSON.parse(req.body.existing_images);
        } catch (e) { finalGallery = []; } 
    }

    // 3. Handle New Images (If Uploaded)
    if (req.files && req.files["images"] && req.files["images"].length > 0) {
        
        // A. Create new paths with 'product/' prefix
        const newPaths = req.files["images"].map(f => `product/${f.filename}`);
        finalGallery = [...finalGallery, ...newPaths];

        // B. Set New Main Image
        updateData.image = newPaths[0];
        updateData.gallery_images = JSON.stringify(finalGallery);

        // 🔥 LOGIC 2: DELETE OLD IMAGE
        if (oldProduct.image) {
            // Database mein path hai: "product/old_image.jpg"
            // File System mein path hai: "uploads/product/old_image.jpg"
            // Hum 'uploads' folder ke saath join karenge
            
            const oldImagePath = path.join(__dirname, '..', 'uploads', oldProduct.image);
            
            // File delete karein
            if (fs.existsSync(oldImagePath)) {
                fs.unlink(oldImagePath, (err) => {
                    if (err) console.error("Failed to delete old image:", err);
                    else console.log("Old image deleted:", oldImagePath);
                });
            } else {
                console.log("Old file not found on server:", oldImagePath);
            }
        }

    } else {
        // Agar nayi image nahi hai, to purani hi rakhein
        if (finalGallery.length > 0) {
             updateData.image = finalGallery[0];
             updateData.gallery_images = JSON.stringify(finalGallery);
        } else {
             // Agar user ne gallery khali kar di
             if (req.body.existing_images) {
                // Do nothing, logic handles it
             } else {
                // Agar existing_images field hi nahi aayi, matlab kuch change nahi hua image mein
                // updateData.image aur gallery ko update mat karo
                delete updateData.image;
                delete updateData.gallery_images;
             }
        }
    }

    // 4. Handle Brochure Update
    if (req.files && req.files["brochure"]) { 
        updateData.brochure_path = `brochures/${req.files["brochure"][0].filename}`;
        
        // Delete old brochure if exists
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

// ✅ 3. DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await Product.findBySlugOrId(id);
    
    // Delete Main Image
    if(product && product.image) {
         const imagePath = path.join(__dirname, '..', 'uploads', product.image);
         if (fs.existsSync(imagePath)) fs.unlink(imagePath, () => {});
    }

    // Delete Gallery Images (Optional, agar gallery clean karni ho)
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

