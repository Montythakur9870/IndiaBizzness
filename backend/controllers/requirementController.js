const Requirement = require('../models/requirementModel');
const sendEmail = require('../utils/sendEmail');

// --- PROFESSIONAL EMAIL TEMPLATE GENERATOR ---
const generateEmailTemplate = (data, isForSeller = false) => {
    return `
    <div style="font-family: 'Arial', sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #2F3293; padding: 20px; text-align: center;">
            <h2 style="color: #ffffff; margin: 0;">${isForSeller ? 'New Business Lead!' : 'New Requirement Received'}</h2>
            <p style="color: #FF9F43; font-size: 14px; margin-top: 5px;">IndiaBizzness Alert</p>
        </div>

        <div style="padding: 20px; background-color: #ffffff;">
            <p style="font-size: 16px; color: #333;">
                ${isForSeller 
                    ? `Hello Partner, <br>A new buyer is looking for products you sell. Act fast to close the deal!` 
                    : `Hello Admin, <br>A new requirement has been posted on the platform.`}
            </p>

            <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px;">
                <tr style="background-color: #f9f9f9;">
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; width: 40%;">Product Name</td>
                    <td style="padding: 10px; border: 1px solid #ddd; color: #2F3293; font-weight: bold;">${data.productName}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Buyer Name</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${data.name}</td>
                </tr>
                <tr style="background-color: #f9f9f9;">
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">City / Location</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${data.city}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Mobile</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${data.mobile}</td>
                </tr>
                <tr style="background-color: #f9f9f9;">
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Email</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${data.email || 'N/A'}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Message</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${data.message}</td>
                </tr>
            </table>

            <div style="text-align: center; margin-top: 30px;">
                <a href="https://indiabizzness.com/dashboard/leads" style="background-color: #ff6a00; color: #ffffff; text-decoration: none; padding: 12px 25px; border-radius: 5px; font-weight: bold; font-size: 16px;">View Full Details</a>
            </div>
        </div>

        <div style="background-color: #f1f1f1; padding: 15px; text-align: center; font-size: 12px; color: #666;">
            <p>&copy; ${new Date().getFullYear()} IndiaBizzness. All rights reserved.</p>
            <p>Note: This is an automated email. Please do not reply directly.</p>
        </div>
    </div>
    `;
};

// =================================================
// 1. POST REQUIREMENT API
// =================================================
exports.postRequirement = async (req, res) => {
    try {
        const { 
            productName, name, email, mobile, city, message, 
            categoryId, subCategoryId, productId, isDirect 
        } = req.body;

        console.log(`\n--- NEW LEAD: ${productName} (${city}) ---`);

        // 1. Save to Requirements Table (Master Table)
        const userId = req.user ? req.user.id : null;
        const requirementId = await Requirement.create({
            sender_user_id: userId,
            sender_name: name,
            sender_mobile: mobile,
            sender_email: email,
            sender_city: city,
            message: `${productName} - ${message}`,
            category_id: categoryId || null,
            sub_category_id: subCategoryId || null,
            product_id: productId || null,
            is_direct_enquiry: isDirect || false
        });

        console.log(`✅ Saved ID: ${requirementId}`);

        // 2. Find Targets (Sellers)
        const targetSellerIds = await Requirement.findTargetSellers(subCategoryId, productId);
        console.log(`🔎 Potential Sellers Found: ${targetSellerIds.length}`);

        if (targetSellerIds.length > 0) {
            
            // 3. Get Plan Details & Filter
            const sellerDetails = await Requirement.getEligibleSellers(targetSellerIds);
            
            // NOTE: Agar aap chahte hain ki sabko jaye (chahe plan expired ho), 
            // to is filter ko thoda lenient bana sakte hain.
            // Abhi ke liye standard logic:
            const eligibleSellers = sellerDetails.filter(seller => {
                // Agar Unlimited (-1) hai ya limit bachi hai
                const hasBalance = seller.lead_limit === -1 || seller.leads_consumed < seller.lead_limit;
                
                // Expiry Check (Agar date null hai to assume Active for testing, else check date)
                const isActive = !seller.plan_expiry_date || new Date(seller.plan_expiry_date) > new Date();

                if(hasBalance && isActive) return true;
                
                console.log(`❌ Skipped Seller ${seller.name} (Limit: ${seller.lead_limit}, Expired: ${!isActive})`);
                return false;
            });

            console.log(`🎯 Final Eligible Sellers: ${eligibleSellers.length}`);

            // 4. Distribute & Email Sellers
            if (eligibleSellers.length > 0) {
                // A. DB Entry (Taaki Dashboard me dikhe)
                await Requirement.distributeLeads(requirementId, eligibleSellers);
                
                // B. Email Loop (For Sellers)
                const sellerHtml = generateEmailTemplate(req.body, true);
                
                eligibleSellers.forEach(async (seller) => {
                    if(seller.email) {
                        console.log(`📧 Sending email to Seller: ${seller.email}`);
                        await sendEmail(seller.email, `New Lead for ${productName}`, sellerHtml);
                    }
                });
            }
        } else {
            console.log("⚠️ No Sellers mapped to this Category/Product.");
        }

        // 5. Email to Admin (Always)
        const adminHtml = generateEmailTemplate(req.body, false);
        const adminEmail = process.env.ADMIN_EMAIL || 'montythakur12345679@gmail.com'; // Fallback
        
        console.log(`📧 Sending email to Admin: ${adminEmail}`);
        await sendEmail(adminEmail, `New Requirement Alert | #${requirementId}`, adminHtml);

        res.status(201).json({ success: true, message: "Requirement sent successfully!" });

    } catch (error) {
        console.error("Post Requirement Error:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ... (Baaki functions getMyLeads, getAllLeadsAdmin same rahenge)
exports.getMyLeads = async (req, res) => {
    try {
        const leads = await Requirement.getLeadsForSeller(req.user.id);
        res.json({ success: true, leads });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching leads" });
    }
};

exports.getAllLeadsAdmin = async (req, res) => {
    try {
        const leads = await Requirement.getAllLeadsAdmin();
        res.json({ success: true, leads });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching leads" });
    }
};

exports.getLeadDetailsAdmin = async (req, res) => {
    try {
        const { id } = req.params; 
        const distribution = await Requirement.getLeadDistributionDetails(id); 
        res.json({ success: true, distribution });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};