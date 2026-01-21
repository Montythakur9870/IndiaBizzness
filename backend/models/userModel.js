const db = require('../config/db');

class User {
  static async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  // --- 1. CREATE USER (Updated with Seller Fields) ---
  static async create(userData) {
    const { 
        name, email, phone, password, isSeller, otp, otpExpires,
        // Seller Fields
        companyName, gstNumber, street, city, state, pincode, website, establishmentYear 
    } = userData;

    // Default ranking logic based on free plan
    const rankingScore = 0; 
    const membershipType = 'free';

    return db.query(
      `INSERT INTO users 
      (name, email, phone, password, is_seller, otp, otp_expires, is_verified, 
       company_name, gst_number, street, city, state, pincode, website, establishment_year, ranking_score, membership_type) 
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, email, phone, password, isSeller, otp, otpExpires,
        companyName || null, gstNumber || null, street || null, city || null, state || null, pincode || null, website || null, establishmentYear || null, rankingScore, membershipType
      ]
    );
  }

  // --- 2. UPDATE FOR RE-REGISTER ---
  static async updateForReRegister(email, userData) {
     const { name, phone, password, isSeller, otp, otpExpires, companyName } = userData;
     return db.query(
      'UPDATE users SET name=?, phone=?, password=?, is_seller=?, otp=?, otp_expires=?, company_name=? WHERE email=?',
      [name, phone, password, isSeller, otp, otpExpires, companyName, email]
    );
  }

  // --- 3. GET ALL USERS (For Admin - Pagination & Search) ---
  static async getAllUsers(page = 1, limit = 10, search = '', role = '') {
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM users WHERE 1=1';
    let params = [];

    if (search) {
        query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR company_name LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term, term);
    }

    if (role) {
        query += ' AND role = ?';
        params.push(role);
    }

    // Sort by ID Descending
    query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [users] = await db.query(query, params);
    
    // Count Query for Pagination
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    let countParams = [];
    
    if (search) {
        countQuery += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR company_name LIKE ?)';
        const term = `%${search}%`;
        countParams.push(term, term, term, term);
    }
    if (role) {
        countQuery += ' AND role = ?';
        countParams.push(role);
    }

    const [countResult] = await db.query(countQuery, countParams);

    return { users, total: countResult[0].total };
  }

  // --- 4. UPDATE USER (Admin Control) ---
  static async updateUser(id, data) {
    // Dynamic Query Builder
    const fields = [];
    const values = [];

    Object.keys(data).forEach(key => {
        // Map frontend camelCase to DB snake_case
        const dbKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        fields.push(`${dbKey} = ?`);
        values.push(data[key]);
    });

    values.push(id);
    const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    
    return db.query(query, values);
  }

  // --- Existing Methods ---
  static async verifyUser(email) {
    return db.query('UPDATE users SET is_verified = 1, otp = NULL, otp_expires = NULL WHERE email = ?', [email]);
  }
  static async updateOtp(email, otp, expires) {
    return db.query('UPDATE users SET otp = ?, otp_expires = ? WHERE email = ?', [otp, expires, email]);
  }
  static async updatePassword(email, hashedPassword) {
    return db.query('UPDATE users SET password = ?, otp = NULL, otp_expires = NULL WHERE email = ?', [hashedPassword, email]);
  }
  static async delete(id) {
    return db.query('DELETE FROM users WHERE id = ?', [id]);
  }
}

module.exports = User;