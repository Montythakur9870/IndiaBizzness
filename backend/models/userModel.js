const db = require('../config/db');

class User {

  static async findByEmail(email) {
    const [rows] = await db.execute('SELECT * FROM registration WHERE email = ?', [email]);
    return rows[0];
  }

  // 2. Find by Phone
  static async findByPhone(phone) {
    const [rows] = await db.execute('SELECT * FROM registration WHERE phno = ?', [phone]);
    return rows[0];
  }

  static async findById(id) {
    const query = `
      SELECT u.registration_id as id, 
             u.name, 
             u.email, 
             u.phno,                -- ✅ Direct Column Name
             u.alt_phone,  
             u.alt_email,  
             u.company_name, 
             u.business_category, 
             u.city, 
             u.state, 
             u.country,
             u.address,
             u.pin as pincode,
             
             u.office_address, 
             u.office_state, 
             u.office_city, 
             u.office_pincode, 
             
             u.gst_number,
             u.website,
             u.description,       
             u.record_date,         -- ✅ Direct Column Name
             
             u.main_products, 
             u.image, 
             u.is_verified,
             u.role,
             u.profile_score,
             p.tier as plan_name
      FROM registration u
      LEFT JOIN plans p ON u.plan_id = p.id
      WHERE u.registration_id = ?
    `;
    const [rows] = await db.execute(query, [id]);
    return rows[0];
  }

  // ✅ 4. Update Profile
  static async updateProfile(id, data) {
    const fields = [];
    const values = [];
    
    // Database Column : Frontend Value
    const columnMapping = {
        'name': data.name,
        'phno': data.phone,               // ✅ Maps 'phone' from frontend to 'phno' in DB
        'alt_phone': data.alt_phone,
        'alt_email': data.alt_email,
        'company_name': data.company_name,
        'business_category': data.business_category,
        'gst_number': data.gst_number,
        'website': data.website,
        'main_products': data.main_products,
        'description': data.description,
        'record_date': data.date,         // ✅ Maps 'date' from frontend to 'record_date' in DB
        
        'address': data.address,
        'city': data.city,
        'state': data.state,
        'country': data.country,
        'pin': data.pincode,

        'office_address': data.office_address,
        'office_state': data.office_state,
        'office_city': data.office_city,
        'office_pincode': data.office_pincode,
        'image': data.image
    };

    Object.keys(columnMapping).forEach(col => {
      if (columnMapping[col] !== undefined) {
        fields.push(`${col} = ?`);
        values.push(columnMapping[col]);
      }
    });

    if (fields.length === 0) return null;

    values.push(id);
    return db.execute(`UPDATE registration SET ${fields.join(', ')} WHERE registration_id = ?`, values);
  }




  static async create(userData) {
    const { name, email, phone, password, emailOtp, mobileOtp, otpExpires } = userData;
    const sql = `
      INSERT INTO registration 
      (name, email, phno, passwd, otp, mobile_otp, otp_expires, mobile_otp_expires, is_verified, is_mobile_verified, plan_id, T_stamp, company_name, country) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1, NOW(), '', 'India')
    `;
    return db.execute(sql, [name, email, phone, password, emailOtp, mobileOtp, otpExpires, otpExpires]);
  }

  static async updateForReRegister(email, userData) {
     const { name, phone, password, emailOtp, mobileOtp, otpExpires } = userData;
     const sql = `
        UPDATE registration 
        SET name=?, phno=?, passwd=?, otp=?, mobile_otp=?, otp_expires=?, mobile_otp_expires=?, T_stamp=NOW() 
        WHERE email=?
     `;
     return db.execute(sql, [name, phone, password, emailOtp, mobileOtp, otpExpires, otpExpires, email]);
  }


  static async verifyEmail(email) {
    return db.execute('UPDATE registration SET is_verified = 1, otp = NULL WHERE email = ?', [email]);
  }

  static async verifyMobile(phone) {
    return db.execute('UPDATE registration SET is_mobile_verified = 1, mobile_otp = NULL WHERE phno = ?', [phone]);
  }

  static async updateOtp(identifier, otp, expires, type = 'email') {
    if (type === 'mobile') {
        return db.execute('UPDATE registration SET mobile_otp = ?, mobile_otp_expires = ? WHERE phno = ?', [otp, expires, identifier]);
    } else {
        return db.execute('UPDATE registration SET otp = ?, otp_expires = ? WHERE email = ?', [otp, expires, identifier]);
    }
  }


  static async updatePassword(identifier, hashedPassword) {
    if (isNaN(identifier)) {
        return db.execute('UPDATE registration SET passwd = ?, otp = NULL, otp_expires = NULL WHERE email = ?', [hashedPassword, identifier]);
    } else {
        return db.execute('UPDATE registration SET passwd = ? WHERE registration_id = ?', [hashedPassword, identifier]);
    }
  }


  // Updated to handle Expiry Date and Reset Leads
  static async assignPlan(userId, planId, expiryDate) {
    return db.execute(
      `UPDATE registration 
       SET plan_id = ?, 
           plan_start_date = NOW(), 
           plan_expiry_date = ?, 
           leads_consumed = 0 
       WHERE registration_id = ?`,
      [planId, expiryDate, userId]
    );
  }

  static async delete(id) {
    return db.execute('DELETE FROM registration WHERE registration_id = ?', [id]);
  }

  // ==================================================
  //                 ADMIN LIST
  // ==================================================
  static async getAllUsers(page, limit, search, role) {
    const offset = (page - 1) * limit;
    let sql = `
        SELECT registration_id as id, name, email, phno as phone, company_name, is_verified, is_mobile_verified, plan_id 
        FROM registration 
        WHERE 1=1
    `;
    const params = [];

    if (search) {
        sql += ` AND (name LIKE ? OR email LIKE ? OR phno LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Role filter (optional)
    if (role && role !== 'all') {
        sql += ` AND role = ?`;
        params.push(role);
    }

    sql += ` ORDER BY registration_id DESC LIMIT ? OFFSET ?`;
    params.push(Number(limit), Number(offset));

    const [users] = await db.execute(sql, params);

    let countSql = `SELECT COUNT(*) as total FROM registration WHERE 1=1`;
    const countParams = [];
    if (search) {
        countSql += ` AND (name LIKE ? OR email LIKE ? OR phno LIKE ?)`;
        countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (role && role !== 'all') {
        countSql += ` AND role = ?`;
        countParams.push(role);
    }
    const [countRows] = await db.execute(countSql, countParams);

    return { users, total: countRows[0].total };
  }
}

module.exports = User;