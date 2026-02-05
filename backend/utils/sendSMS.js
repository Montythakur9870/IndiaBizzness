const axios = require('axios');

const sendSMS = async (phone, otp) => {
    try {
        // ✅ DLT Template: Strict Format (Do not change text)
        // Template: Hi, {#var#} is the OTP to login your indiabizzness account and valid for 10 min. Please don't share with anyone for security reasons. VIKSHIT ECOM
        const message = `Hi, ${otp} is the OTP to login your indiabizzness account and valid for 10 min. Please don't share with anyone for security reasons. VIKSHIT ECOM`;

        // ✅ API Configuration
        const apiUrl = 'http://sms.tddigitalsolution.com/http-tokenkeyapi.php';
        
        const params = {
            'authentic-key': '313076696a656e64653433373433351675937714',
            'senderid': 'VKSHIT',
            'route': '1',
            'number': phone, // Ensure this is 10 digits
            'message': message,
            'templateid': '1707173797303579412'
        };

        // Send Request
        const response = await axios.get(apiUrl, { params });

        // Log for debugging
        console.log(`[SMS SENT] To: ${phone} | OTP: ${otp} | Response: ${JSON.stringify(response.data)}`);
        
        return true;

    } catch (error) {
        console.error("SMS Sending Failed:", error.message);
        return false;
    }
};

module.exports = sendSMS;