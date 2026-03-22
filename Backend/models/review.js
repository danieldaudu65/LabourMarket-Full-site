const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    user_id: String,
    img_url: String,
    fullname: String,
    target_id: String, // the id of the target
    review: String,
    rating: {type: Number, default: 0}, // 1 to 5
    timestamp: Number
}, {collection: 'Reviews'});

const model = mongoose.model('review', reviewSchema);
module.exports = model;