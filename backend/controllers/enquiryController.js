const Contact = require('../models/enquiryModel'); // Ensure your model path is correct

// 1. CREATE (POST) - Submit Form
exports.createContact = async (req, res) => {
  try {
    const result = await Contact.create(req.body);
    res.status(201).json({ success: true, message: "Inquiry sent successfully!" });
  } catch (error) {
    console.error("Create Contact Error:", error);
    res.status(500).json({ success: false, message: "Database Error" });
  }
};

// 2. GET ALL (GET) - Admin Panel List
exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.getAll();
    res.status(200).json({ success: true, count: contacts.length, data: contacts });
  } catch (error) {
    console.error("Get All Contacts Error:", error);
    res.status(500).json({ success: false, message: "Database Error" });
  }
};

// 3. GET BY ID (GET) - Single View
exports.getContactById = async (req, res) => {
  try {
    const contact = await Contact.getById(req.params.id);
    if (!contact) {
      return res.status(404).json({ success: false, message: "Inquiry not found" });
    }
    res.status(200).json({ success: true, data: contact });
  } catch (error) {
    console.error("Get Contact By ID Error:", error);
    res.status(500).json({ success: false, message: "Database Error" });
  }
};

// 4. UPDATE STATUS (PUT)
exports.updateContact = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: "Status is required" });
    }
    
    await Contact.updateStatus(req.params.id, status);
    res.status(200).json({ success: true, message: "Status updated successfully" });
  } catch (error) {
    console.error("Update Contact Error:", error);
    res.status(500).json({ success: false, message: "Database Error" });
  }
};

// 5. DELETE (DELETE)
exports.deleteContact = async (req, res) => {
  try {
    await Contact.delete(req.params.id);
    res.status(200).json({ success: true, message: "Inquiry deleted successfully" });
  } catch (error) {
    console.error("Delete Contact Error:", error);
    res.status(500).json({ success: false, message: "Database Error" });
  }
};