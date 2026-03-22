const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    noti_type: {type: String, default: 'success'},
    event: String,
    event_id: String,
    message: String,
    timestamp: Number,
    receiver_id: String, // will be the role of an admin if the notification is for an admin
    sender_id: String
}, {collection: 'notifications'});

const model = mongoose.model('Notification', notificationSchema);
module.exports = model;

