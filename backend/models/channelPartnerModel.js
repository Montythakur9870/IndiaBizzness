const db = require('../config/db');

const createChannelPartnerTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS channel_partners (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      email VARCHAR(255) NOT NULL,
      company_name VARCHAR(255),
      address TEXT,
      contact_person VARCHAR(255),
      contact_mobile VARCHAR(20), -- Contact Person ka Mobile Number
      city_representation VARCHAR(255),
      present_activity TEXT,
      experience TEXT,
      status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `;

  try {
    await db.query(query);
    console.log("✅ Channel Partners Table Synced");
  } catch (error) {
    console.error("❌ Error creating Channel Partners table:", error);
  }
};

module.exports = createChannelPartnerTable;