const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    user_id: String,
    fullname: String,
    user_img_url: String,
    email: String,
    phone_no: String,
    job_title: String,
    max_budget: Number,
    min_budget: Number,
    job_desc: String,
    key_responsibilities: String,
    key_requirements: String,
    service_category: String,
    specific_service: String,
    state: String,
    city: String,
    is_featured: Boolean,
    is_fixed_price: Boolean,
    is_deleted: { type: Boolean, default: false },
    is_taken: { type: Boolean, default: false },
    timestamp: Number,
}, { collection: 'jobs' });

const model = mongoose.model('Job', jobSchema);
module.exports = model;