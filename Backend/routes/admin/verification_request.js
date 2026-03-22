const express = require("express");
require('dotenv').config();

const VerificationRequest = require("../../models/verification_request");

const userAuth = require("../../middleware/user_auth");

const router = express.Router();

/**
 * endpoint to view 
 * @param {string} status - either 'pending', 'approved', 'rejected' or 'all'
 * @param {string} duration - either 'last_7_days', 'last_30_days', 'past_year' or 'all'
 * @param {number} pagec - page number for pagination, default is 1
 */
router.post("/view_verification_requests", userAuth, async (req, res) => {
    const { status, duration, pagec } = req.body;
    // check for required fields
    if (!status || !duration || !pagec)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // fetch verification requests based on the status sent in
        const verificationRequestsQuery = {};
        if (status === "pending") {
            verificationRequestsQuery.is_verified = null;
        } else if (status === "approved") {
            verificationRequestsQuery.is_verified = true;
        } else if (status === "rejected") {
            verificationRequestsQuery.is_verified = false;
        }
        // fetch verification requests based on the duration sent in
        if (duration === "last_7_days") {
            verificationRequestsQuery.timestamp = { $gte: isWithinLast7DaysTimestamp() };
        } else if (duration === "last_30_days") {
            verificationRequestsQuery.timestamp = { $gte: isWithinLast30DaysTimestamp() };
        } else if (duration === "past_year") {
            verificationRequestsQuery.timestamp = { $gte: isWithinLast365DaysTimestamp() };
        }

        // fetch documents
        const page = parseInt(pagec);
        const verificationRequests = await VerificationRequest.find(verificationRequestsQuery).sort({ timestamp: -1 }).skip((page - 1) * 20).limit(20).lean();

        if (verificationRequests.length === 0) 
            return res.status(200).send({ status: "ok", msg: "no verification request at the moment", count: 0, verificationRequests: [] });
        
        return res.status(200).send({ status: "ok", msg: "success", count: verificationRequests.length, verificationRequests });

    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

/**
 * endpoint to set verification request status
 * @param {boolean} status - either true or false
 * @param {string} request_id - id of the verification request
 * @param {string} admin_msg - message from admin on why request was rejected (optional)
 */
router.post("/set_verification_request_status", userAuth, async (req, res) => {
    const { status, request_id, admin_msg } = req.body;
    // check for required fields
    if (status === undefined || !request_id)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const { _id, fullname } = req.user;

        // update document
        await VerificationRequest.updateOne(
            { _id: request_id }, 
            { is_verified: status, is_verified_timestamp: Date.now(), admin_id: _id, admin_fullname: fullname, admin_msg: admin_msg || "" });

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

module.exports = router;