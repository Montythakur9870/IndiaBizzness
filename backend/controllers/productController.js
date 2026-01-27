const Product = require("../models/productModel");
const User = require("../models/userModel");
const fs = require("fs");
const path = require("path");

const generateSlug = (text) =>
  text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");

exports.getAllProducts = async (req, res) => {
  try {
    let { page, search, limit, ...filters } = req.query; // 'limit' bhi nikalein

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 20;

    if (page < 1) page = 1;

    // Model me limit pass karein
    const result = await Product.getAll(page, limit, { search, ...filters });

    res.status(200).json({
      success: true,
      products: result.products,
      pagination: {
        currentPage: page,
        limit: limit, // Frontend ko batayein ki limit kya thi
        totalProducts: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    console.error("Controller Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getProductBySlug = async (req, res) => {
  try {
    // URL se parameter nikalein (ye 'slug' bhi ho sakta hai ya 'id')
    const { slug } = req.params;

    // Model function call karein
    const product = await Product.findBySlugOrId(slug);

    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product Not Found" });
    }

    res.status(200).json({
      success: true,
      product: product,
    });
  } catch (error) {
    console.error("Get Product Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
// ... Imports

// ✅ 1. SELLER: Get My Products
exports.getMyProducts = async (req, res) => {
  try {
    // Auth Middleware se user ID milegi
    const userId = req.user.id;

    const products = await Product.getMyProducts(userId);

    // Frontend ke liye Data Format karein
    const formattedProducts = products.map((p) => ({
      id: p.id,
      name: p.pname,
      price: p.price,
      unit: p.p_unit || "Piece",
      image: p.image, // Main Image
      images: p.gallery_images ? JSON.parse(p.gallery_images) : [], // Gallery
      category_name: p.cat, // Agar cat ID hai to JOIN lagana padega, filhal ID bhej rahe hain
      subcategory_name: p.sub_category_slug,
      stock_status: p.qnt > 0 ? "In Stock" : "Out of Stock",
      views: 0, // Agar views column nahi hai to 0
      is_active: p.prd_ok === "ok",
      slug: p.slug,
    }));

    res.status(200).json({
      success: true,
      products: formattedProducts,
    });
  } catch (error) {
    console.error("My Products Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✅ 2. ADD PRODUCT (Already Correct, bas logic samjhein)
exports.addProduct = async (req, res) => {
  try {
    // Frontend se ID bhejne ki zaroorat nahi hai.
    // Hum Token se nikalenge (Secure Method)
    const userId = req.user.id;

    const imageFiles = req.files["images"] || [];
    const brochureFile = req.files["brochure"]
      ? req.files["brochure"][0]
      : null;

    const mainImage =
      imageFiles.length > 0 ? imageFiles[0].path.replace(/\\/g, "/") : null;
    // ... (Baki code same rahega)

    await Product.create({
      user_id: userId, // Yahan User ID database me ja rahi hai
      // ... baki fields
      ...req.body,
    });

    res
      .status(201)
      .json({ success: true, message: "Product Added Successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ... (Baki Admin aur Public controllers same rahenge)

// 4. UPDATE
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let updateData = { ...req.body };

    // Files Update
    if (req.files?.["images"]) {
      updateData.image = req.files["images"][0].path.replace(/\\/g, "/");
      updateData.gallery_images = req.files["images"].map((f) =>
        f.path.replace(/\\/g, "/"),
      );
    }

    await Product.update(id, updateData);
    res.json({ success: true, message: "Updated Successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Update Failed" });
  }
};

// 5. DELETE
exports.deleteProduct = async (req, res) => {
  try {
    await Product.delete(req.params.id);
    res.json({ success: true, message: "Deleted Successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Delete Failed" });
  }
};

exports.getAllProductsAdmin = async (req, res) => {
  try {
    // Status ya Category dono ko handle karein
    let { page, search, status, category } = req.query;
    const finalStatus = status || category || "all";

    page = parseInt(page) || 1;
    const limit = 20;

    const result = await Product.getAdminAll(page, limit, search, finalStatus);

    // Map Data correctly
    const products = result.products.map((p) => ({
      id: p.id,
      name: p.pname,
      price: p.price,
      image: p.image,
      city: p.location, // sell_prd me column 'location' hai

      // 👇 Ab ye seedha sell_prd se aa rahe hain
      company_name: p.company_name,
      seller_name: p.seller_name,
      seller_id: p.seller_id,

      is_active: p.prd_ok === "ok" ? 1 : 0,
      is_verified: p.is_verified,
      slug: p.slug,
    }));

    res.status(200).json({
      success: true,
      products: products,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(result.total / limit),
        totalProducts: result.total,
      },
    });
  } catch (error) {
    console.error("Admin Product Fetch Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
