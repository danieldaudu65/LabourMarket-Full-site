const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    user_id: String,
    plan: String,
    days_remaining: Number,
    duration: Number,
    no_of_calls_remaining: Number,
    no_of_messages_remaining: Number,
    conversation_ids: [String], // array of conversation ids the user has had with artisans or jobs with this plan
    no_of_featured_profile_days_remaining: Number,
    profile_is_featured: { type: Boolean, default: false }, // set when the artisan profile is featured
    is_active: { type: Boolean, default: false }, // true when the plan is active or false when user deactivates it or plan expires 
    start_date: String,
    is_expired: { type: Boolean, default: true }, // set when plan expires or when payment goes through
    expires_at_timestamp: Number,
    expires_at: String,
    last_updated: String,
    last_updated_timestamp: Number,
    is_paid: { type: Boolean, default: false },
    timestamp: Number
}, { collection: 'subscriptions' });

const model = mongoose.model('Subscription', subscriptionSchema);
module.exports = model;