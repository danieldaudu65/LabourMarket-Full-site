const express = require("express");
require('dotenv').config();

const FAQS = require("../../models/faqs");
const userAuth = require("../../middleware/user_auth");

const router = express.Router();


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

module.exports = router;