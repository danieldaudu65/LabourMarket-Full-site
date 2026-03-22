const mongoose = require('mongoose');

const verificationRequestSchema = new mongoose.Schema({
    user_id: String,
    user_type: String, // regular, artisan, digital creatives
    fullname: String,
    img_url: String,
    img_id: String,
    specific_service: String,
    state: String,
    city: String,
    phone_no: String,
    timestamp: Number,
    is_verified: {type: Boolean, default: null},
    is_verified_timestamp: {type: Number, default: null},
    admin_id: {type: String, default: ""}, // admin who verified or rejected the request
    admin_fullname: {type: String, default: ""},
    admin_msg: {type: String, default: ""} // message from admin on why request was rejected
}, {collection: 'verification_requests'});

const model = mongoose.model('VerificationRequest', verificationRequestSchema);
module.exports = model;