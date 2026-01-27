const db = require('../config/db');

class User {

  // ==================================================
  //                FIND USER METHODS
  // ==================================================

  // 1. Find by Email (Login aur Register check ke liye)
  static async findByEmail(email) {
    // Old DB me 'user_id' ya 'email' column hai. Hum '*' le rahe hain taaki 'passwd' mile.
    const [rows] = await db.execute('SELECT * FROM registration WHERE email = ?', [email]);
    return rows[0];
  }

  // 2. Find by ID (Profile aur Dashboard ke liye)
  static async findById(id) {
    // Yahan hum Database ke columns ko Frontend friendly naamon me convert kar rahe hain
    // registration_id -> id
    // phno -> phone
    // passwd ko select nahi karenge security ke liye
    const query = `
      SELECT u.registration_id as id, 
             u.name, 
             u.email, 
             u.phno as phone, 
             u.company_name, 
             u.city, 
             u.state, 
             u.address,
             u.pin as pincode,
             u.gst_number,
             u.website,
             u.det as description,
             u.is_verified,
             u.role,
             p.tier as plan_name,          
             p.product_limit, 
             p.lead_limit
      FROM registration u
      LEFT JOIN membership_plan p ON u.plan_id = p.id
      WHERE u.registration_id = ?
    `;
    const [rows] = await db.execute(query, [id]);
    return rows[0];
  }

  // ==================================================
  //              USER CREATION & REGISTRATION
  // ==================================================

  // 3. Create User (OTP ke sath Naya Registration)
  static async create(userData) {
    const { name, email, phone, password, otp, otpExpires } = userData;

    // Mapping: phone -> phno, password -> passwd
    const sql = `
      INSERT INTO registration 
      (name, email, phno, passwd, otp, otp_expires, is_verified, plan_id, T_stamp, company_name) 
      VALUES (?, ?, ?, ?, ?, ?, 0, 1, NOW(), '')
    `;
    
    return db.execute(sql, [name, email, phone, password, otp, otpExpires]);
  }

  // 4. Re-Register (Agar user verify nahi hua tha)
  static async updateForReRegister(email, userData) {
     const { name, phone, password, otp, otpExpires } = userData;
     const sql = `
        UPDATE registration 
        SET name=?, phno=?, passwd=?, otp=?, otp_expires=?, T_stamp=NOW() 
        WHERE email=?
     `;
     return db.execute(sql, [name, phone, password, otp, otpExpires, email]);
  }

  // ==================================================
  //                 AUTH UTILITIES
  // ==================================================

  // 5. Verify User
  static async verifyUser(email) {
    return db.execute(
      'UPDATE registration SET is_verified = 1, otp = NULL, otp_expires = NULL WHERE email = ?', 
      [email]
    );
  }

  // 6. Update OTP
  static async updateOtp(email, otp, expires) {
    return db.execute(
      'UPDATE registration SET otp = ?, otp_expires = ? WHERE email = ?', 
      [otp, expires, email]
    );
  }

  // 7. Update Password (Reset ya Upgrade ke liye)
  static async updatePassword(identifier, hashedPassword) {
    // Agar number hai to ID hai, string hai to Email hai
    if (isNaN(identifier)) {
        // Email based (Forgot Password)
        return db.execute(
            'UPDATE registration SET passwd = ?, otp = NULL, otp_expires = NULL WHERE email = ?', 
            [hashedPassword, identifier]
        );
    } else {
        // ID based (Legacy Upgrade)
        return db.execute(
            'UPDATE registration SET passwd = ? WHERE registration_id = ?', 
            [hashedPassword, identifier]
        );
    }
  }

  // ==================================================
  //              MEMBERSHIP / PLANS
  // ==================================================

  static async assignPlan(userId, planId) {
    return db.execute(
      `UPDATE registration SET plan_id = ? WHERE registration_id = ?`,
      [planId, userId]
    );
  }

  // ==================================================
  //                 PROFILE UPDATES
  // ==================================================

  static async updateProfile(id, data) {
    const fields = [];
    const values = [];

    // Frontend fields ko DB columns se map karna
    const columnMapping = {
        'name': 'name',
        'phone': 'phno',
        'company_name': 'company_name',
        'city': 'city',
        'state': 'state',
        'address': 'address',
        'pincode': 'pin', 
        'gst_number': 'gst_number',
        'website': 'website',
        'description': 'det',
        'alt_phone': 'mobile_alt', // Agar column hai to
        'alt_email': 'email_alt'   // Agar column hai to
    };

    Object.keys(data).forEach(key => {
      if (columnMapping[key] && data[key] !== undefined) {
        fields.push(`${columnMapping[key]} = ?`);
        values.push(data[key]);
      }
    });

    if (fields.length === 0) return null;

    values.push(id);
    const query = `UPDATE registration SET ${fields.join(', ')} WHERE registration_id = ?`;
    return db.execute(query, values);
  }

  static async delete(id) {
    return db.execute('DELETE FROM registration WHERE registration_id = ?', [id]);
  }

  // ==================================================
  //              ADMIN FUNCTIONS
  // ==================================================

  static async getAllUsers(page, limit, search, role) {
    const offset = (page - 1) * limit;
    let sql = `
        SELECT registration_id as id, name, email, phno as phone, company_name, is_verified 
        FROM registration 
        WHERE 1=1
    `;
    const params = [];

    if (search) {
        sql += ` AND (name LIKE ? OR email LIKE ? OR phno LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ` ORDER BY registration_id DESC LIMIT ? OFFSET ?`;
    params.push(Number(limit), Number(offset));

    const [users] = await db.execute(sql, params);

    // Count Total
    let countSql = `SELECT COUNT(*) as total FROM registration WHERE 1=1`;
    const countParams = [];
    if (search) {
        countSql += ` AND (name LIKE ? OR email LIKE ? OR phno LIKE ?)`;
        countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    const [countRows] = await db.execute(countSql, countParams);

    return { users, total: countRows[0].total };
  }
}

module.exports = User;