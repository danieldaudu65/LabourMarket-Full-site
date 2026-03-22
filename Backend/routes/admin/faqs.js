const express = require("express");
require('dotenv').config();

const FAQS = require("../../models/faqs");
const userAuth = require("../../middleware/user_auth");

const router = express.Router();
/**
 * Endpoint to create faqs
 */
router.post("/create_faqs", userAuth, async (req, res) => {
  const { question, answer } = req.body;

  // check for required fields
  if (!question || !answer) 
    return res.status(400).send({ status: "error", msg: "required fields must be filled" });

  try {
    // create document
    const faqs = new FAQS;
    faqs.question = question;
    faqs.answer = answer;
    faqs.timestamp = Date.now();

    await faqs.save();

    return res.status(200).send({ status: "ok", msg: "success", faqs});
  } catch (e) {
    console.error(e);
    if (e.name === 'JsonWebTokenError')
      return res.status(401).send({ status: "error", msg: "Token verification failed" });

    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

// endpont to view faqs
router.post("/view_faqs", userAuth, async (req, res) => {

  try {
    // fetch faqs
    const faqs = await FAQS.find({}).lean();

    // check if faqs exist
    if(faqs.length === 0)
      return res.status(200).send({status: 'ok', msg: "faqs not found", count: 0, faqs: []});

    return res.status(200).send({ status: "ok", msg: "success", faqs, count: faqs.length});
  } catch (e) {
    console.error(e);
    if (e.name === 'JsonWebTokenError')
      return res.status(401).send({ status: "error", msg: "Token verification failed" });

    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

// edit faqs
router.post("/edit_faqs", userAuth, async (req, res) => {
  const { faqs_id, question, answer } = req.body;

  if (!faqs_id) {
    return res.status(400).send({ status: "error", msg: "required fields must be filled" });
  }

  try {
    // delete document
    let faqs = await FAQS.findOne({_id: faqs_id}).lean();

    faqs = await FAQS.findOneAndUpdate({_id: faqs_id}, {
      question: question || faqs.question,
      answer: answer || faqs.answer,
    }, {new: true}).lean();

    return res.status(200).send({ status: "ok", msg: "success", faqs});
  } catch (e) {
    console.error(e);
    if (e.name === 'JsonWebTokenError')
      return res.status(401).send({ status: "error", msg: "Token verification failed" });

    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

// endpont to delete faqs
router.post("/delete_faqs", userAuth, async (req, res) => {
  const { faqs_id } = req.body;

  if (!faqs_id) {
    return res.status(400).send({ status: "error", msg: "required fields must be filled" });
  }

  try {
    // delete document
    await FAQS.deleteOne({_id: faqs_id}).lean();

    return res.status(200).send({ status: "ok", msg: "success"});
  } catch (e) {
    console.error(e);
    if (e.name === 'JsonWebTokenError')
      return res.status(401).send({ status: "error", msg: "Token verification failed" });

    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

module.exports = router;