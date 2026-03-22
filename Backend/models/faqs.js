const mongoose = require('mongoose');

const faqsSchema = new mongoose.Schema({
    question: String,
    answer: String,
    timestamp: Number
}, {collection: 'frequently_asked_questions'});

const model = mongoose.model('FAQS', faqsSchema);
module.exports = model;