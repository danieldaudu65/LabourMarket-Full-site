const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
    conv_type: String, // help_feedback, admin_chat, job or artisan
    event_id: String, // set when the conv_type is job --->> the id of the job
    is_taken: { type: Boolean, default: false },
    job_title: String, // set when the conv_type is job --->> the title of the job
    job_budget: { type: Number, default: null }, // set when the conv_type is job --->> the budget of the job
    sender_name: String,
    sender_id: String,
    sender_img: String,
    receiver_name: String,
    receiver_img: String,
    receiver_id: String,
    members: [String],
    free_msg_status: [{
        user_id: String,
        count: { type: Number, default: 2 }
    }],
    is_resolved: { type: Boolean, default: false },
    lastest_msg: {
        latest_message: String,
        latest_message_timestamp: Number,
        fullname: String,
        img_url: String
    },
    msg_count: { type: Number, default: 0 },
    free_msg_count: { type: Number, default: 2 },
    is_resolved: { type: Boolean, default: false },
    resolver_img: { type: String, default: "" },
    resolver_name: { type: String, default: "" },
    resolver_id: { type: String, default: "" },
    timestamp: Number,
    is_deleted: { type: Boolean, default: false }
}, { collection: 'conversations' });

const model = mongoose.model('Conversation', conversationSchema);
module.exports = model;