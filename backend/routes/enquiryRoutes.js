const express = require('express');
const router = express.Router();
const enquiryController = require('../controllers/enquiryController');
router.post('/', enquiryController.createContact);
router.get('/', enquiryController.getAllContacts);
router.get('/:id', enquiryController.getContactById);
router.put('/:id', enquiryController.updateContact);
router.delete('/:id', enquiryController.deleteContact);

module.exports = router;