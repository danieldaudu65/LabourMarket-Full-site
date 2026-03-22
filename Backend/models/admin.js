const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
    role: String,
    fullname: String,
    email: String,
    phone_no: String,
    password: String,
    img_url: String,
    img_id: String,
    address: String,
    is_online: {type: Boolean, default: true},
    last_logout: {type: Number, default: null},
    last_login: {type: Number, default: null},
    is_blocked: {type: Boolean, default: false}, // set when admin is blocked    
    block_reason: { type: String, default: '' },
    is_deleted: {type: Boolean, default: false}, // set when admin account is deleted
    timestamp: Number,
}, { collection: 'admins' });

const model = mongoose.model('Admin', adminSchema);
module.exports = model;