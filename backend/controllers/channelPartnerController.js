const db = require('../config/db'); // Assuming you have a db connection file

// 1. Create (Submit Form)
exports.createChannelPartner = async (req, res) => {
    try {
        const { name, mobile, email, company_name, address, contact_person, city_representation, present_activity, experience } = req.body;
        
        const query = `INSERT INTO channel_partners (name, mobile, email, company_name, address, contact_person, city_representation, present_activity, experience) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        
        const [result] = await db.query(query, [name, mobile, email, company_name, address, contact_person, city_representation, present_activity, experience]);
        
        res.status(201).json({ success: true, message: 'Application submitted successfully', id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// 2. Get All
exports.getAllChannelPartners = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM channel_partners ORDER BY created_at DESC');
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// 3. Get By ID
exports.getChannelPartnerById = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM channel_partners WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ success: false, message: 'Not found' });
        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// 4. Update
exports.updateChannelPartner = async (req, res) => {
    try {
        const { name, mobile, email, company_name, address, contact_person, city_representation, present_activity, experience } = req.body;
        const query = `UPDATE channel_partners SET name=?, mobile=?, email=?, company_name=?, address=?, contact_person=?, city_representation=?, present_activity=?, experience=? WHERE id=?`;
        await db.query(query, [name, mobile, email, company_name, address, contact_person, city_representation, present_activity, experience, req.params.id]); 
        res.status(200).json({ success: true, message: 'Updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// 5. Delete
exports.deleteChannelPartner = async (req, res) => {
    try {
        await db.query('DELETE FROM channel_partners WHERE id = ?', [req.params.id]);
        res.status(200).json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};