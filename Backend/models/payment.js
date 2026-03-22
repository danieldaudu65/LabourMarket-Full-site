const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    ref: String,
    user_id: String,
    fullname: String,
    email: String,
    phone_no: String,
    amount: Number,
    eventM: String, // subscription or advert
    plan: {type: String, default: ""}, // set if the eventM field is subscription --> either connect, starter or elite
    event_id: String,
    title: String, // set if the eventM field is advert --> title of the advert
    payment_status: {type: String, default: 'pending'}, // pending, successful or failed
    timestamp: Number,
    month: Number, 
    day: Number, 
    year: Number
}, {collection: 'payments'});

const model = mongoose.model('Payment', paymentSchema);
module.exports = model;