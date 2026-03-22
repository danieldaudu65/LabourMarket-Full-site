const express = require('express');

const Admin = require('../../models/admin');
const Statistics = require('../../models/statistics');

const userAuth = require("../../middleware/user_auth");

const router = express.Router();

/**
 * endpoint to clear noti stats
 * @param {string} target the particular notification you want to clear.
 * eg: new report or new help and feedback 
 */
router.post('/clear_noti_stats', userAuth, async (req, res) => {
    const { target } = req.body;

    // check for required fields
    if (!target) 
        return res.status(400).send({ status: 'error', msg: 'All fields must be entered' });

    try {
        let noti_stats = "";
        // update statistics document
        if (target === 'new report') {
            noti_stats = await Statistics.findOneAndUpdate({}, { reports_noti: 0 }).lean();
        } else if (target === 'new help and feedback') {
            noti_stats = await Statistics.findOneAndUpdate({}, { help_feedback_noti: 0 }).lean();
        } else if (target === 'new application') {
            noti_stats = await Statistics.findOneAndUpdate({}, { verification_request_noti: 0 }).lean();
        }

        return res.status(200).send({ status: 'ok', msg: 'success', noti_stats });
    } catch (error) {
        console.log(error);
        return res.status(400).send({ status: 'error', msg: 'some error occurred', error });
    }
});

/**
 * endpoint to view noti stats
 */
router.post('/view_noti_stats', userAuth, async (req, res) => {
    try {
        let noti_stats = await Statistics.findOne({}, { reports_noti: 1, help_feedback_noti: 1, verification_request_noti: 1 }).lean();

        return res.status(200).send({ status: 'ok', msg: 'success', noti_stats });
    } catch (error) {
        console.log(error);
        return res.status(400).send({ status: 'error', msg: 'some error occurred', error });
    }
});

module.exports = router;