const mongoose = require('mongoose');

const advertSchema = new mongoose.Schema({
    admin_id: String,
    title: String,
    description: String,
    price: Number,
    banner_img_url: String,
    banner_img_id: String,
    ticket_img_url: String,
    ticket_img_id: String,
    ticket_count: Number,
    total_sales: { type: Number, default: 0 },
    total_requests: { type: Number, default: 0 },
    is_deleted: { type: Boolean, default: false },
    timestamp: Number
}, {collection: 'adverts'});

const model = mongoose.model('Advert', advertSchema);
module.exports = model;