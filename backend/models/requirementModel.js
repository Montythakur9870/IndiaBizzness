const db = require('../config/db');

class Requirement {
    
    // --- 1. SAVE REQUIREMENT ---
    static async create(data) {
        const {
            sender_user_id, sender_name, sender_mobile, sender_email, sender_city,
            message, category_id, sub_category_id, product_id, is_direct_enquiry
        } = data;

        const sql = `
            INSERT INTO requirements 
            (sender_user_id, sender_name, sender_mobile, sender_email, sender_city, 
             message, category_id, sub_category_id, product_id, is_direct_enquiry, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Approved', NOW())
        `;
        
        const [result] = await db.execute(sql, [
            sender_user_id || null, sender_name, sender_mobile, sender_email, sender_city,
            message, category_id, sub_category_id, product_id, is_direct_enquiry ? 1 : 0
        ]);
        return result.insertId; 
    }

    // --- 2. FIND TARGET SELLERS (Corrected Table & Columns) ---
    static async findTargetSellers(subCategoryId, productId = null) {
        let sql;
        let params;

        // 👇👇 YAHAN FIX KIYA HAI 👇👇
        // Table Name: 'sell_prd'
        // SubCategory Column: 'cat' (Based on your screenshot data '506')
        // Active Status: 'is_active'
        
        if (productId) {
            // Case A: Direct Product Enquiry -> Sirf Product Owner
            sql = `SELECT user_id as seller_id FROM sell_prd WHERE id = ?`; 
            params = [productId];
        } else {
            // Case B: General Enquiry -> Sellers in SubCategory
            // Hum 'cat' column use kar rahe hain kyunki frontend se ID aa rahi hai
            sql = `SELECT DISTINCT user_id as seller_id FROM sell_prd WHERE cat = ? AND is_active = 1`;
            params = [subCategoryId];
        }

        try {
            const [rows] = await db.execute(sql, params);
            return rows.map(row => row.seller_id);
        } catch (error) {
            console.error("❌ DB Error in findTargetSellers:", error.sqlMessage);
            return []; // Error aane par empty array return karega (Crash nahi hoga)
        }
    }

    // --- 3. GET ELIGIBLE SELLERS (Plan Check) ---
    static async getEligibleSellers(sellerIds) {
        if (sellerIds.length === 0) return [];

        const ids = sellerIds.join(',');
        
        // Registration aur Plans table join kar rahe hain
        const sql = `
            SELECT r.registration_id, r.name, r.email, r.leads_consumed, r.plan_expiry_date, 
                   p.lead_limit
            FROM registration r
            LEFT JOIN plans p ON r.plan_id = p.id
            WHERE r.registration_id IN (${ids}) 
            AND r.is_verified = 1
        `;
        
        try {
            const [rows] = await db.execute(sql);
            return rows;
        } catch (error) {
            console.error("❌ DB Error in getEligibleSellers:", error.sqlMessage);
            return [];
        }
    }

    // --- 4. DISTRIBUTE LEADS ---
    static async distributeLeads(requirementId, sellerList) {
        if (sellerList.length === 0) return;

        // A. Insert into Leads Table
        const values = sellerList.map(seller => [requirementId, seller.registration_id, 0]);
        await db.query(`INSERT INTO leads (requirement_id, seller_id, is_read) VALUES ?`, [values]);

        // B. Update Usage (+1)
        const ids = sellerList.map(s => s.registration_id);
        await db.query(`UPDATE registration SET leads_consumed = leads_consumed + 1 WHERE registration_id IN (?)`, [ids]);
    }

    // --- 5. GET SELLER LEADS ---
    static async getLeadsForSeller(sellerId) {
        const sql = `
            SELECT l.id as lead_id, l.is_read, l.assigned_at,
                   r.sender_name, r.sender_mobile, r.sender_email, r.sender_city, r.message,
                   r.is_direct_enquiry, r.category_id, r.product_id
            FROM leads l
            JOIN requirements r ON l.requirement_id = r.id
            WHERE l.seller_id = ?
            ORDER BY l.assigned_at DESC
        `;
        const [rows] = await db.execute(sql, [sellerId]);
        return rows;
    }

    // --- 6. GET ADMIN LEADS ---
    static async getAllLeadsAdmin() {
        const sql = `
            SELECT r.*, COUNT(l.id) as distributed_count 
            FROM requirements r
            LEFT JOIN leads l ON r.id = l.requirement_id
            GROUP BY r.id
            ORDER BY r.created_at DESC
        `;
        const [rows] = await db.execute(sql);
        return rows;
    }

    static async getLeadDistributionDetails(requirementId) {
        const sql = `
            SELECT l.id as lead_id, l.is_read, l.assigned_at,
                   s.name as seller_name, s.company_name, s.email, s.phno, s.city
            FROM leads l
            JOIN registration s ON l.seller_id = s.registration_id
            WHERE l.requirement_id = ?
            ORDER BY l.assigned_at DESC
        `;
        const [rows] = await db.execute(sql, [requirementId]);
        return rows;
    }
}

module.exports = Requirement;