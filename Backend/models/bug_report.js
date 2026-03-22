const mongoose = require('mongoose');

const bugReportSchema = new mongoose.Schema({
    fullname: String,
    user_id: String,
    img_url: String,
    email: String,
    phone_no: String,
    report: String,
    platform: String, // either app or web
    is_replied: { type: Boolean, default: false }, // set when the bug report is replied to
    replies: [String], // array of replies to the bug report
    timestamp: Number
}, { collection: 'bug_reports' });

const model = mongoose.model('BugReport', bugReportSchema);
module.exports = model;