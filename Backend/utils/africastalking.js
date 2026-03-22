const dotenv = require('dotenv');
dotenv.config();

// Set your app credentials
const credentials = {
    apiKey: process.env.AFRICASTALKING_APIKEY,
    username: process.env.AFRICASTALKING_USERNAME
}

// Initialize the SDK
const AfricasTalking = require('africastalking')(credentials);

// Get the SMS service
const sms = AfricasTalking.SMS;

const sendMessage = async(phone_numbers, message) => {
    console.log('credentials', process.env.AFRICASTALKING_APIKEY, process.env.AFRICASTALKING_USERNAME, process.env.AFRICASTALKING_SENDER_NAME);
    const options = {
        to: phone_numbers,
        message,
        // Set your shortCode or senderId
        from: 'process.env.AFRICASTALKING_SENDER_NAME'
    };

    try {
        const response = await sms.send(options);
        console.log(response);
    } catch (error) {
        console.log(error);
    }
}

module.exports = sendMessage;