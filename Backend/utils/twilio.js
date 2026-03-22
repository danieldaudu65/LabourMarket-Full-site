const client = require("../services/otp_service");
require('dotenv').config();

const sendWhatsappOtp = async (phoneNumber, otp) => {
  try {
    const message = await client.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER, 
      to: `whatsapp:${phoneNumber}`, 
      body: `Your OTP code is: ${otp}. It will expire in 5 minutes.`,
    });

    return message.sid;
  } catch (error) {
    console.error("Error sending WhatsApp OTP:", error.message);
    throw error;
  }
}

const sendSmsOtp = async (phoneNumber, otp) => {
  try {
    const message = await client.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
      body: `Your OTP code is: ${otp}. It will expire in 5 minutes.`,
    });

    return message.sid;
  } catch (error) {
    console.error("Error sending SMS OTP:", error.message);
    throw error;
  }
}

module.exports = {sendWhatsappOtp, sendSmsOtp};