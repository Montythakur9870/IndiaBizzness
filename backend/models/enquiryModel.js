const db = require('../config/db');

class Contact {
  // Create New Contact
  static async create(data) {
    const { name, email, phone, city, company, inquiry, message } = data;
    const sql = `
      INSERT INTO contact_inquiries 
      (name, email, phone, city, company, inquiry_type, message, status, created_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, 'New', NOW())
    `;
    return db.query(sql, [name, email, phone, city, company, inquiry, message]);
  }

  // Get All Contacts (Sorted by Latest)
  static async getAll() {
    const sql = `SELECT * FROM contact_inquiries ORDER BY created_at DESC`;
    const [rows] = await db.query(sql);
    return rows;
  }

  // Get Contact By ID
  static async getById(id) {
    const sql = `SELECT * FROM contact_inquiries WHERE id = ?`;
    const [rows] = await db.query(sql, [id]);
    return rows[0];
  }

  // Update Status
  static async updateStatus(id, status) {
    const sql = `UPDATE contact_inquiries SET status = ? WHERE id = ?`;
    return db.query(sql, [status, id]);
  }

  // Delete Contact
  static async delete(id) {
    const sql = `DELETE FROM contact_inquiries WHERE id = ?`;
    return db.query(sql, [id]);
  }
}

module.exports = Contact;