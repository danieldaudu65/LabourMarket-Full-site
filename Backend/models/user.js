const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    role: { type: String, default: 'user' }, // user or artisan
    artisan_type: String, // either hard or soft
    fullname: String,
    email: String,
    phone_no: String,
    password: String,
    img_url: String,
    img_id: String,
    background_img_url: String,
    background_img_id: String,
    service_category: String,
    specific_service: String,
    state: String,
    city: String,
    min_service_charge: { type: Number, default: 0 },
    short_desc: String,
    long_desc: String,
    facebook_profile_url: String,
    insta_profile_url: String,
    twitter_profile_url: String,
    portfolio_link: String,
    gallery_img_urls: [String],
    gallery_img_ids: [String],
    gallery_video_urls: [String],
    gallery_video_ids: [String],
    is_fixed_price: { type: Boolean, default: false },
    is_subscribed: { type: Boolean, default: false },
    subscription_plan: { type: String, default: 'nil' }, // starter, connect or elite
    is_verified: { type: Boolean, default: false },
    is_featured: {type: Boolean, default: false},
    last_featured: {type: Number, default: null},
    featured_days_remaining: {type: Number, default: null},
    rating: { type: Number, default: 0 },
    no_of_ratings: { type: Number, default: 0 },
    total_reviews: { type: Number, default: 0 },
    no_of_searches: { type: Number, default: 0 },
    favourite_artisans: [String],
    favourite_jobs: [String],
    settings: {
        dark_mode: { type: String, default: 'no' },
        receive_notifications: { type: String, default: 'yes' },
        receive_message_alerts: { type: String, default: 'yes' }
    },
    profile_complete: { type: Boolean, default: false },
    google_id: String,
    google_signup: { type: Boolean, default: false },
    device_token: { type: String, default: '' },
    os_type: { type: String, default: 'android' },
    is_online: { type: Boolean, default: true },
    last_logout: { type: Number, default: null },
    last_login: { type: Number, default: null },
    timestamp: Number,
    is_blocked: { type: Boolean, default: false },
    block_reason: { type: String, default: '' },
    is_banned: { type: Boolean, default: false },
    ban_reason: {type: String, default: ''},
    is_deleted: { type: Boolean, default: false }
}, { collection: 'users' });

const model = mongoose.model('User', userSchema);
module.exports = model;