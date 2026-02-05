const express = require('express');
const router = express.Router();
const { 
    createChannelPartner, 
    getAllChannelPartners, 
    getChannelPartnerById, 
    updateChannelPartner, 
    deleteChannelPartner 
} = require('../controllers/channelPartnerController');

router.post('/', createChannelPartner);
router.get('/', getAllChannelPartners);
router.get('/:id', getChannelPartnerById);
router.put('/:id', updateChannelPartner);
router.delete('/:id', deleteChannelPartner);

module.exports = router;